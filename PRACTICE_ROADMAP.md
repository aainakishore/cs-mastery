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

### Phase 9 — `aws/` (7 topics) ✅ DONE
- `aws-practitioner` — **4 labs / 21 challenges** (service taxonomy md, IAM JSON policy with Allow+Deny, pricing CSV, shared-responsibility md).
- `aws-lambda-deep-dive` — **5 labs / 27 challenges** (handler anatomy with context+env+boto3, SAM template with runtime/memory/timeout/policies, cold-start log analysis, async destinations with DLQ/retries, tighten via sed + tags).
- `aws-mastery` — **3 labs / 16 challenges** (Step Functions state machine with Task/Choice/End, EventBridge rules + targets, AppSync GraphQL with subscriptions).
- `aws-vpc-networking` — **4 labs / 21 challenges** (VPC + 4 subnets + IGW + NAT in 2 AZs, security groups with chained SourceSecurityGroupId, route tables, add 3rd-AZ private subnet).
- `aws-rds-advanced` — **3 labs / 17 challenges** (Postgres Multi-AZ + read replica + Aurora Serverless v2, slow-query log analysis, parameter-group tunables + autovacuum).
- `aws-ecs-fargate` — **3 labs / 19 challenges** (task definition with logs/healthCheck/IAM roles, service with rolling deploys, CPU target-tracking autoscaling).
- `aws-sqs` — **3 labs / 18 challenges** (standard + FIFO + DLQ with maxReceiveCount, consumer with long-poll/visibility/delete, producer with MessageAttributes).
- Audit: 123 / 123 healthy. Build clean.

### Phase 10 — `ai/` (15 topics) ✅ DONE
- `prompting-fundamentals` — **3 labs / 15 challenges** (system/user/assistant roles + Format requirement, few-shot EN/FR pairs + add new shot, anti-patterns audit + token-budget).
- `prompt-engineering-advanced` — **3 labs / 12 challenges** (chain-of-thought "Let's think step by step", ReAct Thought/Action/Observation loop, self-consistency + add Tree-of-Thoughts).
- `llms` — **3 labs / 15 challenges** (sampling params temperature/top_p/max_tokens/stop, tokens + context windows + cost, OpenAI chat.completions.create + sed to temperature=0).
- `transformers` — **3 labs / 16 challenges** (scaled-dot attention impl with matmul/softmax/masked_fill/sqrt(d_k), block anatomy (attn/FFN/LayerNorm/cross-attn), config.json hyperparams).
- `neural-nets` — **2 labs / 12 challenges** (PyTorch MLP with nn.Linear/ReLU/CrossEntropyLoss/Adam, training loop with loss.backward + opt.step, backprop notes + batch norm).
- `ml-basics` — **2 labs / 11 challenges** (sklearn train_test_split/fit/predict, classification metrics precision/recall/F1 + add MSE).
- `rag` — **3 labs / 17 challenges** (full pipeline embed+chroma+context-stuff, chunk_size/overlap/embedding_model/vector_dim, recall@k/groundedness/faithfulness + hallucination rate).
- `vector-databases` — **2 labs / 11 challenges** (HNSW + IVF_PQ index params, hybrid search with BM25 + alpha mixing + rerank).
- `fine-tuning` — **3 labs / 16 challenges** (JSONL dataset with SQL assistant, LoRA rank/alpha/target_modules/lr, eval split + BLEU).
- `agents` — **3 labs / 17 challenges** (tool registry with search/get_weather/send_email, agent loop with tool_calls dispatch, guardrails + cost cap).
- `llm-ops` — **3 labs / 14 challenges** (OpenTelemetry tracing with token/cost spans, eval harness with TEST_CASES, cost dashboard + LangSmith links).
- `multimodal-models` — **2 labs / 10 challenges** (GPT-4o vision call with text+image_url blocks, CLIP zero-shot + LLaVA projection layer + audio extension).
- `ai-safety-alignment` — **3 labs / 15 challenges** (RLHF SFT/RM/PPO + DPO alternative, prompt-injection corpus with [INJECTION] tags, policies.yml refuse/redact/warn).
- `ai-image-generation` — **3 labs / 15 challenges** (DALL-E API call with prompt/size/quality, diffusion notes forward/reverse/guidance + ControlNet, prompt recipes style/lighting/negative).
- `leverage-strategies` — **2 labs / 11 challenges** (where AI helps: scaffolds/review/debug/migration, draft→review→polish→ship workflow + secrets guardrail).
- Audit: 123 / 123 healthy. Build clean.

