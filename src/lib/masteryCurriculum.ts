// Track weights and gates: Engineering Syllabus, pp. 4, 26, 28.
// Competency subdivisions/credit targets are a provisional app rubric, not hiring criteria.
export const LEVELS = ['Never studied','Recognize terminology','Explain independently','Implement or apply independently','Solve unfamiliar variations and diagnose failures','Optimize, justify trade-offs and teach'] as const
export type Level = 0 | 1 | 2 | 3 | 4 | 5
export type TrackId = 'dsa' | 'design' | 'cs' | 'ai' | 'lld' | 'production' | 'ownership'
export interface Skill { id: string; title: string; credits: number; target: Level; task: string; problems?: readonly number[] }
export interface Track { id: TrackId; title: string; max: number; minimum: number; skills: readonly Skill[] }
export const TRACKS: readonly Track[] = [
  { id:'dsa', title:'Data structures & algorithms', max:24, minimum:15, skills:[
    {id:'arrays-hashing',title:'Complexity, arrays, strings & hashing',credits:4,target:4,task:'Solve unfamiliar array/hash/string tasks; explain invariant, complexity and edge cases.',problems:[217,1,242,283]},
    {id:'search-window',title:'Two pointers, sliding window, prefix sums & binary search',credits:4,target:4,task:'Implement and adapt variable windows, binary search boundaries and prefix queries.',problems:[125,704]},
    {id:'linear-structures',title:'Linked lists, stacks & queues',credits:3,target:4,task:'Implement pointer and stack problems, then solve unfamiliar variations.',problems:[20,206]},
    {id:'trees-heaps',title:'Trees, BSTs, heaps & tries',credits:4,target:4,task:'Solve tree traversals, LCA, top K and prefix queries independently.'},
    {id:'graphs',title:'Graphs, union-find & shortest paths',credits:4,target:4,task:'Implement BFS/DFS, topological sort, union-find and shortest paths with tests.'},
    {id:'dp-greedy',title:'Recursion, backtracking, greedy, intervals & DP',credits:4,target:4,task:'Derive recurrence or invariant and solve unseen greedy/DP/backtracking problems.'},
    {id:'advanced-dsa',title:'Sorting, bits, advanced structures & math',credits:1,target:3,task:'Implement sorting, XOR, Fenwick/segment tree or string matching and explain trade-offs.'},
  ]},
  { id:'design',title:'High-level system design',max:19,minimum:10,skills:[
    {id:'design-estimates',title:'Requirements, estimates & scaling',credits:4,target:3,task:'Produce a design with QPS, storage, latency and capacity estimates.'},
    {id:'design-storage',title:'Storage, caching, search & load balancing',credits:4,target:3,task:'Justify database, cache, partition and index choices using workload constraints.'},
    {id:'design-reliability',title:'Messaging, reliability & workflows',credits:4,target:3,task:'Design retries, idempotency, backpressure, outbox and recovery.'},
    {id:'design-distributed',title:'Consistency, replication, consensus & multi-region',credits:4,target:3,task:'Explain failure scenarios and defend consistency/availability trade-offs.'},
    {id:'design-transfer',title:'Unfamiliar system design & paper analysis',credits:3,target:4,task:'Complete an unseen design and defend bottlenecks and alternatives.'},
  ]},
  { id:'cs',title:'Computer science fundamentals',max:15,minimum:7,skills:[
    {id:'java-jvm',title:'Java, JVM, collections & GC',credits:4,target:3,task:'Implement Java collection tasks and interpret a JVM performance or memory issue.'},
    {id:'concurrency',title:'Concurrency & memory model',credits:3,target:3,task:'Implement and test a bounded queue or thread-safe cache; explain happens-before.'},
    {id:'os',title:'Operating systems & Linux diagnostics',credits:3,target:3,task:'Diagnose a process, memory or file-descriptor issue using system tools.'},
    {id:'network',title:'Networks, HTTP, TLS & browser sessions',credits:2,target:3,task:'Trace a request and reproduce or diagnose a network/session failure.'},
    {id:'database',title:'SQL, indexes, transactions & storage engines',credits:3,target:3,task:'Benchmark indexes and reproduce/fix a transaction anomaly in PostgreSQL.'},
  ]},
  { id:'ai',title:'AI & LLM engineering',max:14,minimum:5,skills:[
    {id:'python',title:'Python engineering & numerical computing',credits:2,target:3,task:'Build and test a typed Python API or numerical implementation.'},
    {id:'ml',title:'Mathematics, ML & evaluation',credits:2,target:3,task:'Implement a baseline and evaluate with appropriate metrics and leakage checks.'},
    {id:'transformers',title:'Deep learning & LLM internals',credits:3,target:3,task:'Implement causal attention and a tiny GPT-style model; explain training and generation.'},
    {id:'rag',title:'Retrieval, RAG & evaluation',credits:3,target:3,task:'Build hybrid retrieval with citations, regression data and measurable retrieval quality.'},
    {id:'agents',title:'Agents, security & AI-native engineering',credits:2,target:3,task:'Build an agent workflow with validated tools, recovery and injection tests.'},
    {id:'inference',title:'LLM inference infrastructure',credits:2,target:3,task:'Estimate KV-cache memory and benchmark latency, throughput and batching trade-offs.'},
  ]},
  { id:'lld',title:'Low-level design & machine coding',max:10,minimum:6,skills:[
    {id:'oop',title:'OOP, SOLID, patterns & domain modelling',credits:3,target:3,task:'Implement an extensible domain model and defend responsibilities and interfaces.'},
    {id:'api-testing',title:'API contracts, state & testing',credits:3,target:3,task:'Build a validated API with state invariants and automated edge-case tests.'},
    {id:'machine-coding',title:'Timed machine coding',credits:4,target:4,task:'Implement a runnable, tested unfamiliar component in 60–90 minutes and accommodate a change.'},
  ]},
  { id:'production',title:'Production engineering & DevOps',max:10,minimum:4,skills:[
    {id:'build-ci',title:'Git, builds, CI/CD & supply chain',credits:2,target:3,task:'Build a reproducible pipeline with tests, artifact security and rollback.'},
    {id:'cloud',title:'Docker, Kubernetes, AWS & IaC',credits:3,target:3,task:'Deploy a service with resource limits, probes, networking and documented infrastructure.'},
    {id:'observability',title:'Observability, SRE & performance',credits:3,target:3,task:'Run a failure experiment, define SLOs and interpret logs, metrics and traces.'},
    {id:'data-eng',title:'Data pipelines, CDC & schema evolution',credits:2,target:3,task:'Build a replayable pipeline and demonstrate schema change and failure recovery.'},
  ]},
  { id:'ownership',title:'Interviewing & engineering ownership',max:8,minimum:4,skills:[
    {id:'ownership-decisions',title:'Requirements, ADRs, estimation & migrations',credits:3,target:3,task:'Present a genuine decision record with alternatives, risks, scope and impact.'},
    {id:'ownership-stories',title:'Behavioural stories & incident ownership',credits:2,target:3,task:'Prepare genuine examples of failure, conflict, ownership and measurable impact.'},
    {id:'interviews',title:'Mock interviews & portfolio defense',credits:3,target:4,task:'Defend projects and solve unfamiliar interview prompts under timed conditions.'},
  ]},
]
export const GATES = [
  {id:'dsa100',title:'100+ unique DSA problems across major patterns', requirement:'List distinct problem IDs and patterns; at least 100.'},
  {id:'unseen7',title:'7 of 10 unseen medium problems independently',requirement:'Document all ten timed attempts, at least seven correct in 35–40 minutes each.'},
  {id:'machine6',title:'6 timed machine coding exercises',requirement:'Record six runnable implementations, durations and tests.'},
  {id:'design8',title:'8–10 system design case studies',requirement:'Record at least eight designs including unfamiliar prompts.'},
  {id:'csExplain',title:'Explain CS fundamentals without notes',requirement:'Record explanations of transactions, concurrency, networking and reliability.'},
  {id:'project',title:'One substantial tested project with measurable results',requirement:'Link or describe repository, tests and benchmark results.'},
  {id:'mocks3',title:'3 mock interviews',requirement:'Record three sessions with feedback and gaps.'},
  {id:'resume',title:'Résumé, project explanations & behavioural stories',requirement:'Record completed materials and review date.'},
  {id:'revision',title:'Active recall revision of previous questions',requirement:'Record dated recall attempts and corrections.'},
] as const
