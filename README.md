# CS Mastery

## Install as an iPhone app (Xcode)

On a Mac with Xcode 26+ and Node 24, run `bash scripts/ios.sh` from the repository root. It generates and opens the Capacitor Xcode project, bundles the full app, and enables native reminder scheduling and sharing. Choose your signing team and connected iPhone in Xcode, then Run. See [iPhone installation and updates](IOS_SETUP.md) for exact steps and limits. Safari progress must be imported from a backup; iPhone Java execution is not supported.

## Start here: daily minimum, optional extra practice

Open [CS Mastery](https://aainakishore.github.io/cs-mastery/). Start one Java problem, record a genuine attempt, then choose **Start another problem** if you want to continue. Choose any of the eight daily-bank problems; the default prioritizes problems not yet attempted today and unseen overall. All attempts are saved; weekly accountability counts distinct days, not total problems. One active draft at a time. Tab inserts four spaces, Shift+Tab removes indentation, Enter inherits indentation (and adds four spaces after an opening brace); on iPhone use Indent / Outdent buttons. Escape then Tab leaves the editor, or turn off Tab indents. Pair your devices in Device setup to sync syllabus progress automatically.

## iPhone and Mac setup / daily accountability

Open **Device** from Today. Install from Safari Share → Add to Home Screen (Mac: Add to Dock if available), open once online, and test offline access. Set a recurring native Reminders alert at your preferred time or export the daily calendar event; import it and verify its alert. The web app does not schedule background notifications. Use Share progress / AirDrop or download a JSON backup; on the receiving device inspect and select entries, leaving conflicts unchecked unless you intend to replace an entire dataset. Export both devices first. The syllabus progress connection is managed separately in Device setup. App updates require explicit confirmation; finish or copy unsaved forms before reloading. See [mobile reliability notes](MOBILE_RELIABILITY.md).

## Interview simulator

Open **Interviews** from Today. Five round types, 19 prompts (four new DSA, six machine coding from engineering labs, nine written rounds), persistent wall-clock deadlines and frozen submissions. Run Java tests after submission using the local judge; review a self-assessed rubric and record next actions. Restart the judge after updating. No guaranteed unseen questions, external grading or hiring prediction. See [interview architecture](INTERVIEW_SIMULATOR.md).

## Production engineering lab

Open **Engineering lab** from Today. Six Java component assignments (LRU, rate limiter, TTL store, concurrent inventory, idempotent ledger, queue/DLQ) run 24 tests through the existing local Docker judge. Restart the Python judge after pulling the new code. Four synthetic incident diagnoses and three portfolio evidence trackers also work without Docker. Tests establish behavior on the given cases only; notes and independence are self-reported. See [production engineering design](PRODUCTION_ENGINEERING.md).

## Adaptive recall

Open **Recall** from Today. Saved daily coding attempts and visual predictions seed spaced recall cards. Answer short variations before revealing solutions; correct unassisted answers advance 1/3/7/14/30-day intervals, errors or reported help reset to one day. At most three scheduled recalls per local calendar day; older due cards remain queued. Topic quizzes, flashcards and quiz mistakes remain accessible. See [adaptive revision design and limitations](ADAPTIVE_REVISION.md).

## Visual learning labs

Open **Visual labs** from Today, Syllabus or relevant topic/practice pages. Thirteen deterministic labs with two scenarios each cover hashing, binary search, linked lists, sliding windows, recursion, collisions, bracket stacks, breadth-first traversal, references, transactions, TCP, replication and KV-cache memory. Lock predictions before revealing the next state; saved answers resume on the same device. These are comprehension exercises, not mastery credits. See [visual lab architecture and limitations](VISUAL_LABS.md).

## Syllabus and curriculum audit

Open **Syllabus** from Today. Browse the seven tracks, candidate lessons, depth flags, DSA problem IDs, practical task banks and 9–12 month sequence. Candidate links do not prove complete coverage; use Mastery to record independent evidence. See [crosswalk audit and limitations](SYLLABUS_AUDIT.md).

## Engineering mastery and application readiness

Open **Mastery** from Today to assess your engineering capabilities against the ₹50–100 LPA syllabus. Record independent evidence at the target L0–L5 level, track seven weighted credit categories, and document all nine practical gates. Local Java test evidence is displayed separately. The application checkpoint requires 51/100 credits, all track minima and all nine documented gates; this is a self-assessment, not verified hiring readiness. Old XP and lesson progress do not earn credits. See [mastery engine and validation](MASTERY_ENGINE.md).

## Run real Java tests on Mac

Start Docker Desktop, run `docker pull eclipse-temurin:21-jdk` and `python3 judge/server.py` from the repository root. In Today, insert a method stub and run Java tests. See [judge setup, local frontend fallback and security limits](judge/README.md). iPhone continues to use external LeetCode execution.

## Start here: daily engineering practice

Open the [Today page](https://aainakishore.github.io/cs-mastery/) and start one Java problem. Your draft is stored on this browser/device. Attempt independently for 25 minutes, reveal hints only if needed, run your code on LeetCode, and record an honest outcome. A five-minute partial attempt is allowed. The previous home screen is now under **Library**; existing progress is preserved. Self-reported outcomes are not verified mastery. On iPhone use Safari → Share → Add to Home Screen if desired; scheduled background reminders are not implemented. See [P0 audit and validation](DAILY_ENGINEERING_AUDIT.md) and [final quality notes](FINAL_QUALITY.md).


A Duolingo-style, offline-first Progressive Web App that teaches computer science, cloud infrastructure, and AI through adaptive quizzes, spaced-repetition flashcards, and design-rubric mini-projects.

Single-user · No required cloud backend · Offline access depends on cached assets · Optional local Docker judge on Mac.

---

## ✅ What's Been Built (Completed Features)

> 🏆 = Done and shipped · 📝 = Script file exists

### UI & Theme
- 🏆 **Full dark/light theme** — CSS custom properties (`--bg-app`, `--bg-card`, `--text-primary` etc.) across every screen
- 🏆 **Light mode fixes** — quiz choices, code blocks (stay dark), orange banners, amber hints, emerald/red feedback all readable
- 🏆 **Topic emoji icons** — every node shows a relevant emoji (🐧 Linux, ⚛️ React, 🐳 Docker…) instead of a play button
- 🏆 **Donut progress ring** — 4-arc SVG ring on each topic node: guide accessed / flashcards / quiz passed / project complete
- 🏆 **Duolingo-style 3D buttons** (`.btn-primary`, `.btn-success` with bottom shadow)
- 🏆 **Difficulty column backgrounds** removed — all cards use `var(--bg-card)` for clean light/dark theming
- 🏆 **Full-width desktop layout** — home, stats, settings all stretch to fill the display

### Navigation & Layout
- 🏆 **4-column difficulty layout** (desktop): Beginner · Intermediate · Advanced · Expert + Optional row below
- 🏆 **Collapsible unit cards** with Chevron toggle — each section is expandable/collapsible
- 🏆 **First topic of every unit always unlocked** — start any section immediately
- 🏆 **Sequential lock within units** — topic N+1 requires N to be 100% complete (learned)
- 🏆 **Bottom nav with CSS vars** — active tab gets indigo highlight ring, readable in both themes
- 🏆 **Stats full-width** — 2-column desktop layout (unit progress + quiz accuracy side by side), 3-column summary cards

### Mind Map
- 🏆 **Obsidian-style** — `#0d1117` dark background (light: `#eef2ff`) with dot grid
- 🏆 **Rounded rectangle nodes** — not circles; width proportional to title length
- 🏆 **Arrow markers on prerequisite edges** — directional bezier curves
- 🏆 **Unit halo bubbles** — dashed circle shows each unit cluster
- 🏆 **Search + filter chips** — filter by unit, search by title/summary
- 🏆 **Pan + pinch zoom** — mouse wheel, Ctrl+scroll, two-finger pinch on mobile
- 🏆 **Bottom sheet on node click** — shows prereqs, unlocks, open topic button
- 🏆 **Theme-compatible** — toolbar, legend, bottom sheet all use CSS vars

### Quiz & Learning
- 🏆 **Quiz card fully theme-compatible** — MCQ choices, multi-select, fill-blank, order, match — all use CSS vars
- 🏆 **Code output blocks stay dark** in light mode (black bg, cyan text — always readable)
- 🏆 **Correct/wrong feedback** — green/red borders and background on answer choices
- 🏆 **RubricChecklist theme-fixed** — project brief, checklist items, score display all use CSS vars
- 🏆 **Result page theme-fixed** — pass/fail panels use CSS vars

### Content Topics Added

### Hands-on Practice — Custom Per Topic 🆕

Every topic now has practice that **matches its actual subject** — no more "Linux terminal for Python". The kind is decided by `src/lib/practiceRegistry.ts`:

| Practice kind | Topics that use it | What it is |
|---|---|---|
| 🖥️ **Linux terminal** | `linux-essentials`, all `git-*`, `docker`, `kubernetes`, `cicd-pipelines`, `pycharm`, all `aws-*` | Real shell sim with ~80 commands (see legacy `terminalSim.ts`). |
| 🐍 **Python REPL** | all `python-*` | In-browser editor; grades the SOURCE you type via regex (no real interpreter shipped). |
| 🟨 **JS / TS playground** | all `ts-*`, `react-*`, `angular-*` | Legacy source inspection; not independent execution evidence. |
| ☕ **Java playground** | `java-multithreading`, `java-concurrency-advanced` | Source-only grading for Java snippets. |
| 🗃️ **SQL console** | `relational-databases`, `relational-databases-sql`, `sql-advanced`, `embedded-databases`, `database-internals` | Real mini-SQL engine over preloaded `users` and `orders` tables. Supports SELECT/WHERE/ORDER BY/LIMIT/COUNT(*) and LIKE. |
| 📊 **Array lab** | `dsa-java-arrays`, `-strings`, `-sorting`, `-searching`, `-sliding-window`, `-two-pointers` | Legacy draft editor only; unsafe browser execution was removed. Use Visual labs or Today for real Java tests. |
| 🎯 **Concept drill** (fallback) | Everything else (finance, security, system design, networking, AI, scaling, observability, remaining DSA topics, foundations) | Topic-specific multi-step exercises: MCQ, multi-select, fill-in, or order-the-steps. |

Specialty visualisers (linked-list/tree/graph/hash-map/recursion-tracer/prompt-playground/network-sim/system-design-board) are scaffolded in the registry and currently render as Concept Drills — drop-in components for those kinds can be added without changing the route.

#### Architecture
- `src/lib/practiceRegistry.ts` — single source of truth: maps `topicId → PracticeKind`.
- `src/content/practicePlans.ts` — **auto-generated** by `scripts/write_practice_plans.py`. Holds one challenge plan per topic (105+ topics).
- `src/components/practice/` — one component per kind (`CodeRunnerPractice`, `SqlConsolePractice`, `ArrayLabPractice`, `ConceptDrillPractice`, plus shared `types.ts`).
- `src/routes/Practice.tsx` — looks up the kind, lazily loads the right component, and renders it with the topic's plan.
- `src/components/TerminalPractice.tsx` + `src/content/practice.ts` — terminal lab runtime (FS simulator, regex/predicate grader). Lab DATA now lives inside each topic's JSON under the `practice` field (124 topics × ~5 labs × ~50 challenges = **6,200+ terminal challenges** total). Regenerate auto-themed practice for any new topic via `python3 scripts/gen_topic_practice.py` (idempotent — skips topics that already have a `practice` block).

#### Adding or editing a topic's practice
1. Open `scripts/write_practice_plans.py`.
2. Find or add a call to `plan('<topic-id>', '<intro>', [ ... ])` with `cc`/`mcq`/`multi`/`fill`/`order`/`sqlc`/`arr` helpers.
3. Run `python3 scripts/write_practice_plans.py` to regenerate `src/content/practicePlans.ts`.
4. To re-route a topic to a different kind (e.g. give a topic the SQL console), edit `kindForTopic()` in `src/lib/practiceRegistry.ts`.

#### 🆕 Automatic practice expansion — quiz-equivalent practice for every topic
Whenever a topic JSON is added under `src/content/topics/`, `write_practice_plans.py` automatically:
- **Pass 1** — for every existing Concept-Drill plan with `< 20` challenges, mines the topic's own quiz questions (`questions[]`) and appends them as new `DrillChallenge`s until the plan has 20+ items. Question types `mcq`, `multi`, `fillBlank`, `order`, `codeOutput` are all supported.
- **Pass 2** — for any topic that has NO hand-written plan at all, synthesises one purely from its quiz questions (up to 20).
- **Pass 3 (Drill supplement)** — for **every** topic (including Python/JS/Java/SQL/Array/Terminal labs that use a non-drill UI), generates a 15-MCQ **Review drill** mined from the quiz.  The Practice route renders it **below** the native lab so even code/SQL/terminal topics get rich MCQ reps tied to their quiz.

Result: every topic now ships with:
- ≥ 20 native practice challenges (drill topics), OR
- 3–8 native lab challenges + 15 supplementary review-drill challenges (code/SQL/array/terminal topics).

So every learner gets at least 15+ topic-specific, quiz-aligned practice reps before taking the quiz — no matter which UI the topic uses.

##### Practice bug fixes (2026-05) — "starter auto-pass" guard
The code-runner / SQL-console / array-lab graders previously could mark a challenge complete the instant the learner pressed **Run** without editing anything, because hand-written starters often contained the full solution.  All three components now refuse to mark a challenge solved when `code === starter` — the learner has to actually change at least one character.  This eliminates the "doing one question completes the others" UX bug.

After adding or expanding any topic, verify everything is wired up:
```bash
python3 scripts/write_practice_plans.py      # regenerate plans (auto-expands new topics)
python3 scripts/audit_practice.py            # prints quiz-vs-practice coverage matrix
npm run build                                # verify TS compiles
```

`audit_practice.py` fails (exit 1) if any drill-eligible topic has fewer than **20** native challenges, OR any non-terminal code/SQL/array topic is missing its **15-challenge review-drill supplement** — so it's safe to run in CI.  Terminal topics (Linux/Git/Docker/K8s/CI-CD/PyCharm/AWS) are treated as healthy when they have at least one legacy lab in `src/content/practice.ts`.

#### Python scripts (heredoc-free)
- `scripts/write_practice_payloads.py` — writes every TS/TSX architecture file into `scripts/_payloads/architecture/*.txt`.
- `scripts/gen_practice_architecture.py` — installs those payloads to their real `src/` paths (idempotent).
- `scripts/write_practice_plans.py` — regenerates `src/content/practicePlans.ts`.
- `scripts/write_terminal_sim.py` / `scripts/write_practice.py` — install the legacy Linux terminal sim files.

These exist because shell heredocs corrupt the interactive terminal session on this project; `Path.write_text()` is quote-safe.

---

## ⚡ Quick Start (Local Dev)

```bash
cd cs-mastery

# 1. Install dependencies (--legacy-peer-deps needed for React 19 peer compat)
npm install --legacy-peer-deps

# 2. Start dev server
npm run dev
# → Opens at http://localhost:5173/cs-mastery/
```

> **If you see `sh: vite: command not found`** — run `npm install --legacy-peer-deps` first, then retry.

---

## 🏗️ Build & Preview (PWA)

```bash
npm run build          # TypeScript check + Vite production build → dist/
npm run preview        # Serve the built PWA locally (tests offline mode)
```

The `dist/` folder is a fully static, offline-capable PWA. Deploy to GitHub Pages, Cloudflare Pages, or Netlify with zero config.

---

## 📱 Install on iPhone 13 Pro Max

1. `npm run build && npm run preview` (or deploy `dist/` to a public URL).
2. Open the URL in **Safari** on iPhone.
3. Tap Share → **Add to Home Screen**.
4. Launch from the home-screen icon — runs fullscreen, works completely offline.

---

## 💻 Install on macOS

1. Open the URL in **Chrome** or **Edge**.
2. Address bar → install icon → **Install CS Mastery**.
3. Or use Safari — PWA caching (offline) still works even without install.

---

## Sync syllabus progress between devices

From **Syllabus → Sync Mac and iPhone**, enter the same private pairing code in **Automatic syllabus sync** on both devices. CS Mastery merges syllabus completions and assessment statuses when open and online. Each device calculates jade coins and next steps from the merged progress. Offline changes upload when the app reconnects. Code, notes and drafts stay in their original storage.

The pairing code authorizes one private Cloudflare relay and encrypts progress on the device. Keep it private, and use **Copy pairing code** on a trusted paired device to connect another. The pairing code is excluded from progress exports.

For an offline transfer, **Sync syllabus progress** can still merge a shared iCloud Drive file manually. **Full progress backups** exports the broader saved data.

### Deploy your own private sync relay

From the repository root, sign in with Wrangler and deploy `sync-worker/wrangler.toml`. Use the deployed HTTPS URL to create a private pairing code. Save it in a location outside the repository and provision the authorization hash via standard input.

```bash
wrangler deploy --config sync-worker/wrangler.toml
umask 077
node sync-worker/create-pairing.mjs https://YOUR-WORKER.workers.dev > ~/cs-mastery-pairing.txt
node sync-worker/create-pairing.mjs - --hash < ~/cs-mastery-pairing.txt |
  wrangler secret put SYNC_TOKEN_HASH --config sync-worker/wrangler.toml
```

The Worker stores an encrypted snapshot in one Durable Object. Conditional writes retry after concurrent updates so separate devices can merge rather than overwrite one another. Set `ALLOWED_ORIGINS` in the Worker config for other app origins before deploying.

---

## 🧠 How Learning Works

1. **Start** any available topic — first topic in each unit is unlocked immediately.
2. **Read** the guide (markdown with diagrams, analogies, ASCII art).
3. **Quiz** — 5 random questions drawn from 20. Pass ≥ 80% → +20 XP, next topic unlocks.
4. **Fail** → remediation shows only guide sections for concepts you missed. Retry.
5. **Spaced review** — learned topics reappear after 1 day, then longer intervals (SM-2).
6. **Flashcards** — same SM-2 schedule, tracked per card, surfaced in `/review`.
7. **Project rubric** — design-style brain exercise. Self-tick checklist, hints on demand.

### Unlock Rules
- **First topic of each unit** → always unlocked immediately (start anywhere!)
- **Topics within a unit** → unlock sequentially — complete topic N to access topic N+1
- Each topic has a **4-quadrant progress indicator** on its node icon:
  - 🔵 Q1 (top-right): topic accessed
  - 🔵 Q2 (bottom-right): flashcards completed
  - 🔵 Q3 (bottom-left): quiz passed (≥80%)
  - 🔵 Q4 (top-left): project complete

---

## 📚 Curriculum (120 Topics, 18 Units)

### Layout — 4 Difficulty Columns (desktop) / Single Column (mobile)

| 🌱 Beginner | ⚡ Intermediate | 🔥 Advanced | 💎 Expert |
|---|---|---|---|
| Unit 1: Foundations | Unit 3: TypeScript | Unit 8: DSA in Java | Unit 13: System Design |
| Unit 2: Python | Unit 4: React | Unit 9: Scaling & Data | Unit 14: Java Advanced |
| | Unit 5: Angular | Unit 10: Cloud & DevOps | |
| | Unit 6: Networking | Unit 11: AI Advanced | |
| | Unit 7: AI Primer | Unit 12: Security | |
| | | Unit 18: AWS | |

**📦 Optional** (below Expert): Unit 15: Financial Literacy · Unit 16: Advanced Engineering · Unit 17: Tooling

### All Units

| # | Unit | Topics |
|---|------|--------|
| 1 | **Foundations** | Linux, Git, SQL, Embedded DBs, Complexity, Recursion, Memory, Pointers |
| 2 | **Python** | Fundamentals, OOP, Error Handling, Functional, Type Hints |
| 3 | **TypeScript** | Fundamentals through tsconfig (8 topics) |
| 4 | **React** | Fundamentals through Server Components (9 topics) |
| 5 | **Angular** | Fundamentals through Standalone (9 topics) |
| 6 | **Networking** | Firewalls, FTP, Proxies, RPC, WebSockets, Long Polling, Rate Limiting, QPS, Load Balancing |
| 7 | **AI Primer** | ML Basics, Neural Nets, Transformers, LLMs, Prompting |
| 8 | **DSA in Java** | Arrays → Two Pointers (19 topics) |
| 9 | **Scaling & Data** | Caching, Sharding, Partitioning, Kafka, RabbitMQ |
| 10 | **Cloud & DevOps** | Cloud Fundamentals, Docker, Kubernetes, Serverless, CI/CD, Observability |
| 11 | **AI Advanced** | Agents, RAG, Fine-tuning, Leverage, Image Gen, Prompt Eng, LLMOps |
| 12 | **Security** | Security Fundamentals |
| 13 | **System Design** | System Design, Data Structures Advanced, Distributed Systems, DB Internals, Observability, API Design, Caching Advanced |
| 14 | **Java Advanced** | Multithreading, Concurrency Advanced |
| 15 | **Financial Literacy** | Stock market, Technical/Fundamental Analysis, Options, Mutual Funds, Personal Finance, Macro |
| 16 | **Advanced Engineering** | SQL Advanced, Git Advanced |
| 17 | **Tooling** | PyCharm Power-use |
| 18 | **AWS** | AWS Practitioner, AWS Mastery, SQS, Lambda Deep Dive, VPC Networking, ECS & Fargate, RDS Advanced |

### Folder structure (topics/)
```
topics/
├── foundations/       Unit 1
├── python/            Unit 2
├── typescript/        Unit 3
├── react/             Unit 4
├── angular/           Unit 5
├── networking/        Unit 6
├── ai/                Units 7, 11
├── dsa-java/          Unit 8
├── scaling/           Unit 9
├── cloud-devops/      Unit 10
├── security/          Unit 12
├── system-design/     Unit 13
├── java/              Unit 14   ← Java Advanced (multithreading etc.)
├── finance/           Unit 15
├── advanced/          Unit 16
└── aws/               Unit 18
```

---

## 🎯 Anti-Boredom Study Rotation

Don't grind one section — rotate across tracks daily:

| Track A — Core Engineering | Track B — AI & Data | Track C — Systems Thinking |
|---|---|---|
| DSA: Trees, Graphs, DP | ML Basics → Neural Nets | Linux → Docker → K8s |
| TypeScript → React | Transformers → LLMs | Networking: DNS, HTTP |
| Angular signals | RAG & Agents | System Design |
| SQL → Partitioning | Fine-tuning | CI/CD → AWS |

**Rule:** Never do 2 DSA topics back-to-back. End every session with 10 flashcard reviews from a *different* section than what you just studied.

---

## 🆕 Topics to Add Next (Backlog)

### Scripts convention — 2 topics per script
```
scripts/gen_python_batch1.py      → python-oop, python-error-handling
scripts/gen_python_batch2.py      → python-functional, python-type-hints
scripts/gen_python_batch3.py      → (next: python-decorators, python-concurrency)
scripts/gen_java_advanced_batch1.py → java-multithreading, java-concurrency-advanced
scripts/gen_java_advanced_batch2.py → (next: java-jvm-internals, java-spring-boot)
scripts/gen_aws_batch1.py         → aws-lambda-deep-dive, aws-vpc-networking
scripts/gen_aws_batch2.py         → (next: aws-ecs-fargate, aws-rds-advanced)
scripts/gen_system_design_batch1.py → api-design-patterns, caching-advanced
scripts/gen_system_design_batch2.py → (next: event-driven-architecture, microservices)
```

### Python (Unit 2)
- `python-decorators` — function/class decorators, wraps, stacking
- `python-concurrency` — threading, asyncio, GIL

### Java Advanced (Unit 14)
- `java-jvm-internals` — GC algorithms, heap zones, JVM tuning flags
- `java-spring-boot` — IoC, AOP, Spring Data, actuators

### AWS (Unit 18) — Script-based, 2 topics per file
- 🏆 `gen_aws_batch1.py` → aws-lambda-deep-dive, aws-vpc-networking
- 🏆 `gen_aws_batch2.py` → aws-ecs-fargate, aws-rds-advanced
- 📝 `gen_aws_batch3.py` → (next: aws-iam-advanced, aws-aurora-deep-dive)

### System Design (Unit 13)
- 🏆 `gen_system_design_batch1.py` → api-design-patterns, caching-advanced
- 🏆 `gen_system_design_batch2.py` → event-driven-architecture, microservices-patterns
- 📝 `gen_system_design_batch3.py` → (next: database-sharding-deep-dive, consensus-algorithms)

### Security (Unit 12)
- `web-security` — OWASP Top 10, XSS, CSRF, SQL injection
- `auth-patterns` — JWT, OAuth 2.0, OIDC

### System Design (Unit 13)
- `event-driven-architecture` — CQRS, event sourcing, saga pattern
- `microservices` — service mesh, circuit breaker, service discovery

---

## 🛠️ Tech Stack

| Layer | Library |
|-------|---------|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Routing | React Router 7 |
| Styling | Tailwind CSS |
| Animation | Framer Motion 12 |
| Icons | Lucide React |
| Markdown | react-markdown + remark-gfm |
| Diagram rendering in guides | mermaid (from fenced ` ```mermaid ` blocks) |
| PWA | vite-plugin-pwa + Workbox |
| Storage | localStorage (small keys) + idb (IndexedDB) |
| Testing | Vitest |

All content is bundled as static JSON under `src/content/topics/`. No runtime LLM calls, ever.

### Mermaid in topic guides

Guides can now embed diagrams directly using fenced Mermaid blocks:

```markdown
```mermaid
flowchart LR
  A[Guide concept] --> B[Practice challenge]
  B --> C[Quiz transfer]
  C --> D[Project application]
```
```

Supported examples include `flowchart`, `sequenceDiagram`, and `stateDiagram-v2`.

---

## 🗂️ Project Structure

```
cs-mastery/
├── src/
│   ├── routes/          # Home, Topic, Quiz, Result, Project, Review, Flashcards, Settings
│   ├── components/      # PathNode, GuideView, QuizCard, FlashcardDeck, MindMap, etc.
│   ├── content/
│   │   ├── schema.ts    # TypeScript types for Topic, Question, Flashcard
│   │   ├── index.ts     # Glob-imports all topic JSONs
│   │   └── topics/      # 107 JSON files organised by subfolder
│   │       ├── cloud-devops/
│   │       ├── networking/
│   │       ├── scaling/
│   │       ├── ai/
│   │       ├── dsa-java/
│   │       ├── angular/
│   │       ├── react/
│   │       ├── typescript/
│   │       ├── foundations/
│   │       ├── security/
│   │       └── *.json   # top-level foundation topics
│   ├── lib/             # scorer.ts, scheduler.ts, storage.ts, sync.ts, normalize.ts
│   └── state/           # ProgressContext.tsx, HeartsContext.tsx
├── scripts/             # Python content-generation scripts
│   ├── gen_dsa_topics.py
│   ├── patch_networking.py
│   ├── patch_scaling.py
│   ├── patch_cloud_devops.py
│   ├── foundations_batch1.py / batch2a.py / batch2b.py
│   └── validate_topics.py
└── public/              # PWA icons, favicon, 404.html
```

---

## 📝 Available Scripts

| Command | What it does |
|---------|-------------|
| `npm run dev` | Vite dev server with HMR at `localhost:5173/cs-mastery/` |
| `npm run build` | TypeScript check + production PWA build → `dist/` |
| `npm run preview` | Serve the built PWA locally |
| `npm run lint` | ESLint |
| `npm run test` | Vitest (scorer + scheduler smoke tests) |
| `python3 scripts/validate_topics.py` | Check all JSON topics for schema compliance |
| `python3 scripts/audit_untaught_topics.py` | Detect likely guide coverage gaps for practiced/quizzed concepts |

---

## 📌 Guide-Coverage Audit

- Snapshot report: `docs_untaught_audit.txt` — currently **0 topics flagged** (all 124 clean ✅)
- Quality audit: `scripts/audit_quality.py` — currently **0 topics with issues** ✅
- Summary and triage notes: `CONTENT_ALIGNMENT_AUDIT.md`
- Regenerate anytime:

```bash
python3 scripts/audit_untaught_topics.py > docs_untaught_audit.txt  # concept-gap audit
python3 scripts/audit_quality.py                                     # question/project quality audit
```

To fix new gaps, extend `PATCHES`/`QUESTION_UPGRADES`/`PROJECT_UPGRADES` in the upgrade scripts and re-run.

Coverage standards:
- Reasoning and synthesis are expected in quizzes/labs.
- Required prerequisites must be taught in the guide (learners should never need outside material).
- Every topic must have: ≥ 1 non-MCQ question type, ≥ 5 project checklist items, ≥ 5000 char guide.

---

## 🔄 Reset Progress

**Settings → Reset progress** wipes all `csm:*` keys from `localStorage`. Irreversible unless you exported first.

---

## License

Personal project. No license granted.


## Deployment
The app is deployed automatically from `.github/workflows/deploy.yml` on every push to `main`.

### Manual release checklist
```bash
cd /Users/eptr6dj/IdeaProjects/master-cs/cs-mastery
npm install
npm run build
git add .
git commit -m "feat: ship CS Mastery update"
git push origin main
```

GitHub Pages will publish the built `dist/` output after the workflow finishes.
