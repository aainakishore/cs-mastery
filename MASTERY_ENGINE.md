# Engineering mastery / PR3

Source: 50–100 LPA Engineering Syllabus (27 November 2026), pp. 4, 6–23, 26, 28. Seven weighted tracks and application minima are preserved exactly. Competency groups, their individual credit weights and target levels are provisional implementation choices; detailed topic-to-syllabus mapping belongs to PR4.

- /mastery is accessible from Today. No new onboarding barrier.
- L0 means unassessed; L1–L5 are documented self-assessments. Each group earns its full credit only when target level is met and the user attests independent demonstration with a substantive evidence note. No partial credit. Editable and revocable; duplicate skill IDs cannot multiply credits.
- The credit gate requires total >= 51 and every track minimum; readiness additionally requires all nine practical gate attestations. Practical gate counts are documented by the learner, not independently checked.
- Local Java evidence is derived from saved attempts, deduplicated by problem ID, with full judge case counts. It is shown separately, never automatically promoted to family-level mastery. Independence remains self-reported.
- Legacy XP, topic visits, quiz completions and old source-pattern grading are not migrated into credits.
- Data stored in csm:engineeringMasteryV1 through existing local storage/backup layer. No cloud or external assessor; local data is editable. Do not call this verified mastery or use as a hiring guarantee.
- Existing revision queue remains unchanged. Adaptive 1/3/7/14/30 day assessments are PR6.

Validation: npm test -- --run; npm run build. Manual: open Today → Mastery; confirm initial 0/100, record L2 or non-independent evidence (no credits), record target-level independent evidence, remove it, verify total falls; reload to verify persistence. Confirm practical gate evidence is distinct and Today still opens directly. Test narrow phone view.
