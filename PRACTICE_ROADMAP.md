# PRACTICE_ROADMAP — domain-specific labs for every topic

## Goal
Replace the lazy auto-generated 5-lab "nav / files / read / pipe / sys" curriculum (same for every topic) with **domain-specific** practice that actually teaches the topic. A Python topic should ask the learner to read Python files and grep for `def`, write a tiny `app.py`, etc. A Git topic should ask for `git init → add → commit → log`. An AWS topic should ask the learner to inspect a `cloudformation.yml` and grep for resources. **No more "press pwd to pass Python OOP".**

## Schema (unchanged)
We reuse the existing `PracticeJson` shape compiled by `src/content/practice.ts` (regex strings + `FsCheck` DSL). **No code changes.** Only the generator script changes — the runtime is happy because the JSON shape is identical.

## Constraints
- The browser terminal simulator only supports ~80 unix commands (no real `python`, `git`, `npm`, etc. execution). So domain labs check `expectCommand` for the **shape** of the right command (e.g. `^git\s+add\s+.*README`) and `expectFs` for the resulting files. This is exactly what `linux-essentials.json` already does.
- Each topic gets a domain-themed `scratchDir` seeded with `setup.files` relevant to the topic.
- Each topic gets **3–5 labs** of **5–10 challenges**. Hand-rolled where useful, generated from a topic-aware template otherwise.

## Phased execution
Each phase regenerates one folder, runs the audit, runs the build, and commits + pushes (so failures are bisectable). The shared infrastructure phase comes first.

---

### Phase 0 — Infrastructure
- [x] Existing `PracticeJson` schema + runtime compiler in `practice.ts`. No changes.
- [x] **Per-folder generator infrastructure** under `scripts/practice_gen/`:
  - `scripts/practice_gen/__init__.py` — tiny helpers (`challenge(...)`, `lab(...)`, `practice(...)`, `cwd(...)`, `file_exists(...)`, `file_content(...)`, etc.) that construct the JSON shape compiled by `src/content/practice.ts`.
  - `scripts/practice_gen/<folder>.py` — one Python file per folder, exporting `TOPIC_GENERATORS = { topic_id: () -> PracticeJson }`. Each function is hand-written and domain-aware (no shared "5 generic labs" template).
  - `scripts/run_practice_phase.py <folder>` — driver that walks the folder, looks up each topic id in `TOPIC_GENERATORS`, replaces the topic's `practice` block, validates the JSON before writing, prints a table. Topics without a generator are left untouched, so phases are incremental and safe.
- [x] Audit verified after each phase with `scripts/audit_practice.py`.

### Phase 1 — `foundations/` (9 topics) ✅ DONE
- `linux-essentials` — kept hand-written (10 labs / 87 challenges) — driver auto-skips topics with no generator.
- `git-fundamentals` — **4 labs / 26 challenges** covering init/add/commit, branching/merging, remotes/push/pull, fix/rewind (diff/restore/reset/amend/stash).
- `relational-databases` + `relational-databases-sql` — **3 labs / 13 challenges each** (explore schema, write JOIN/aggregation queries, fix schema with index + foreign key).
- `embedded-databases` — **2 labs / 8 challenges** (explore SQLite migrations, add `tags` column migration).
- `memory-stack-heap` — **2 labs / 9 challenges** (find stack vs heap allocations in a crash log, spot OOM + StackOverflowError).
- `pointers-references` — **2 labs / 8 challenges** (grep `*ptr` / `&var` / `NULL` in C source, fix null-pointer deref with `sed`).
- `recursion-mental-model` — **2 labs / 9 challenges** (trace call stack in `trace.log`, find base vs recursive case in `fact.py`).
- `time-space-complexity` — **2 labs / 8 challenges** (read benchmark `bench.txt`, count nested loops in `nested.py`).
- Audit: 123 / 123 healthy. Build clean.

### Phase 2 — `python/` (5 topics) ✅ DONE
- `python-fundamentals` — **3 labs / 15 challenges** (explore codebase, find Python idioms, edit source).
- `python-oop` — **3 labs / 13 challenges** (count classes, extend Bird/Circle hierarchy, find dunder methods).
- `python-functional` — **3 labs / 12 challenges** (find HOFs `map/filter/reduce/lambda`, generators & itertools, extend pipeline).
- `python-error-handling` — **3 labs / 13 challenges** (find `try/except/finally/raise`, patch a `ZeroDivisionError`, read a real traceback).
- `python-type-hints` — **3 labs / 11 challenges** (find annotations, `sed`-annotate a bare function, inspect `mypy.ini`).
- Audit: 123 / 123 healthy. Build clean.

