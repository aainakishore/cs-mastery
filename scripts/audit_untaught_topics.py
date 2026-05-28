import glob
import json
import re
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')
CMD_PAT = re.compile(r'`([^`]+)`')
TOKEN_PAT = re.compile(r'[a-z][a-z0-9_-]*')
GENERIC_SHELL_HELPERS = {
    'cat', 'echo', 'grep', 'wc', 'head', 'tail', 'sort', 'awk', 'cut', 'find'
}


def extract_tick_commands(text: str) -> set[str]:
    out = set()
    for m in CMD_PAT.findall(text or ''):
        raw = m.strip()
        if not raw:
            continue
        parts = raw.split()
        if not parts:
            continue
        cmd = parts[0].strip("`'\"").lower()
        if TOKEN_PAT.fullmatch(cmd):
            out.add(cmd)
    return out


def tag_in_guide(tag: str, guide: str) -> bool:
    if tag in guide:
        return True
    # Consider kebab-case tags taught if all pieces appear in guide text.
    parts = [p for p in re.split(r'[-_]', tag) if p]
    return bool(parts) and all(p in guide for p in parts)


def high_confidence_missing_tag(tag: str, guide: str) -> bool:
    if tag_in_guide(tag, guide):
        return False
    parts = [p for p in re.split(r'[-_]', tag) if len(p) > 2]
    # High confidence: none of the significant parts appear in the guide.
    return bool(parts) and all(p not in guide for p in parts)


def main() -> None:
    report = []
    for fp in glob.glob(str(ROOT / '**/*.json'), recursive=True):
        with open(fp, 'r', encoding='utf-8') as f:
            data = json.load(f)

        guide = (data.get('guide') or '').lower()
        if not guide:
            continue

        lab_commands = set()
        for lab in (data.get('practice') or {}).get('labs') or []:
            lab_commands |= extract_tick_commands(lab.get('description') or '')

        missing_lab_commands = sorted(
            [c for c in lab_commands if len(c) >= 2 and c not in GENERIC_SHELL_HELPERS and c not in guide]
        )

        missing_tags = set()
        for q in data.get('questions') or []:
            for tag in q.get('tags') or []:
                tag_s = str(tag).strip().lower()
                if tag_s and high_confidence_missing_tag(tag_s, guide):
                    missing_tags.add(tag_s)

        if missing_lab_commands or missing_tags:
            rel = Path(fp).relative_to('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery')
            report.append((str(rel), missing_lab_commands, sorted(missing_tags)))

    print(f'topics_with_missing={len(report)}')
    for rel, missing_lab, missing_tags in sorted(report):
        print(rel)
        if missing_lab:
            print('  lab-commands-not-in-guide: ' + ', '.join(missing_lab))
        if missing_tags:
            print('  question-tags-not-in-guide: ' + ', '.join(missing_tags))


if __name__ == '__main__':
    main()

