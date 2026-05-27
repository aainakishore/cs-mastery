from pathlib import Path

MSG = """feat(practice/foundations): domain-specific labs for 8 foundations topics (Phase 1)

Phase 1 of the per-folder domain-specific practice rewrite.  Replaces the
lazy auto-generated 5-lab template (same for every topic) with hand-written
topic-aware labs for the foundations folder.

Infrastructure
- scripts/practice_gen/__init__.py
    Tiny constructor helpers (challenge, lab, practice, cwd, file_exists,
    file_content, ...) that build the existing PracticeJson shape -- no
    runtime changes required.
- scripts/practice_gen/foundations.py
    One hand-written generator function per topic, producing topic-aware
    prompts and FS checks.
- scripts/run_practice_phase.py
    Driver:  python3 scripts/run_practice_phase.py foundations [--dry-run]
    Walks src/content/topics/<folder>, looks up topic id in
    TOPIC_GENERATORS, replaces the practice block, validates before
    writing.  Topics without a generator are left untouched so phases
    are incremental and safe.

Foundations rewrite (8 topics, 20 labs, 94 challenges)
- git-fundamentals          4 labs / 26 ch (init/add/commit, branches,
                                            remotes, fix-and-rewind)
- relational-databases      3 labs / 13 ch (explore schema, write
                                            JOIN/aggregation, fix schema
                                            with index + FK)
- relational-databases-sql  3 labs / 13 ch (alias topic, same shape)
- embedded-databases        2 labs / 8 ch  (SQLite migrations + add tags
                                            column migration)
- memory-stack-heap         2 labs / 9 ch  (grep heap vs stack in crash.log,
                                            spot OOM + StackOverflowError)
- pointers-references       2 labs / 8 ch  (grep *ptr / &var / NULL in C
                                            source, sed-fix null deref)
- recursion-mental-model    2 labs / 9 ch  (trace call stack in trace.log,
                                            find base/recursive case in
                                            fact.py)
- time-space-complexity     2 labs / 8 ch  (read bench.txt, count nested
                                            loops in nested.py)
- linux-essentials          UNTOUCHED (kept 10-lab / 87-challenge
                                       hand-written curriculum)

Subsequent phases (2-13) for python, typescript, react, angular, java,
dsa-java, networking, cloud-devops, aws, ai, scaling, security,
system-design, finance, and advanced will each land as a separate commit
with their own scripts/practice_gen/<folder>.py -- one per folder, not a
monolith.

Verified
- audit_practice.py: 123 / 123 healthy
- npm run build clean (precache 5.5 MB)
- Spot-checked prompts: domain-specific (git init / SQL CREATE TABLE /
  *ptr dereferences / fact(n) base case), no \"press pwd to pass Python\".

Docs
- PRACTICE_ROADMAP.md: Phase 0 + Phase 1 marked done; explicit notes on
  the per-folder pattern.
"""

Path('/tmp/csm_msg.txt').write_text(MSG)
print('wrote', len(MSG))

