#!/usr/bin/env python3
"""
audit_quality.py - Deep quality audit of all topic JSONs.
Reports: thin guides, MCQ-only questions, missing advanced question types,
thin projects, and few flashcards.
"""
import glob
import json
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')
ADVANCED_TYPES = {'codeOutput', 'order', 'match', 'multi', 'fillBlank'}


def audit() -> None:
    files = sorted(glob.glob(str(ROOT / '**/*.json'), recursive=True))
    rows = []
    for fp in files:
        data = json.loads(Path(fp).read_text(encoding='utf-8'))
        rel = str(Path(fp).relative_to(ROOT))
        guide = data.get('guide', '')
        qs = data.get('questions', []) or []
        fc = data.get('flashcards', []) or []
        proj = data.get('project') or {}
        checklist = proj.get('checklist') or []

        flags = []
        if len(guide) < 5000:
            flags.append(f'THIN_GUIDE({len(guide)}ch)')
        if qs and all(q.get('type') == 'mcq' for q in qs):
            flags.append('MCQ_ONLY')
        if qs and not any(q.get('type') in ADVANCED_TYPES for q in qs):
            flags.append('NO_ADVANCED_QTYPE')
        if len(checklist) < 5:
            flags.append(f'THIN_PROJECT({len(checklist)}items)')
        if len(fc) < 8:
            flags.append(f'FEW_FC({len(fc)})')

        if flags:
            rows.append((rel, flags, len(qs), len(fc), len(checklist), len(guide)))

    print(f'Topics scanned: {len(files)},  topics with issues: {len(rows)}\n')
    for rel, flags, nq, nfc, nproj, nguide in rows:
        print(f'{rel}')
        print(f'  flags: {", ".join(flags)}')
        print(f'  guide={nguide}ch  q={nq}  fc={nfc}  proj-items={nproj}')
        print()


if __name__ == '__main__':
    audit()