### Phase 11 — `scaling/` (5 generated + 1 inherited) ✅ DONE
- `caching` — **4 labs / 21 challenges** (Redis maxmemory + LRU + AOF, cache-aside `get_user` with setex + delete, 5 patterns md + stampede note, hit-rate.log with COLD CACHE detection).
- `kafka` — **4 labs / 20 challenges** (broker num.partitions/replication.factor/min.insync.replicas, producer acks=all + idempotence + lz4, consumer group_id + manual commit + auto_offset_reset, topic catalogue cleanup.policy=compact vs delete).
- `partitioning` — **3 labs / 14 challenges** (4 partitioning schemes + consistent-hashing note, Postgres `PARTITION BY RANGE` DDL, hot-key.log analysis).
- `rabbitmq` — **3 labs / 18 challenges** (topology.yml topic/fanout/durable/DLX/x-max-priority, publisher with delivery_mode=2, consumer with basic_qos + ack/nack).
- `sharding` — **3 labs / 15 challenges** (shard-map.yml with hash ranges, crc32 + mod router with scatter-gather, re-sharding strategies + saga note).
- `embedded-databases` lives under foundations/ — already done in Phase 1.
- Audit: 123 / 123 healthy. Build clean.

### Phase 12 — `security/` (1) + `system-design/` (9 topics) ✅ DONE
- `security-fundamentals` — **4 labs / 24 challenges** (auth.log brute-force detection, OWASP Top 10, IAM policy.yml + sed-tighten session, vuln-scan CRITICAL/HIGH CVE triage).
- `api-design-patterns` — **3 labs / 17 challenges** (OpenAPI 3 spec with /v1 + 200/409 + pagination + $ref, REST vs GraphQL vs gRPC, versioning strategies).
- `caching-advanced` — **3 labs / 15 challenges** (6-layer hierarchy browser→CDN→proxy→app→Redis→DB, TTL/event/tag/version invalidation + stampede, cache+DB consistency).
- `data-structures-advanced` — **2 labs / 12 challenges** (working Python BloomFilter with md5, structures cheat-sheet: HyperLogLog/skip list/LSM tree/B+ tree/trie + roaring bitmaps).
- `database-internals` — **4 labs / 20 challenges** (Heap/B+ tree/LSM/columnar storage engines, Postgres WAL config wal_level + archive_mode, MVCC xmin/xmax/VACUUM, GIN/BRIN/Partial/Covering indexes).
- `distributed-systems` — **4 labs / 20 challenges** (CAP CP vs AP examples, Paxos/Raft/PBFT consensus, 5 consistency models + monotonic reads, Saga/2PC/Outbox/Circuit breaker patterns).
- `event-driven-architecture` — **3 labs / 13 challenges** (events.json log with version, EDA patterns sourcing/CQRS/choreography, KafkaConsumer dispatch dict).
- `microservices-patterns` — **3 labs / 17 challenges** (Gateway/BFF/Service Mesh/Strangler/DB-per-service, gateway.yml routes/timeouts/retries + jwt, CircuitBreaker class with threshold + reset_after).
- `observability` — **4 labs / 22 challenges** (metrics+logs+traces pillars + USE/RED/Golden signals, prometheus.yml scrape configs, alert rules HighErrorRate + histogram_quantile, distributed tracing + exemplars).
- `system-design-fundamentals` — **4 labs / 19 challenges** (6-step interview framework, capacity.txt DAU→QPS math, 5 trade-offs SQL/Sync/Push/Monolith/Strong, interview checklist + sed-mark).
- Audit: 123 / 123 healthy. Build clean.

### Phase 13 — `finance/` (7) + `advanced/` (2) ✅ DONE
- `fin-personal-finance` — **3 labs / 16 challenges** (transactions.csv categories + count, 50/30/20 budget + pay-yourself-first, SMART goals).
- `fin-stock-market-basics` — **3 labs / 16 challenges** (prices.csv OHLCV + cut volume, bid/ask/spread/P/E/market cap concepts, major indices S&P/Nasdaq/Dow/FTSE/Nikkei).
- `fin-fundamental-analysis` — **3 labs / 15 challenges** (ratios.csv P/E + ROE + D/E + flag BAD_CO, DCF/comparables/precedent valuation, income statement line items).
- `fin-technical-analysis` — **3 labs / 14 challenges** (OHLCV with volume spikes, SMA/EMA/RSI/MACD/Bollinger indicators, head&shoulders/golden cross/death cross patterns).
- `fin-options-basics` — **3 labs / 19 challenges** (Call/Put/Strike/Premium/ITM/OTM/ATM, 5 Greeks Delta/Gamma/Theta/Vega/Rho, covered call/protective put/spreads/condor/straddle).
- `fin-mutual-funds` — **3 labs / 14 challenges** (funds.csv expense ratios + flag EXPENSIVE_FUND, SIP cost averaging + compounding, active vs passive + ETF).
- `fin-macroeconomics` — **3 labs / 15 challenges** (GDP/CPI/yield curve/PMI indicators, 4-phase business cycle, monetary vs fiscal policy tools).
- `git-advanced` — **4 labs / 20 challenges** (history.log HEAD + origin/main + wip, rebase -i squash + autosquash, bisect start/bad/good/reset, cherry-pick -x + worktree + reflog).
- `sql-advanced` — **3 labs / 19 challenges** (OVER/PARTITION BY/ROW_NUMBER/LAG/LEAD/running totals, WITH RECURSIVE + MATERIALIZED CTEs, EXPLAIN plan Seq Scan + Rows Removed + Execution Time).
- Audit: 123 / 123 healthy. Build clean.

