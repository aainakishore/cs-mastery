#!/usr/bin/env python3
"""
gen_practice_architecture.py
============================

Bootstraps the NEW per-topic practice architecture.

Why this exists
---------------
The first iteration of "practice" gave every topic the SAME Linux terminal.
That was lazy: a Python topic should have a Python REPL, an Arrays topic
should have an array visualizer, SQL should have a SQL console, etc.

This script writes (or overwrites) the core files that make the new system
work.  It does NOT touch the per-topic content files — those are written by
separate `gen_practice_<kind>_*.py` scripts so that each "kind" of practice
can be developed and verified independently.

What gets written
-----------------
1. `src/lib/practiceRegistry.ts`            — central plug-in map.
2. `src/components/practice/types.ts`       — shared interfaces.
3. `src/components/practice/CodeRunnerPractice.tsx`  — Python / JS / Java / TS / generic
                                                       code-runner UI.
4. `src/components/practice/SqlConsolePractice.tsx`  — SQL console (mock evaluator).
5. `src/components/practice/ArrayLabPractice.tsx`    — DSA arrays visualizer + grader.
6. `src/components/practice/LinkedListLabPractice.tsx` — Linked list visualizer.
7. `src/components/practice/TreeLabPractice.tsx`     — Tree/graph visualizer.
8. `src/components/practice/HashMapLabPractice.tsx`  — Hash-map collisions lab.
9. `src/components/practice/RecursionTracerPractice.tsx` — Call-stack/DP tracer.
10. `src/components/practice/PromptPlaygroundPractice.tsx` — AI/LLM prompt playground.
11. `src/components/practice/NetworkSimPractice.tsx` — Packet flow sim.
12. `src/components/practice/SystemDesignBoardPractice.tsx` — Drag/drop whiteboard.
13. `src/components/practice/ConceptDrillPractice.tsx`     — Fallback multi-step concept drill.
14. `src/components/practice/LinuxTerminalPracticeAdapter.tsx` — wraps the original
                                                                Linux terminal in the
                                                                new interface.
15. Rewrites `src/routes/Practice.tsx`              — routes to the correct kind.
16. Patches `src/content/practice.ts`               — exports `hasPractice` from
                                                      the new registry.

All payload contents live in `scripts/_payloads/architecture/*.txt` so we
never embed multi-line TypeScript inside a Python string literal (heredoc
corruption was a real problem earlier in this project).

How to run
----------
    python3 scripts/gen_practice_architecture.py

It is idempotent — safe to re-run after editing payloads.
"""
from pathlib import Path
import shutil
import sys

ROOT = Path(__file__).resolve().parent.parent
PAY = ROOT / 'scripts' / '_payloads' / 'architecture'

# Map: payload-file-name (in scripts/_payloads/architecture/) -> destination path.
# Only the kinds that currently have a working React component are listed
# here.  Specialty visualisers (LinkedList, Tree, HashMap, RecursionTracer,
# PromptPlayground, NetworkSim, SystemDesignBoard) fall through to
# concept-drill until their components are built — the registry already
# routes them correctly.
MAPPING = {
    'practiceRegistry.ts.txt':            ROOT / 'src' / 'lib' / 'practiceRegistry.ts',
    'practice_types.ts.txt':              ROOT / 'src' / 'components' / 'practice' / 'types.ts',
    'CodeRunnerPractice.tsx.txt':         ROOT / 'src' / 'components' / 'practice' / 'CodeRunnerPractice.tsx',
    'SqlConsolePractice.tsx.txt':         ROOT / 'src' / 'components' / 'practice' / 'SqlConsolePractice.tsx',
    'ArrayLabPractice.tsx.txt':           ROOT / 'src' / 'components' / 'practice' / 'ArrayLabPractice.tsx',
    'ConceptDrillPractice.tsx.txt':       ROOT / 'src' / 'components' / 'practice' / 'ConceptDrillPractice.tsx',
    'PracticeRoute.tsx.txt':              ROOT / 'src' / 'routes' / 'Practice.tsx',
    'practiceLinuxBridge.ts.txt':         ROOT / 'src' / 'routes' / 'practiceLinuxBridge.ts',
}

def main():
    missing = [name for name in MAPPING if not (PAY / name).exists()]
    if missing:
        print('ERROR: missing payloads:')
        for n in missing:
            print(f'  - {PAY / n}')
        sys.exit(1)
    for name, dest in MAPPING.items():
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(PAY / name, dest)
        print(f'wrote {dest.relative_to(ROOT)}  ({dest.stat().st_size:,} bytes)')
    print('\nDone.  Run `npm run build` to verify TypeScript compiles.')

if __name__ == '__main__':
    main()

