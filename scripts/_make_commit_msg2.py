#!/usr/bin/env python3
"""Write /tmp/csm_msg.txt for the practice-coverage fix commit."""
from pathlib import Path
Path('/tmp/csm_msg.txt').write_text(
"""fix(practice): every topic now actually shows practice (fixes terminal kind + expands DSA)

Three concrete fixes:

1. Route guard
   src/routes/Practice.tsx no longer aborts with "Practice unavailable" when
   getPracticePlan returns null for a `terminal` kind topic.  Linux, Git,
   Docker, Kubernetes, CI/CD, PyCharm and AWS topics use the legacy labs
   from src/content/practice.ts, not the plans file.  We now synthesize a
   stub plan for the intro card and delegate rendering to the existing
   LinuxTerminalAdapter.

2. Two missing concept-drill plans
   - cloud-fundamentals  -> 5 MCQ/multi questions on IaaS/PaaS/SaaS, regions,
     spot, shared-responsibility, object storage.
   - serverless-patterns -> 5 questions on cold starts, fan-out, API GW,
     triggers, idempotency.
   Generator updated in scripts/write_practice_plans.py.

3. DSA expansion (the main "DSA has no practice" complaint)
   New script: scripts/expand_dsa_practice.py replaces the old skinny
   1-question stubs with 6-8 challenges per DSA topic.  Linked-lists,
   stacks, queues, binary-trees, trees, graph-basics, graphs-advanced,
   tries, heaps, hashing, recursion, dp-intro, dp-sequences all expanded.
   Verified counts (linked-lists=8, binary-trees=8, heaps=7, graphs-adv=7).

Audit: 121/121 topics now have practice content.

Build: clean (3.51 MB / 1.13 MB gzipped, 24 PWA entries).
""")
print('wrote /tmp/csm_msg.txt')

