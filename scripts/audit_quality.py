#!/usr/bin/env python3
"""
audit_quality.py - Deep quality audit of all topic JSONs.
Reports: thin guides, MCQ-only questions, missing advanced question types,
thin projects, few flashcards, and Bloom coverage gaps.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / 'src' / 'content' / 'topics'
ADVANCED_TYPES = {'codeOutput', 'order', 'match', 'multi', 'fillBlank'}
CREATE_DEPTH_WORDS = ('why', 'tradeoff', 'trade-off', 'justify', 'design')


def audit() -> None:
    files = sorted(ROOT.glob('**/*.json'))
    rows = []
    short_count = 0
    analyze_count = 0
    evaluate_count = 0
    for fp in files:
        data = json.loads(Path(fp).read_text(encoding='utf-8'))
        rel = str(Path(fp).relative_to(ROOT))
        guide = data.get('guide', '')
        qs = data.get('questions', []) or []
        fc = data.get('flashcards', []) or []
        proj = data.get('project') or {}
        checklist = proj.get('checklist') or []
        brief = proj.get('brief') or ''
        analyze_items = (data.get('analyze') or {}).get('items') or []
        evaluate_items = (data.get('evaluate') or {}).get('items') or []
        has_short = any(q.get('type') == 'shortAnswer' for q in qs)
        has_analyze = len(analyze_items) > 0
        has_evaluate = len(evaluate_items) > 0

        short_count += 1 if has_short else 0
        analyze_count += 1 if has_analyze else 0
        evaluate_count += 1 if has_evaluate else 0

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
        if not has_short:
            flags.append('NO_UNDERSTAND_QTYPE')
        if not has_analyze:
            flags.append('NO_ANALYZE')
        if not has_evaluate:
            flags.append('NO_EVALUATE')
        if not any(word in brief.lower() for word in CREATE_DEPTH_WORDS):
            flags.append('SHALLOW_CREATE')

        if flags:
            rows.append((rel, flags, len(qs), len(fc), len(checklist), len(guide)))

    print(f'Topics scanned: {len(files)},  topics with issues: {len(rows)}\n')
    print('Bloom coverage snapshot')
    print(f'Topics with shortAnswer: {short_count} / {len(files)}')
    print(f'Topics with analyze:     {analyze_count} / {len(files)}')
    print(f'Topics with evaluate:    {evaluate_count} / {len(files)}\n')
    for rel, flags, nq, nfc, nproj, nguide in rows:
        print(f'{rel}')
        print(f'  flags: {", ".join(flags)}')
        print(f'  guide={nguide}ch  q={nq}  fc={nfc}  proj-items={nproj}')
        print()


if __name__ == '__main__':
    audit()
