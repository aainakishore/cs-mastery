# Visual labs / PR5

11 labs, 22 scenarios. Pure TypeScript trace generators model a bounded set of inputs; system scenarios are deliberately simplified teaching models, not actual PostgreSQL, TCP, Raft or LLM runtimes. No new dependencies, API calls or arbitrary execution. The player requires a first prediction before displaying the next state. Back navigation cannot replace answers; restart clears this scenario's recorded answers only. Answers persist in csm:visualLabProgressV1. Completion is separate from XP, daily attempts and mastery.

Integrations: Today navigation and related trace after daily attempt, Syllabus candidate links, topic and practice links. Related traces are conceptual suggestions, not exact problem solutions. Java assessment remains in Today. The legacy array editor's page-origin new Function execution is disabled; old credit retained, no new credit, editor stays available as a draft. This intentionally removes unsafe execution rather than silently presenting source pattern matching as correctness.

Scope: curated variants only, no arbitrary custom inputs in UI, no autoplay, no independently verified transfer, no scheduling (PR6). Fixed system scenarios and algorithm generators are covered by unit tests. Models include explicit limitations; the open-addressed toy hash table is not Java HashMap. Browser/iPhone tests pending.

Manual smoke test: open Today → Visual labs; select a trace, choose an answer, lock, see explanation and state; next is disabled until answer; back and reload retain answers; restart confirms clearing just this scenario; switch scenario and test other trace. Check narrow mobile, dark/light theme, keyboard radio selection and links from Syllabus/Topic/Practice. Run npm test -- --run and npm run build.