### Phase 3 — `typescript/` (8 topics) ✅ DONE
- `ts-fundamentals` — **3 labs / 12 challenges** (explore codebase, find annotations & exports, add `Role` enum).
- `ts-interfaces-types` — **3 labs / 10 challenges** (inventory `interface`/`type`/unions/optionals, extend the discriminated `Shape` union with `Triangle`, add `Admin extends User`).
- `ts-generics` — **2 labs / 7 challenges** (find `<T>`/`<K, V>`/`extends` constraints, add `Pair<K, V>`).
- `ts-utility-types` — **2 labs / 7 challenges** (find `Partial`/`Pick`/`Omit`/`Record`, add `Readonly<User>` alias).
- `ts-advanced-types` — **2 labs / 5 challenges** (find conditional/mapped/template-literal types, add `Flatten<T[]>`).
- `ts-decorators` — **2 labs / 7 challenges** (find `@Component`/`@log`, confirm `experimentalDecorators`, add `@Injectable`).
- `ts-modules` — **2 labs / 8 challenges** (find `export`/`import`/barrels, add `strings.ts` + re-export through `index.ts`).
- `ts-tsconfig` — **2 labs / 7 challenges** (inspect every compiler option, tighten with `noUncheckedIndexedAccess`, add `paths` alias).
- Audit: 123 / 123 healthy. Build clean.

### Phase 4 — `react/` (9 topics) ✅ DONE
- `react-fundamentals` — **3 labs / 12 challenges** (explore `<App>`/`<Counter>` tree, find JSX/hooks/props, add `<Reset>` sibling).
- `react-hooks` — **3 labs / 8 challenges** (find `useMemo`/`useCallback`/`useEffect`, locate custom `useDebounced`, add `useRef`).
- `react-state-effects` — **2 labs / 6 challenges** (find controlled state + effect cleanup, add a controlled checkbox).
- `react-rendering` — **1 lab / 4 challenges** (find `memo`/`useMemo` bailouts + `key=` props in a sorted list).
- `react-context` — **2 labs / 7 challenges** (anatomy of a Theme context: `createContext` / `Provider` / `useContext` / error-guard, add `Locale` context).
- `react-forms` — **1 lab / 5 challenges** (find controlled `value=`/`onChange=`/`preventDefault`/error-render).
- `react-performance` — **1 lab / 5 challenges** (find `memo`/`useMemo`/`useCallback` plus the expensive function).
- `react-router` — **2 labs / 6 challenges** (find `createBrowserRouter`/`path:`/`useParams`, add a 404 catch-all route).
- `react-server-components` — **2 labs / 6 challenges** (find `"use client"` / `async function Page()` / `await`, add a `"use server"` actions file).
- Audit: 123 / 123 healthy. Build clean.

### Phase 5 — `angular/` (9 topics) ✅ DONE
- `angular-fundamentals` — **3 labs / 11 challenges** (explore project, find `@Component`/`selector`/`template`/`standalone`, add `<app-banner>`).
- `angular-data-binding` — **2 labs / 6 challenges** (find `{{ }}` / `[prop]=` / `(event)=` / `[(ngModel)]`, add `[hidden]=`).
- `angular-directives` — **1 lab / 6 challenges** (find `*ngFor`/`*ngIf`/`*ngSwitch`/`[class.x]`/`<ng-template>`).
- `angular-forms` — **1 lab / 5 challenges** (anatomy of reactive form: `FormBuilder`/`formControlName`/`Validators.*`/`(ngSubmit)`).
- `angular-services-di` — **1 lab / 4 challenges** (find `@Injectable`/`providedIn: 'root'`/`inject(`).
- `angular-rxjs` — **1 lab / 6 challenges** (`Subject`/`debounceTime`/`distinctUntilChanged`/`switchMap`).
- `angular-routing` — **1 lab / 5 challenges** (find `path:`/`canActivate`/`loadComponent`/`**`).
- `angular-signals` — **2 labs / 6 challenges** (find `signal()`/`computed()`/`effect()`/`.update()`, add `clear()` using `.set([])`).
- `angular-standalone` — **1 lab / 5 challenges** (find `bootstrapApplication`/`standalone: true`/`providers`/`provideRouter`).
- Audit: 123 / 123 healthy. Build clean.

### Phase 6 — `java/` (2) + `dsa-java/` (19) ✅ DONE
- `java-multithreading` — **2 labs / 8 challenges** (find `Thread`/`synchronized`/`volatile`/`join()`, switch to `AtomicInteger`).
- `java-concurrency-advanced` — **2 labs / 8 challenges** (find `ExecutorService`/`ReentrantLock`/`CompletableFuture`/`.submit(`, add `CountDownLatch`).
- All 19 `dsa-java-*` topics — **3 labs / 11 challenges each** (inspect Solution.java + input.txt; find topic-specific patterns: two-pointer, sliding window, hashmap, dfs/bfs, dp recurrence, etc.; extend with a topic-specific TODO marker).
- Per-topic algorithms seeded: arrays prefix-sum, strings palindrome+StringBuilder, linked-list reverse, stacks valid-parens, queues `firstNegatives` with deque, hashing two-sum HashMap, sorting Arrays.sort+Comparator, searching binary search, recursion fact/fib, two-pointers maxArea, sliding-window longestSubstr with HashSet, trees height, binary-trees inorder DFS, tries kids[26], heaps kth-largest PriorityQueue, graphs BFS, advanced-graphs Dijkstra, dp-intro climbing stairs, dp-sequences LIS.
- Audit: 123 / 123 healthy. Build clean.

