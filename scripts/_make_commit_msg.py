#!/usr/bin/env python3
"""One-shot helper: write the commit message for the per-topic practice
architecture change to /tmp/csm_msg.txt."""
from pathlib import Path

MSG = """feat(practice): per-topic practice -- no more Linux terminal for Python/SQL/Arrays

Replace the universal Linux-terminal practice with a kind-based registry so
every topic gets a practice mode that matches its subject.

Architecture
- src/lib/practiceRegistry.ts: kindForTopic(id) returns one of
  terminal, code-python, code-js, code-java, sql-console, array-lab,
  linked-list-lab, tree-lab, hash-map-lab, recursion-tracer,
  prompt-playground, network-sim, system-design, concept-drill.
- src/components/practice/types.ts: shared interfaces.
- src/components/practice/CodeRunnerPractice.tsx: Python / JS / Java editor.
- src/components/practice/SqlConsolePractice.tsx: mini-SQL engine + tables.
- src/components/practice/ArrayLabPractice.tsx: live array sandbox.
- src/components/practice/ConceptDrillPractice.tsx: MCQ/multi/fill/order.
- src/content/practicePlans.ts: AUTO-GENERATED (105 topics, 63 KB) by
  scripts/write_practice_plans.py.
- src/routes/Practice.tsx: lazy-loads the right component.
- src/routes/practiceLinuxBridge.ts: bridge to the legacy Linux labs.

Topic to kind mapping
- linux/git/docker/k8s/cicd/pycharm/aws-*: terminal (legacy sim).
- python-*: code-python.
- ts-* / react-* / angular-*: code-js.
- java-*: code-java.
- relational-databases / sql-advanced / embedded-databases / database-internals:
  sql-console.
- dsa-java-arrays / -strings / -sorting / -searching / -sliding-window /
  -two-pointers: array-lab.
- everything else: concept-drill (topic-specific MCQ/etc.).

Specialty visualisers (linked-list-lab, tree-lab, hash-map-lab,
recursion-tracer, prompt-playground, network-sim, system-design) are
registered but currently render as Concept Drill until their dedicated
components ship.

Python scripts (heredoc-free)
- scripts/write_practice_payloads.py: writes TSX payloads to _payloads/.
- scripts/gen_practice_architecture.py: copies payloads into src/.
- scripts/write_practice_plans.py: regenerates practicePlans.ts.

Docs
- README.md: new practice section with the kind table.
- EXPANSION_GUIDE.md: rewrote with the new per-topic architecture.

Build: clean (3.48 MB / 1.12 MB gzipped, 24 PWA entries).
"""
Path('/tmp/csm_msg.txt').write_text(MSG)
print('wrote /tmp/csm_msg.txt')

