# Content Alignment Audit (Guide vs Practice/Quiz)

## Purpose
This audit checks whether concepts used in practice labs or quiz tags are actually taught in each topic guide.

## How to run
```bash
python3 scripts/audit_untaught_topics.py > docs_untaught_audit.txt
```

## Scope and method
- Scans all topic JSON files under `src/content/topics/`.
- Flags `lab-commands-not-in-guide` when a command listed in a lab description does not appear in the guide text.
- Flags `question-tags-not-in-guide` when a quiz tag is high-confidence missing from guide text.
- Output snapshot file: `docs_untaught_audit.txt`.

## Quality audit — `scripts/audit_quality.py`

Tracks four quality dimensions per topic:

| Flag | Threshold | Meaning |
|---|---|---|
| `THIN_GUIDE` | < 5000 chars | Guide needs more examples, diagrams, or depth |
| `MCQ_ONLY` | all questions are MCQ | No codeOutput, order, match, fillBlank, or multi questions |
| `NO_ADVANCED_QTYPE` | zero advanced question types | Same as MCQ_ONLY |
| `THIN_PROJECT` | < 5 checklist items | Project is not scaffolded enough to guide a learner |

### Current snapshot (2026-05-28, post-upgrade)
```
Topics scanned: 124
Topics with issues: 0  ✅
```

### Upgrade scripts
| Script | Purpose |
|---|---|
| `scripts/upgrade_topics.py` | Pass 1 — adds 5 advanced questions, project briefs, guide expansions for 30 topics |
| `scripts/upgrade_topics_pass2.py` | Pass 2 — adds project briefs + guide expansions for remaining 23 topics |
| `scripts/fix_thin_projects.py` | Pass 3 — adds 5th checklist item to 13 remaining DSA/Java/TS projects |

Extend the `QUESTION_UPGRADES`/`PROJECT_UPGRADES`/`GUIDE_EXPANSIONS` dicts in these scripts when adding new topics.

## Coverage standard (reasoning vs prerequisite)
- **Reasoning-allowed:** quizzes/labs may require synthesis, inference, and problem-solving from what the guide already teaches.
- **Not allowed:** a learner should not need external material to answer a practiced/quizzed objective.
- **Policy:** if an objective appears in practice/quiz as a required concept, at least one guide section must teach it directly or via clearly equivalent wording.

## High-priority true gap candidates
1. `src/content/topics/foundations/linux-essentials.json`
   - User-reported mismatch confirmed and patched: `umask` is now explicitly taught in the guide.
   - Remaining command flags are mostly shell helper breadth items (lower priority).
2. `src/content/topics/foundations/relational-databases-sql.json`
   - Lab command not taught: `tee`.
3. `src/content/topics/cloud-devops/docker.json`
   - Lab command not taught: `healthcheck`.

## Interpretation notes
- Many non-Linux topics include shell helpers (`grep`, `echo`, etc.) in lab mechanics, not as first-class learning objectives.
- Treat these as low-priority unless they are intended outcomes in that topic.
- Prioritize gaps where a learner is directly blocked (like `umask` in Linux permissions lab).

## Recommended policy
- For every command/concept in `practice.labs[].description`, ensure either:
  - it is taught in the guide, or
  - it is marked as "tooling helper" and excluded from strict audit.
- For every quiz tag, keep at least one explicit mention (or synonym) in guide text.

## Next actions
- Re-run audit after any new topic JSON is added or quiz questions are changed.
- Maintain the allowlist in `audit_untaught_topics.py`'s `GENERIC_SHELL_HELPERS` set for lab helper commands.
- The two enrichment scripts (`enrich_guides.py`, `enrich_guides_pass2.py`) are reusable — extend `PATCHES` for future gaps.

