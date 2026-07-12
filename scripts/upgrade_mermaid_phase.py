#!/usr/bin/env python3
"""Phase-based Mermaid upgrades for topic guide diagrams.

Phase 1 targets Foundations topics and replaces one high-value ASCII tree block
(the end-of-guide mind map) with a Mermaid `mindmap` block when that improves
clarity.
"""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parents[1]
TOPICS_ROOT = ROOT / "src" / "content" / "topics"

PHASE_TOPIC_DIRS: dict[int, list[str]] = {
    1: ["foundations"],
}

FENCED_BLOCK_RE = re.compile(r"```(?P<lang>[^\n]*)\n(?P<body>[\s\S]*?)```")


def is_upperish(text: str) -> bool:
    letters = [ch for ch in text if ch.isalpha()]
    if not letters:
        return False
    upper_count = sum(1 for ch in letters if ch.isupper())
    return (upper_count / len(letters)) >= 0.7


def extract_root_line(body: str) -> str:
    for line in body.splitlines():
        stripped = line.strip()
        if stripped:
            return stripped
    return ""


def to_mindmap_mermaid(ascii_tree: str) -> str:
    lines = ascii_tree.splitlines()
    root = extract_root_line(ascii_tree)
    if not root:
        raise ValueError("Cannot convert empty ASCII block")

    out = ["```mermaid", "mindmap", f"  root(({root}))"]

    for raw in lines[1:]:
        if "+--" not in raw:
            continue
        prefix, label = raw.split("+--", 1)
        label = label.strip()
        if not label:
            continue

        # Top-level entries usually start with '+--'.
        # Nested entries use either '|   +--' or just leading spaces.
        # Normalize both styles into 4-space depth chunks.
        normalized_prefix = prefix.replace("|   ", "    ")
        depth = 1 + (len(normalized_prefix) // 4)
        indent = "  " * (depth + 1)
        out.append(f"{indent}{label}")

    out.append("```")
    return "\n".join(out)


def candidate_blocks(guide: str) -> Iterable[re.Match[str]]:
    for match in FENCED_BLOCK_RE.finditer(guide):
        lang = match.group("lang").strip().lower()
        body = match.group("body")
        if lang:
            continue
        if "+--" not in body:
            continue
        root = extract_root_line(body)
        if not is_upperish(root):
            continue
        yield match


def repair_mindmap_indentation(guide: str) -> tuple[str, bool]:
    changed = False

    def is_upper_heading(text: str) -> bool:
        cleaned = text.strip()
        if not cleaned:
            return False
        if len(cleaned) <= 2:
            return False
        letters = [c for c in cleaned if c.isalpha()]
        if not letters:
            return False
        upper_ratio = sum(1 for c in letters if c.isupper()) / len(letters)
        return upper_ratio >= 0.65

    def fix_block(body: str) -> str:
        nonlocal changed
        lines = body.splitlines()
        if not lines or lines[0].strip() != "mindmap":
            return body

        out = []
        in_child_run = False
        for line in lines:
            if not line.startswith("    "):
                out.append(line)
                in_child_run = False
                continue

            stripped = line.strip()
            if line.startswith("      "):
                out.append(line)
                in_child_run = True
                continue

            # Exactly level-1 item (4 spaces)
            if is_upper_heading(stripped):
                out.append(line)
                in_child_run = True
                continue

            if in_child_run:
                out.append("  " + line)
                changed = True
            else:
                out.append(line)

        return "\n".join(out)

    def repl(match: re.Match[str]) -> str:
        lang = match.group("lang").strip().lower()
        body = match.group("body")
        if lang != "mermaid":
            return match.group(0)
        fixed = fix_block(body)
        return f"```{match.group('lang')}\n{fixed}```"

    updated = FENCED_BLOCK_RE.sub(repl, guide)
    return updated, changed


def upgrade_topic_file(path: Path, dry_run: bool) -> tuple[bool, str]:
    data = json.loads(path.read_text(encoding="utf-8"))
    guide = data.get("guide", "")

    best_match = None
    best_score = -1
    for match in candidate_blocks(guide):
        body = match.group("body")
        score = body.count("+--")
        if score > best_score:
            best_score = score
            best_match = match

    updated = guide
    did_convert = False
    if best_match is not None:
        old = best_match.group(0)
        new = to_mindmap_mermaid(best_match.group("body"))
        updated = guide[: best_match.start()] + new + guide[best_match.end() :]
        did_convert = updated != guide

    updated, did_repair = repair_mindmap_indentation(updated)

    if not did_convert and not did_repair:
        return False, "no eligible ASCII block and no repair needed"

    data["guide"] = updated
    if not dry_run:
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    details = []
    if did_convert:
        details.append(f"converted block (+-- count={best_score})")
    if did_repair:
        details.append("repaired mermaid indentation")
    return True, ", ".join(details)


def iter_phase_files(phase: int) -> Iterable[Path]:
    dirs = PHASE_TOPIC_DIRS.get(phase)
    if not dirs:
        raise ValueError(f"Unsupported phase: {phase}")
    for rel in dirs:
        yield from sorted((TOPICS_ROOT / rel).glob("*.json"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Upgrade topic guide diagrams to Mermaid by phase")
    parser.add_argument("--phase", type=int, required=True, help="Phase number (currently supports: 1)")
    parser.add_argument("--dry-run", action="store_true", help="Print actions without writing files")
    args = parser.parse_args()

    files = list(iter_phase_files(args.phase))
    changed = 0
    for path in files:
        ok, msg = upgrade_topic_file(path, args.dry_run)
        tag = "UPDATED" if ok else "SKIP"
        print(f"[{tag}] {path.relative_to(ROOT)} - {msg}")
        if ok:
            changed += 1

    print(f"phase={args.phase} changed={changed} total={len(files)} dry_run={args.dry_run}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