### Phase 7 — `networking/` (9 topics) ✅ DONE
- `firewalls` — **2 labs / 8 challenges** (grep iptables/nftables DROP/ACCEPT defaults, audit log, add UDP rule).
- `load-balancing` — **2 labs / 7 challenges** (nginx upstream + haproxy backend, weights/backup, add 4th server).
- `proxies` — **1 lab / 5 challenges** (forward vs reverse, `proxy_pass`/`X-Forwarded-For`/acl).
- `rate-limiting` — **1 lab / 6 challenges** (nginx `limit_req_zone` token-bucket + Redis sliding window + 429 in access.log).
- `rpc` — **1 lab / 7 challenges** (`users.proto` services/rpc/stream/message + gRPC python client).
- `websockets` — **1 lab / 6 challenges** (`onopen`/`onmessage`/`onclose`/`send` + Python `websockets.serve`).
- `long-polling` — **1 lab / 5 challenges** (compare `setInterval` short vs `/messages/wait` long with AbortSignal).
- `qps-capacity` — **1 lab / 6 challenges** (read `load.txt` worksheet + `bench.log` p50/p95/p99, count ok rows).
- `ftp` — **1 lab / 7 challenges** (trace `USER`→`PASS`→`PASV`→`RETR`→`QUIT` session + `vsftpd.conf` `ssl_enable`).
- Audit: 123 / 123 healthy. Build clean.

### Phase 8 — `cloud-devops/` (7 topics) ✅ DONE
- `docker` — **3 labs / 12 challenges** (inspect multi-stage Dockerfile, docker-compose API+Postgres, add redis service).
- `kubernetes` — **2 labs / 8 challenges** (Deployment/Service/ConfigMap manifests, scale replicas 3→5 via sed).
- `cicd-pipelines` — **2 labs / 8 challenges** (GitHub Actions + GitLab CI: triggers/jobs/secrets/needs, add lint step).
- `cloud-fundamentals` — **1 lab / 6 challenges** (regions, AZ note, shared-responsibility, pricing.csv).
- `error-logging` — **1 lab / 6 challenges** (app.log INFO/WARN/ERROR, retries, Prometheus-style alerts.yml).
- `pycharm` — **1 lab / 6 challenges** (`.idea/` run config XML, shortcuts md, project TODOs).
- `serverless-patterns` — **1 lab / 8 challenges** (`serverless.yml` S3 + httpApi triggers, `handler.py` resize/thumbnail).
- Audit: 123 / 123 healthy. Build clean.

### Phase 9 — `aws/` (7 topics)
- Each AWS topic gets domain configs (CloudFormation/SAM/IAM JSON, VPC YAML, SQS queue config) to inspect and tweak.

### Phase 10 — `ai/` (15 topics)
- `prompting-fundamentals`, `prompt-engineering-advanced` — edit `prompt.txt`, check for system/user roles, persona, few-shot examples.
- `llms`, `transformers`, `neural-nets`, `ml-basics` — read `train.py`, `config.yml`; grep for hyperparameters.
- `rag`, `vector-databases` — inspect chunking config, embedding model name.
- `agents`, `llm-ops`, `fine-tuning`, `multimodal-models`, `ai-safety-alignment`, `ai-image-generation`, `leverage-strategies` — each gets domain-specific file inspection.

### Phase 11 — `scaling/` (6 topics)
- `caching` — inspect a `redis.conf` style file, find TTL/eviction policy.
- `kafka`, `rabbitmq` — inspect broker config / topic config.
- `partitioning`, `sharding`, `embedded-databases` — schema files + partition keys.

### Phase 12 — `security/` (1 topic) + `system-design/` (9 topics)
- `security-fundamentals` — audit log inspection, find brute-force/IAM weaknesses, harden a `policy.yml`.
- System design topics — inspect architecture YAML/JSON, find SLO/error-budget lines, count microservices.

### Phase 13 — `finance/` (7 topics) + `advanced/` (2)
- Finance — read `transactions.csv`, compute monthly spend via `awk`, find outliers via `grep`.
- `git-advanced` — rebase/cherry-pick/bisect prompt shapes.
- `sql-advanced` — window functions, CTEs, query plans.

### Phase 14 — Audit + docs
- Run `scripts/audit_practice.py` → 124 / 124 healthy.
- Sample 10 topics manually: confirm Lab 1 prompt mentions the topic by name and the commands are domain-appropriate (not `pwd`/`cd`).
- Update `EXPANSION_GUIDE.md` to describe the new per-folder generators.
- Update `README.md` total challenge count.

### Phase 15 — Commit + deploy
- Single commit per phase OR one big commit at the end (we'll do one at the end since the script is idempotent and the audit is the safety net).
- `git push origin main` → watch GitHub Actions → confirm Pages deploy is green.

---

## Done criteria
- Every topic JSON's `practice` block has prompts that reference the topic's subject matter, not generic Linux commands.
- Lab A of `python-oop` should NOT say "Print the current directory" — it should say something like "Find every class declaration in `solution.py`".
- The runtime grader is unchanged; the JSON shape is unchanged.
- All 124 topics audit healthy and the build is clean.

