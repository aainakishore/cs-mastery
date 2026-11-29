// Source: 50–100 LPA Engineering Syllabus (27 Nov 2026), pp. 6–25.
// Candidate links are a crosswalk, not a claim that every subtopic is taught.
import type { TrackId } from './masteryCurriculum'
export interface Requirement {
  id:string; track:TrackId; skill:string; title:string; scope:string; pages:string
  topics:readonly string[]; problems?:readonly number[]; priority:'core'|'later'
  gap?:string; task?:string
}
const d=(id:string,skill:string,title:string,scope:string,topics:string[],problems:number[],priority:'core'|'later'='core',gap?:string):Requirement=>({id,track:'dsa',skill,title,scope,topics,problems,priority,pages:'6–7',gap})
const r=(id:string,track:TrackId,skill:string,title:string,scope:string,pages:string,topics:string[],task:string,gap?:string,priority:'core'|'later'='core'):Requirement=>({id,track,skill,title,scope,pages,topics,task,gap,priority})
export const REQUIREMENTS:readonly Requirement[]=[
 d('complexity','arrays-hashing','Complexity analysis','Big O, Big Θ, amortized analysis, recurrence relations',['time-space-complexity'],[217,1]),
 d('arrays','arrays-hashing','Arrays','In-place operations, indexing, matrices, partitioning',['dsa-java-arrays'],[238,53,48]),
 d('strings','arrays-hashing','Strings','Frequency counting, parsing, palindrome checks',['dsa-java-strings'],[242,49,125]),
 d('hashing','arrays-hashing','Hashing','Hash maps, sets, collisions, counting',['dsa-java-hashing'],[128,1]),
 d('two-pointers','search-window','Two pointers','Opposite directions, fast/slow pointers',['dsa-java-two-pointers'],[15,11,283]),
 d('sliding-window','search-window','Sliding window','Fixed, variable, frequency windows',['dsa-java-sliding-window'],[3,567,76]),
 d('prefix-sums','search-window','Prefix sums','Range queries, cumulative state, difference arrays',['dsa-java-arrays'],[560,303],'core','Prefix sums appear in Arrays; difference arrays need depth review.'),
 d('sorting','advanced-dsa','Sorting','Merge, quick, heap, counting sort, stability',['dsa-java-sorting'],[912,75]),
 d('binary-search','search-window','Binary search','Bounds, rotated arrays, search on answer',['dsa-java-searching'],[704,33,875]),
 d('linked-lists','linear-structures','Linked lists','Reversal, cycles, merging, pointers',['dsa-java-linked-lists'],[206,141,21]),
 d('stacks','linear-structures','Stacks','Expression evaluation, monotonic stacks',['dsa-java-stacks','data-structures-advanced'],[20,155,739,84]),
 d('queues','linear-structures','Queues','Deques, monotonic queues, BFS',['dsa-java-queues'],[232,239]),
 d('recursion','dp-greedy','Recursion','Base cases, recursion trees, stack frames',['dsa-java-recursion','recursion-mental-model'],[50,509]),
 d('backtracking','dp-greedy','Backtracking','Subsets, permutations, combinations, pruning',['dsa-java-recursion'],[78,39,46,79],'core','No dedicated backtracking lesson in inventory.'),
 d('binary-trees','trees-heaps','Binary trees','DFS/BFS, traversal, depth, diameter, LCA',['dsa-java-binary-trees'],[102,104,543,236]),
 d('bst','trees-heaps','BSTs','Ordered search, validation, deletion',['dsa-java-trees','dsa-java-binary-trees'],[98,230]),
 d('heaps','trees-heaps','Heaps','Priority queues, top K, streaming median',['dsa-java-heaps'],[215,347,295]),
 d('tries','trees-heaps','Tries','Prefix search, autocomplete, word search',['dsa-java-tries'],[208,211,212]),
 d('graphs','graphs','Graphs','BFS, DFS, components, cycle detection',['dsa-java-graphs-basics'],[200,133,994]),
 d('topological','graphs','Topological sorting','DAGs, dependency resolution',['dsa-java-graphs-advanced'],[207,210]),
 d('union-find','graphs','Union-find','Path compression, union by rank',['data-structures-advanced','dsa-java-graphs-advanced'],[684,721]),
 d('shortest-paths','graphs','Shortest paths','Dijkstra, Bellman-Ford, Floyd-Warshall',['dsa-java-graphs-advanced'],[743,787],'core','Floyd-Warshall depth needs review.'),
 d('mst','graphs','Minimum spanning trees','Prim, Kruskal',['dsa-java-graphs-advanced'],[1584]),
 d('greedy','dp-greedy','Greedy','Local choices, exchange arguments',[],[55,134,763],'core','No dedicated greedy lesson in inventory.'),
 d('intervals','dp-greedy','Intervals','Merging, scheduling, overlap',[],[56,57,435],'core','No dedicated intervals lesson in inventory.'),
 d('dp1','dp-greedy','1D DP','State, recurrence, memoization, tabulation',['dsa-java-dp-intro','dsa-java-dp-sequences'],[70,198,322,300]),
 d('dp2','dp-greedy','2D DP','Grid paths, knapsack, subsequences',['dsa-java-dp-intro','dsa-java-dp-sequences'],[62,1143,72,416]),
 d('dp-advanced','dp-greedy','Advanced DP','Interval DP, tree DP, state compression',['dsa-java-dp-sequences'],[312,337],'later','Advanced DP depth not established.'),
 d('bits','advanced-dsa','Bit manipulation','XOR, masks, shifts, counting',[],[136,191,338],'later','No dedicated bit manipulation lesson.'),
 d('advanced-structures','advanced-dsa','Advanced structures','Segment and Fenwick trees',['data-structures-advanced','dsa-java-trees'],[307],'later','Both structures have candidate lessons; implementation depth needs review.'),
 d('math-algorithms','advanced-dsa','Mathematical algorithms','GCD, sieve, modular arithmetic, combinatorics',[],[204,1979],'later','No dedicated mathematics algorithms lesson.'),
 d('string-algorithms','advanced-dsa','String algorithms','KMP, rolling hash, Rabin-Karp',['dsa-java-strings'],[28,187],'later','Advanced string coverage needs review.'),
 r('java-language','cs','java-jvm','Java language & object model','References, value passing, immutability, generics, exceptions, records, interfaces, inheritance, composition, polymorphism','9',['pointers-references','memory-stack-heap'],'Write a Java program comparing mutation through a shared reference with reassignment; add immutable records and generic collection tests.','No dedicated Java language course.'),
 r('java-collections','cs','java-jvm','Java collections','ArrayList, HashMap, TreeMap, ConcurrentHashMap, PriorityQueue','9',['dsa-java-arrays','dsa-java-hashing','dsa-java-heaps','java-concurrency-advanced'],'Compare iteration/order/membership and benchmark operations on 100k keys.','Unified collections depth needs review.'),
 r('jvm','cs','java-jvm','JVM & garbage collection','Bytecode, loading, JIT, stack, heap, metaspace, G1, ZGC, allocation pressure, JMH, profiling, heap/thread dumps','9',['memory-stack-heap'],'Compile with javac; inspect javap; reproduce allocation pressure and collect a thread dump, explain GC logs.','Memory guide covers GC; full JVM internals and profiling need dedicated depth.'),
 r('java-concurrency','cs','concurrency','Concurrency & memory model','Threads, executors, futures, CompletableFuture, virtual threads, visibility, atomicity, volatile, happens-before, locks, semaphores, CAS','9',['java-multithreading','java-concurrency-advanced'],'Implement bounded producer-consumer queue, thread-safe cache, pool and scheduler. Stress test termination and races.'),
 r('os-core','cs','os','Operating system internals','Processes, threads, context switches, CPU scheduling, virtual memory, paging, TLB, faults, CPU caches, file systems, syscalls, descriptors, interrupts, async I/O, deadlocks, starvation, races, namespaces, cgroups','9',['linux-essentials','memory-stack-heap','docker'],'Run a CPU-bound and I/O-bound process, inspect scheduling and page faults; limit resources and reproduce a deadlock.','Linux CLI guide is not a dedicated OS internals course.'),
 r('os-tools','cs','os','Linux diagnostic tools','ps, top, lsof, strace, vmstat, iostat, ss, signals, exit codes','9',['linux-essentials'],'Trace a failing local service with tools and capture a diagnosis.'),
 r('net-transport','cs','network','Networking foundations & transport','OSI, TCP/IP, IP, subnetting, routing, handshake, UDP, retransmission, flow/congestion control','10',['firewalls','aws-vpc-networking'],'Capture a local TCP handshake and explain retransmission and flow control.','No dedicated networking foundations/transport lesson.'),
 r('net-web','cs','network','Web protocols & TLS','HTTP/1.1, HTTP/2, HTTP/3, headers, status codes, TLS, certificates, HTTPS, mTLS, REST, gRPC, WebSocket, SSE, polling','10',['rpc','websockets','long-polling','api-design-patterns','security-fundamentals'],'Trace HTTPS with curl -v and compare streaming transports.','HTTP versions, TLS and SSE depth needs review.'),
 r('net-browser','cs','network','Infrastructure & browser fundamentals','DNS, NAT, proxy, reverse proxy, gateway, CDN, cookies, sessions, CORS, CSRF, browser caching','10',['proxies','load-balancing','aws-vpc-networking','security-fundamentals'],'Reproduce cookie path collision locally; document safe scoping, DNS and proxy hops.','No dedicated browser/session lesson.'),
 r('db-sql','cs','database','SQL & data modelling','Joins, CTEs, window functions, subqueries, aggregations, keys, constraints, normalization, denormalization','11',['relational-databases','relational-databases-sql','sql-advanced'],'Write a relational schema with constraints and window queries.'),
 r('db-internals','cs','database','Database internals & transactions','B+ trees, composite/covering indexes, execution plans, cost, joins, ACID, isolation, MVCC, pages, WAL, buffer pools, LSM, compaction, locks, deadlocks','11',['database-internals','relational-databases','embedded-databases'],'Create a large PostgreSQL dataset; compare EXPLAIN ANALYZE before and after indexing; reproduce and fix an isolation anomaly.','Existing relational database project is design-only; actual benchmark required.'),
 r('db-scaling','cs','database','Database scaling & analytics','Replication, partitioning, replicas, document/key-value/wide-column/graph DB, OLTP/OLAP, columnar storage, materialized views','11',['partitioning','sharding','database-internals','system-design-fundamentals'],'Compare a transactional row-store query and analytical aggregation; explain replica lag.','Dedicated analytical database lab needed.'),
 r('lld-oop','lld','oop','Design fundamentals','SOLID, OOP, Strategy, Factory, Observer, Adapter, Builder, Decorator, State, Command, Proxy, entities, value objects, aggregates, domain events, layered/hexagonal/clean architecture','12',['api-design-patterns','microservices-patterns','python-oop'],'Refactor a Java notification service to Strategy and Adapter; add a channel without editing existing strategies.','No dedicated Java OOP/LLD patterns lesson.'),
 r('lld-testing','lld','api-testing','API design, correctness & testing','Contracts, validation, pagination, versioning, errors, cohesion, coupling, DI, refactoring, state machines, invariants, thread safety, unit/integration/contract/property/concurrency tests','12',['api-design-patterns','java-concurrency-advanced','cicd-pipelines'],'Build a reservation API with state transitions, invalid-input tests and concurrent reservation test.','No dedicated testing/state-machine lesson.'),
 r('lld-machine','lld','machine-coding','Timed machine coding','Runnable code, tests, edge cases, extensibility and 60–90 minute timebox','12–13',[],'Complete the twelve assignments below.','No dedicated timed machine-coding bank in lesson inventory.'),
 r('design-foundations','design','design-estimates','Architecture foundations','Functional/non-functional requirements, QPS, bandwidth, storage, concurrency, Little’s Law, latency, throughput, p50/p95/p99, scaling, statelessness','13',['system-design-fundamentals','qps-capacity'],'Estimate throughput, storage and p99 budget for a URL shortener.'),
 r('design-storage','design','design-storage','Storage, balancing, caching & search','Round robin, least connections, consistent hashing, cache-aside/write-through/invalidation/stampede/TTL, object/block storage, search indexes and ranking','13–14',['load-balancing','caching','caching-advanced','sharding','partitioning','database-internals'],'Design a cache failure and stale data experiment.','Search indexing/ranking depth needs review.'),
 r('design-reliability','design','design-reliability','Messaging & reliability','Kafka/SQS/RabbitMQ, consumer groups, partitions, retries, jitter, timeout budgets, circuit breakers, backpressure, load shedding, rate limiting, sync/async, microservices, service discovery, gateways, mesh, saga, orchestration, outbox','14',['kafka','rabbitmq','aws-sqs','rate-limiting','microservices-patterns','event-driven-architecture'],'Simulate duplicate delivery, poison message and bounded retry; document recovery.'),
 r('design-distributed','design','design-distributed','Distributed systems','CAP/PACELC, linearizability/eventual consistency, replication, sharding, Raft, 2PC, distributed locks, message delivery, logical clocks, multi-region','14',['distributed-systems','sharding','partitioning'],'Design leader failure before acknowledgement, explain fencing tokens and consistency choices.'),
 r('design-transfer','design','design-transfer','Case studies & papers','8–10 representative designs before applying, 20–25 overall; extract problem, assumptions, mechanism, trade-offs, failure and relevance from papers','15',[],'Use the case-study and paper banks below.','No dedicated timed unseen design or paper-reading tracker.'),
 r('prod-build','production','build-ci','Git, build systems & CI/CD','Rebase, merge, bisect, reflog, branching, Gradle, reproducible builds, artifact provenance, rollback, deployment strategies, OWASP, secrets, supply chain','16',['git-fundamentals','git-advanced','cicd-pipelines','security-fundamentals'],'Use git bisect to identify a regression and create a Gradle build pipeline with rollback.','No dedicated Gradle lesson.'),
 r('prod-cloud','production','cloud','Containers, Kubernetes, AWS & IaC','Docker layers, multi-stage, limits, security; pods, deployments, services, ingress, scaling, probes; VPC, IAM, EC2, ECS, S3, SQS, Lambda, RDS; CDK or Terraform','16',['docker','kubernetes','aws-practitioner','aws-mastery','aws-vpc-networking','aws-ecs-fargate','aws-sqs','aws-lambda-deep-dive','aws-rds-advanced'],'Deploy a test service with least privilege, resource limits, probes and reproducible IaC.'),
 r('prod-sre','production','observability','Observability, SRE, performance & security','Structured logs, metrics, tracing, OpenTelemetry, SLI/SLO/SLA, error budgets, incident response, authentication/authorization, load tests, profiling, capacity','16–17',['observability','error-logging','security-fundamentals','qps-capacity'],'Run a load test and inject a fault; measure p95, error rate, and recovery; write incident notes.'),
 r('prod-data','production','data-eng','Data engineering','Batch, streaming, CDC, schema evolution, replay, watermarks, backfills','14,16',['kafka','event-driven-architecture','python-fundamentals'],'Replay a small change stream after failure; evolve schema and backfill without double-counting.','No dedicated CDC/data pipeline curriculum.'),
 r('ai-python','ai','python','Python engineering','References, mutability, closures, decorators, generators, collections, typing, protocols, dataclasses, Pydantic, asyncio, threads, multiprocessing, GIL, NumPy, FastAPI, streaming, packaging, pytest, profiling','18',['python-fundamentals','python-functional','python-oop','python-type-hints','python-error-handling'],'Build a typed streaming API and test it; measure memory and compare concurrent approaches.','NumPy/FastAPI/asyncio and tooling depth needs review.'),
 r('ai-math','ai','ml','Math & ML foundations','Vectors/matrices, dot products, projections, eigenvectors, SVD, gradients, chain rule, probability, Bayes, expectation, distributions, variance, confidence intervals, hypothesis tests, gradient descent, Adam, loss, regularization, ML, precision/recall/F1/ROC-AUC, leakage','18',['ml-basics','neural-nets'],'Implement cosine similarity and gradient descent, compare classifier baseline and metrics.','No dedicated linear algebra/probability/statistics lessons.'),
 r('ai-transformer','ai','transformers','Deep learning & LLM internals','Neural nets, backprop, graphs, tokenization, embeddings, attention/QKV, masks, positions/RoPE, normalization, residuals, pretraining, instruction tuning, RLHF, DPO, LoRA, quantization, MoE','19',['neural-nets','transformers','llms','fine-tuning','rlhf-and-dpo','moe-architectures'],'Implement tiny GPT in PyTorch without a ready-made Transformer; train and generate tokens.'),
 r('ai-rag','ai','rag','Retrieval & RAG','Ingestion/OCR, chunking, BM25, dense/hybrid retrieval, HNSW, filters, reranking, query rewriting, context packing, citations, retrieval metrics, groundedness, regression evaluation','20',['rag','vector-databases','rag-failure-modes','llm-ops'],'Build a small hybrid RAG system with citations and a golden evaluation dataset.','Existing RAG project is design-only; executable evidence needed.'),
 r('ai-agents','ai','agents','Agents & AI-native workflow','State/action/observation, tools/schemas/validation, MCP, orchestration, memory, checkpointing/retries/recovery, security, least privilege, approvals, evaluation, coding agents, spec/context engineering, generated code review and tests','20–21',['agents','prompt-injection-defense','llm-ops','prompt-engineering-advanced'],'Build a deterministic tool workflow with schema validation, checkpointing and adversarial input tests.'),
 r('ai-inference','ai','inference','LLM inference engineering','GPU architecture, VRAM/bandwidth, prefill/decode, KV cache allocation/reuse/eviction, static/dynamic/continuous batching, PagedAttention, FlashAttention, speculative decoding, quantization, parallelism, vLLM, routing, TTFT/TPOT, throughput, cost, capacity, autoscaling, overload','21',['inference-optimization','llm-ops'],'Calculate KV cache bytes; benchmark two batch sizes and report TTFT, throughput and peak memory.','Inspected inference guide is short and project design-only.','later'),
 r('ownership','ownership','ownership-decisions','Engineering ownership','Requirements, technical proposals, ADRs, estimates, prioritization, migrations, incidents, reviews, stakeholders, impact, debt','23',[],'Write an anonymized ADR and incident report based on genuine work; do not include proprietary details.','Dedicated ownership practice needed.'),
 r('stories','ownership','ownership-stories','Behavioural preparation','12 genuine stories: bugs, incidents, disagreements, architecture, security, deadlines, ownership','23',[],'Draft one STAR story with actual evidence and a follow-up question.','Dedicated behavioural practice needed.'),
 r('interviews','ownership','interviews','Interview preparation','Online assessment, live coding, LLD, machine coding, HLD, hiring manager, behavioural, AI rounds; company emphasis from syllabus','23–24',[],'Run a timed mock, record evidence and feedback.','Dedicated interview simulator planned.'),
]
export const MACHINE_CODING=['LRU and LFU cache','Sliding-window rate limiter','Time-based key-value store with TTL','Parking lot management system','Splitwise expense settlement','Elevator controller','Tic-tac-toe or chess engine','Inventory reservation system','In-memory message broker','Concurrent task scheduler','Logging framework','Extensible notification service']
export const DESIGN_CASES=['URL shortener','Rate limiter','Pastebin','Notification system','File upload service','Chat application','News feed','Autocomplete','Ticket booking','Payment system','Ride matching','File synchronization','Distributed job scheduler','Web crawler','Video streaming','Distributed key-value store','Kafka-like broker','Metrics monitoring platform','Search engine','Collaborative document editor','RAG platform','LLM gateway','Model serving platform','AI agent execution platform','Semantic search engine']
export const PAPERS=['Google File System','MapReduce','Dynamo','Bigtable','Raft','Spanner','Kafka','Dapper','Attention Is All You Need','PagedAttention']
export const PORTFOLIO=[
 {title:'Production-grade transaction platform',stack:'Java, Spring Boot, PostgreSQL, Redis, Kafka, Docker',task:'Ledger, idempotent transaction APIs, reconciliation, audit logs, event processing and failure recovery.'},
 {title:'Fault-tolerant key-value store',stack:'Java or Go, RPC, persistence, replication, Raft',task:'Test leader failure, conflicting writes, network partitions and restart recovery.'},
 {title:'Multi-tenant AI knowledge platform',stack:'Python, FastAPI, PostgreSQL/pgvector, hybrid retrieval, model gateway',task:'Tenant isolation, citations, caching, injection tests, tracing, streaming, golden datasets and cost monitoring.'}
]
export const PORTFOLIO_EVIDENCE=['README','Architecture diagram','Documented API','Reproducible setup','Automated tests','Benchmark results','Known limitations','Failure-recovery experiment']
export const PHASES=[
 {time:'Weeks 1–4',title:'Rebuild programming',tracks:['dsa','cs'] as TrackId[],goal:'Java refresh, complexity, arrays, hashing, strings, basic Linux, Python diagnostics'},
 {time:'Weeks 5–8',title:'Core problem solving',tracks:['dsa','cs'] as TrackId[],goal:'Binary search, trees, stacks, queues, heaps, recursion, SQL, transactions, networking'},
 {time:'Weeks 9–12',title:'Software and architecture design',tracks:['dsa','lld','design'] as TrackId[],goal:'Graphs, greedy, basic DP, LLD, machine coding, caches, queues, APIs'},
 {time:'Weeks 13–16',title:'Production engineering',tracks:['design','production','ai'] as TrackId[],goal:'Distributed systems, concurrency, project 1, reliability, observability, RAG evaluation'},
 {time:'Weeks 17–24',title:'Application checkpoint',tracks:['dsa','design','ownership'] as TrackId[],goal:'Mixed DSA, revision, timed coding, mocks, résumé and applications'},
 {time:'Months 7–9',title:'Deepen specialization',tracks:['dsa','design','ai','production'] as TrackId[],goal:'Advanced DSA, distributed labs, data engineering, model internals, serving'},
 {time:'Months 10–12',title:'Advanced engineering',tracks:['ai','production','ownership'] as TrackId[],goal:'AI platform, infrastructure depth, performance, company-specific interviews'},
]
export const RESOURCES=[
 {name:'NeetCode roadmap',url:'https://neetcode.io/roadmap',track:'dsa'},
 {name:'VisuAlgo',url:'https://visualgo.net/en',track:'dsa'},
 {name:'MIT 6.006',url:'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',track:'dsa'},
 {name:'OSTEP',url:'https://pages.cs.wisc.edu/~remzi/OSTEP/',track:'cs'},
 {name:'Java learning',url:'https://dev.java/learn/',track:'cs'},
 {name:'CMU 15-445',url:'https://15445.courses.cs.cmu.edu/fall2026/',track:'cs'},
 {name:'Beej networking',url:'https://beej.us/guide/bgnet/',track:'cs'},
 {name:'Refactoring Guru',url:'https://refactoring.guru/design-patterns',track:'lld'},
 {name:'MIT 6.5840',url:'https://pdos.csail.mit.edu/6.5840/',track:'design'},
 {name:'System Design Primer',url:'https://github.com/donnemartin/system-design-primer',track:'design'},
 {name:'AWS Builders’ Library',url:'https://aws.amazon.com/builders-library/',track:'production'},
 {name:'Karpathy Zero to Hero',url:'https://karpathy.ai/zero-to-hero.html',track:'ai'},
 {name:'Stanford CS336',url:'https://cs336.stanford.edu/',track:'ai'},
 {name:'vLLM documentation',url:'https://docs.vllm.ai/',track:'ai'},
 {name:'OWASP GenAI',url:'https://genai.owasp.org/',track:'ai'},
] as const

