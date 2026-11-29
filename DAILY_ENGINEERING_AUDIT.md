# Daily engineering loop / P0

## Problem
The existing 18-unit library opens with quests, XP, hearts, league, analytics and multiple paths. A quiz quest returns to the library and Java/Python practice uses source checks, not execution. The product should optimize independent attempts, not topic views.

## Scope
- Today becomes the default route, library moves to /library; legacy quests remain /quests.
- Eight starter problems taken from the 50–100 LPA engineering syllabus (pages 6–7 and 32). Java primary. Day 1 is LC 217.
- 25-minute wall-clock independent attempt, progressive hints, persistent draft, one recorded outcome per local calendar day, partial attempts allowed.
- All results are self-reported; no verified mastery or XP is awarded. Use external LeetCode for execution.
- No migration or reset of existing topic progress. New state uses the existing csm storage namespace.
- Notification permission is no longer requested automatically on startup. Existing notifications after permission is granted still depend on app execution; not real background scheduling.
- Daily legacy quest counts use local dates and actual recorded visits.

## Acceptance / validation
Run npm ci --legacy-peer-deps, npm test -- --run, npm run build.
Manual: open /cs-mastery/, start LC217, type code, reload, confirm draft/timer survive, try hints before and after 25 minutes, submit partial or independent, confirm history and same-day lockout. Open library/review/settings and check prior progress is retained. Test narrow iPhone viewport and home-screen install.
No end-to-end browser or device test has been run here.

## Next increments
1. Real executable Java/Python evaluation with isolated workers or backend; never run untrusted JS in the page context.
2. Evidence model L0–L5, seven weighted tracks (24/19/15/14/10/10/8), individual application minima (15/10/7/5/6/4/4), nine practical gates, 1/3/7/14/30 day revision, separate self-reported/verified evidence.
3. Coverage mapping and diagnostics before adding content. Prioritize Java/JVM, OS/network, SQL transactions, LLD and independent DSA; optional front-end/finance/advanced AI stay searchable.
4. Real local or server-backed opt-in reminders, accessibility, mobile UX, offline/update/sync tests.
5. PR build and unit tests as required CI, bundle analysis, content schema validation and end-to-end learning flow.
