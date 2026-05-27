#!/usr/bin/env python3
"""Per-folder practice-generation driver.

Usage:
    python3 scripts/run_practice_phase.py <folder>     # write that folder
    python3 scripts/run_practice_phase.py <folder> --dry-run   # show plan
    python3 scripts/run_practice_phase.py --list       # list folders

Each folder has a matching module under scripts/practice_gen/<folder>.py
exposing a TOPIC_GENERATORS dict { topic_id: () -> PracticeJson }.  The
driver:
  1. Walks src/content/topics/<folder>/*.json
  2. For each topic id present in TOPIC_GENERATORS, replaces the topic's
     `practice` block with the freshly generated one.
  3. Topics NOT in TOPIC_GENERATORS are left untouched (so we can
     incrementally migrate, one folder/topic at a time, without breaking
     anything).
  4. Counts labs + challenges added; prints a summary table.

The runtime grader (src/content/practice.ts) compiles the JSON shape into
the same RegExp/predicate runtime — no code changes required.
"""
from __future__ import annotations
import argparse
import importlib
import json
import sys
from pathlib import Path

ROOT       = Path(__file__).resolve().parent.parent
TOPICS_DIR = ROOT / "src" / "content" / "topics"
GEN_PKG    = "scripts.practice_gen"

# Folders we know how to regenerate — add a line here when a new folder
# generator lands under scripts/practice_gen/.
KNOWN_FOLDERS = [
    "foundations",
    "python",
    "typescript",
    "react",
    "angular",
    "java",
    "dsa-java",
    "networking",
    "cloud-devops",
    "aws",
    "ai",
    # phase 11+ will append: 'scaling', 'security', 'system-design',
    # 'finance', 'advanced'.
]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("folder", nargs="?", help="Folder under src/content/topics/ (e.g. foundations)")
    ap.add_argument("--list", action="store_true", help="List folders that have a generator")
    ap.add_argument("--dry-run", action="store_true", help="Show what would change without writing")
    args = ap.parse_args()

    if args.list or args.folder is None:
        print("Folders with a per-folder generator:")
        for f in KNOWN_FOLDERS:
            print(f"  {f}")
        if args.folder is None:
            return 0
        return 0

    if args.folder not in KNOWN_FOLDERS:
        print(f"!! folder {args.folder!r} has no generator yet — known: {', '.join(KNOWN_FOLDERS)}", file=sys.stderr)
        return 2

    folder_dir = TOPICS_DIR / args.folder
    if not folder_dir.is_dir():
        print(f"!! src/content/topics/{args.folder}/ does not exist", file=sys.stderr)
        return 2

    # Import the folder's generator module. Folder names may contain hyphens
    # (e.g. "dsa-java") which aren't valid in Python module names — map them
    # to underscored module names automatically.
    sys.path.insert(0, str(ROOT))
    module_name = args.folder.replace("-", "_")
    mod = importlib.import_module(f"{GEN_PKG}.{module_name}")
    gens: dict = getattr(mod, "TOPIC_GENERATORS")

    print(f"=== Phase: {args.folder} ===")
    print(f"  generator covers {len(gens)} topic id(s)")
    print()

    rewritten = 0
    skipped   = 0
    untouched = 0
    rows      = []
    for jp in sorted(folder_dir.glob("*.json")):
        data = json.loads(jp.read_text())
        tid  = data.get("id") or jp.stem
        if tid not in gens:
            untouched += 1
            had = bool(data.get("practice"))
            rows.append((tid, "—" if had else "MISSING", "—", "skipped (no generator)"))
            continue
        new_block = gens[tid]()
        # Validate the generated block before writing.
        _validate_practice(tid, new_block)
        n_labs = len(new_block["labs"])
        n_ch   = sum(len(l["challenges"]) for l in new_block["labs"])
        if args.dry_run:
            rows.append((tid, n_labs, n_ch, "dry-run"))
            skipped += 1
            continue
        data["practice"] = new_block
        jp.write_text(json.dumps(data, indent=2, ensure_ascii=True))
        rewritten += 1
        rows.append((tid, n_labs, n_ch, "WRITTEN"))

    # Pretty print
    print(f"  {'TOPIC':<30} {'LABS':>5} {'CH':>5}   STATUS")
    print(f"  {'-----':<30} {'----':>5} {'--':>5}   ------")
    for tid, labs, ch, status in rows:
        print(f"  {tid:<30} {str(labs):>5} {str(ch):>5}   {status}")
    print()
    print(f"Rewrote: {rewritten} · dry-run: {skipped} · untouched: {untouched}")
    return 0


def _validate_practice(tid: str, block: dict) -> None:
    """Hard-fail on common shape mistakes BEFORE we write to disk."""
    assert isinstance(block.get("intro"), str) and block["intro"], f"{tid}: missing intro"
    labs = block.get("labs")
    assert isinstance(labs, list) and labs, f"{tid}: no labs"
    seen_lab_ids: set = set()
    for lab in labs:
        lid = lab.get("id"); ltitle = lab.get("title")
        assert lid and ltitle, f"{tid}: lab missing id/title"
        assert lid not in seen_lab_ids, f"{tid}: duplicate lab id {lid!r}"
        seen_lab_ids.add(lid)
        chs = lab.get("challenges") or []
        assert chs, f"{tid}/{lid}: no challenges"
        seen_ch_ids: set = set()
        for c in chs:
            cid = c.get("id"); prompt = c.get("prompt")
            assert cid and prompt, f"{tid}/{lid}: challenge missing id/prompt"
            assert cid not in seen_ch_ids, f"{tid}/{lid}: duplicate challenge id {cid!r}"
            seen_ch_ids.add(cid)
            assert (c.get("expectCommand") or c.get("expectOutput") or c.get("expectFs")), \
                f"{tid}/{lid}/{cid}: at least one of expectCommand/expectOutput/expectFs is required"


if __name__ == "__main__":
    raise SystemExit(main())