export const WEEKLY_SCHEDULE=[
 ['Monday','45 min DSA + 45 min Java/CS'],
 ['Tuesday','45 min DSA + 45 min system design'],
 ['Wednesday','45 min DSA + 45 min databases/networking'],
 ['Thursday','45 min DSA + 45 min AI engineering'],
 ['Friday','45 min DSA + 45 min revision'],
 ['Saturday','1 hour DSA + 2 hours project + 1 hour design'],
 ['Sunday','1 hour revision + 2 hours project or mock interviews'],
] as const
// Targeted diagnostic tasks for unmapped DSA families; not auto-graded.
export const GAP_DRILLS:Record<string,string>={
 greedy:'Solve LC 55. Trace the farthest reachable index at each step and explain why a locally chosen invariant is sufficient. Test [3,2,1,0,4] and a single-element array.',
 intervals:'Solve LC 56. Draw sorted intervals [1,3], [2,6], [8,10], [10,12]. Decide the merge boundary, then test nesting and touching endpoints.',
 bits:'Solve LC 136. Trace four-bit representations for pairs and one unpaired value. Explain XOR cancellation and test zero and negative values.',
 'math-algorithms':'Implement Euclid GCD and a prime sieve. Compare time bounds; test zero, equal inputs and a small prime limit.',
 backtracking:'Solve LC 78. Draw the include/exclude decision tree for [1,2,3]; explain how you restore state after exploring a branch.',
 'prefix-sums':'For [2,-1,4,3], construct a prefix array and answer range queries. Then implement a difference array for two range updates and check against direct updates.',
}
