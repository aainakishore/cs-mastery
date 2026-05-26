from pathlib import Path

MSG = """fix(practice): restore section-wise Linux labs + kill duplicate MCQ drill on terminal topics

Bug report (iPhone):
- Tapping a Linux lab challenge showed only lab #1 (Filesystem Nav). The
  Back arrow, Next-lab, and "Done practicing" buttons did nothing, so the
  user was stuck on a single lab forever.
- Completing every challenge reset progress on the next visit.
- An auto-generated MCQ "Review drill" was rendering below the terminal,
  so Linux looked like it had a drill AND a quiz on the same page (the
  original Linux Essentials only had section-wise hands-on labs).

Fix
- LinuxTerminalAdapter (src/routes/Practice.tsx) rewritten:
  * Shows ALL section-wise labs (Filesystem, Files, Permissions, Pipes,
    Processes, System Info, ...) via a horizontal pill picker -- not just
    labs[0].
  * Adds Prev lab / Next-unfinished lab / Back-to-topic / All-done CTA.
  * Per-lab progress persisted under csm:practiceProgress:<id>:labs so
    completing one lab no longer wipes the others.
  * Uses useEffect for the async import (was misusing useState as effect).
- Practice.tsx: terminal topics now opt out of the MCQ supplement so we
  no longer render "drill + quiz" stacked on Linux/Git/Docker/K8s/CI-CD/
  PyCharm/AWS pages.
- scripts/write_practice_plans.py: SUPPLEMENT generation now skips
  terminal topics (and drill-kind topics whose PLAN is already a drill).
  Result: 0 terminal-topic supplements, 44 non-drill supplements (code/
  SQL/array topics still get their review-drill below the native lab).
- scripts/audit_practice.py: TERMINAL_TOPICS / is_terminal() predicate so
  terminal labs are reported as healthy without expecting a supplement.

Docs
- README.md + EXPANSION_GUIDE.md updated to describe the terminal opt-out
  and the new section-wise Linux navigation.

Audit: 123/123 topics healthy (109 plans + 44 supplements). Build clean.
"""

Path('/tmp/csm_msg.txt').write_text(MSG)
print('wrote', len(MSG), 'chars')