🎉 **All 124 topics now ship domain-specific practice** (linux-essentials kept hand-written from the start; the remaining 123 generated via per-folder generators).

### Phase 14 — Audit + docs ✅ DONE
- `scripts/audit_practice.py` → 123 / 123 healthy (plan-level audit).
- `scripts/audit_all_topics.py` (NEW) → **124 / 124 topics** all have:
  - non-empty `practice` block with domain-specific lab titles (zero generic-template hits);
  - non-empty `project` rubric;
  - guide ≥ 2500 chars (no "thin" content).
- Sample sweep confirmed Lab 1 prompts mention domain APIs (e.g. `chat.completions.create`, `CidrBlock`, `WITH RECURSIVE`, etc.) instead of `pwd` / `cd`.
- Updated this roadmap; READMEs already reflect the auto-expansion model.
- Found & fixed: duplicate `embedded-databases.json` (`foundations/` + `scaling/`) — synced both to the foundations practice via `scripts/sync_embedded_dbs.py`.

### Phase 15 — Commit + deploy ✅ DONE
- `git push origin main` → 🟢 GitHub Pages deploy green (Phases 11/12/13 = `e1eda49`, navigation-fix + audit phase shipped next commit).
- All 13 content phases now live; the per-folder rewrite is **complete**.

### Phase 16 — Navigation polish (post-rewrite) ✅ DONE
User reported the header `←` and the in-page **Back to topic** buttons felt unresponsive on iPhone.  Hardened touch targets across every practice entry:
- `Layout.tsx` header back-arrow: `type="button"`, `onTouchEnd` fallback, `touch-manipulation`, `min-w-44 min-h-44 WebkitTapHighlightColor`, card background.
- `Layout.tsx` bottom nav: lowered to `z-10` and added `env(safe-area-inset-bottom)` padding so iOS home-indicator no longer eats clicks on adjacent buttons.
- `PracticeNav.tsx`: every Prev/Next/Next-unsolved/Back button now `type="button"` + `touch-manipulation` + 44px target.
- `routes/Practice.tsx`: added an **always-visible top "Back to {topic}" strip** above the practice card (the iOS sticky header can mis-route taps from the very top edge — this gives a guaranteed exit one tap below it), plus a second `Quiz` link in that strip; bottom Back/Quiz duo now also has `min-h-44 touch-manipulation`.
- `routes/Practice.tsx` Linux Terminal adapter Back/Prev/Next buttons: same treatment.

### Phase 18 — Full quality upgrade (questions + projects + guides) ✅ DONE
- Added `scripts/audit_quality.py` for four-dimension quality audit (thin guide, MCQ-only questions, thin project, few flashcards).
- Before: 53 of 124 topics had quality issues; after passes 1-3: **0/124 issues**.
- **`scripts/upgrade_topics.py` (pass 1):** Added 5 advanced question types (fillBlank, order, match, multi, codeOutput) to 29 MCQ-only topics; authored 6 full project briefs; expanded 6 thin guides.
- **`scripts/upgrade_topics_pass2.py` (pass 2):** Added advanced questions for networking/rpc; authored 14 rich project briefs (DSA, Java, TS); expanded 13 thin guides (finance, AI safety, multimodal, Angular).
- **`scripts/fix_thin_projects.py` (pass 3):** Added 5th checklist item to 13 remaining thin-project topics.
- All 124 topics now have: guide ≥ 5000 chars, at least 4 advanced question types, ≥ 5 project checklist items, ≥ 8 flashcards.
- Added `scripts/audit_untaught_topics.py` to detect guide coverage gaps.
- Ran two enrichment passes covering all 119 originally flagged topics:
  - `scripts/enrich_guides.py` — patched 118 topics with concept blurbs.
  - `scripts/enrich_guides_pass2.py` — patched remaining 16 topics + 1 manual fix.
- Final audit result: **topics_with_missing=0** (all 124 topics clean).
- Every concept tested in quiz/lab/project now has a corresponding explanation in its guide's "Deeper Concepts & Quick-Reference" section.
- Reasoning-based questions intentionally preserved: learners still need synthesis and application, just without needing external material.
- Updated `CONTENT_ALIGNMENT_AUDIT.md`, `docs_untaught_audit.txt`, and this roadmap.

---

## Done criteria
- Every topic JSON's `practice` block has prompts that reference the topic's subject matter, not generic Linux commands.
- Lab A of `python-oop` should NOT say "Print the current directory" — it should say something like "Find every class declaration in `solution.py`".
- The runtime grader is unchanged; the JSON shape is unchanged.
- All 124 topics audit healthy and the build is clean.

