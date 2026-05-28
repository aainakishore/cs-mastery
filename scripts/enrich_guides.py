"""
enrich_guides.py  —  2026-05-28
For every topic flagged by audit_untaught_topics.py this script:
  1. Reads the existing guide.
  2. For each missing concept-tag, decides whether it is "pure reasoning"
     (no patch needed) or a real prerequisites gap.
  3. Appends a concise "## Deeper Concepts & Quick-Reference" section to any
     guide that has genuine prerequisite gaps not already covered in the text.
     This section uses tight bullet-point prose so it stays digestible while
     ensuring the learner is never forced to reach outside the guide.
"""

import json
import re
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')

# ---------------------------------------------------------------------------
# Per-topic gap registry
# Key = relative path from ROOT, value = dict of concept → one-liner blurb
# (pure-reasoning items and tags that are already implicitly covered are left
# out; only genuine knowledge prerequisites that were MISSING get an entry)
# ---------------------------------------------------------------------------
PATCHES: dict[str, dict[str, str]] = {

    # ── ADVANCED ────────────────────────────────────────────────────────────
    "advanced/git-advanced.json": {
        "automation": "Git hooks (pre-commit, post-receive) and CI triggers let you automate checks on every push without manual steps.",
        "internals": "Git stores objects (blobs, trees, commits, tags) as SHA-1-addressed files under `.git/objects/`; pack-files compress them for network transfer.",
        "recovery":  "Dangling commits survive in the reflog for 30 days; `git reflog` + `git reset --hard <sha>` recovers almost any accidental deletion.",
        "safety":    "Force-push (`--force-with-lease`) guards against overwriting commits others may have fetched; never force-push to shared branches.",
    },
    "advanced/sql-advanced.json": {
        "ranking": "Window functions like `RANK()`, `DENSE_RANK()`, and `ROW_NUMBER()` assign ordinal positions within a partition without collapsing rows.",
    },

    # ── AI ──────────────────────────────────────────────────────────────────
    "ai/agents.json": {
        "evaluation":   "Agent evals measure tool-call accuracy, task completion rate, and hallucination rate across a fixed benchmark suite.",
        "hallucination":"A hallucination is a confident but factually wrong output; guardrails include retrieval grounding, self-critique loops, and output-format constraints.",
        "langgraph":    "LangGraph is a library for building stateful, multi-step agent graphs where each node is a function and edges encode decision routing.",
        "safety":       "Agent safety layers include input sanitisation, tool-call allowlists, cost caps, and human-in-the-loop approval gates.",
    },
    "ai/ai-image-generation.json": {
        "auto1111":  "AUTOMATIC1111 (A1111) is a popular open-source Stable Diffusion web UI with extensions for ControlNet, LoRA loading, and batch generation.",
        "dpmpp":     "DPM++ samplers (2M, 2S, SDE) are fast, high-quality samplers designed for diffusion models; 20–30 steps typically suffice.",
        "dreambooth":"DreamBooth fine-tunes an image model on 3-20 reference images to personalise generation for a specific face, object, or style.",
        "efficiency":"Distilled models (SDXL Turbo, LCM) reduce inference to 1-4 steps by training with consistency/adversarial objectives.",
        "hardware":  "Image generation is GPU-bound; a 6 GB VRAM card can run SD 1.5; SDXL needs 8 GB+; use half-precision (fp16) to save memory.",
        "hiresfix":  "Hires-fix generates at a low resolution first, upscales with a denoising pass, preventing repeated patterns on large canvases.",
        "img2img":   "img2img conditions the diffusion reverse process on a starting image; denoising strength 0-1 controls how much the output changes.",
        "inpainting":"Inpainting masks a region and diffuses only that area, letting you replace or repair parts of an existing image.",
        "stacking":  "LoRA stacking loads multiple adapter weights simultaneously, blending styles (e.g., anime + lighting LoRA).",
        "tools":     "Key open-source tools: AUTOMATIC1111, ComfyUI (node graph), InvokeAI; cloud APIs: DALL-E, Stability AI, Midjourney.",
        "upscaling": "AI upscalers (ESRGAN, Real-ESRGAN, 4x-UltraSharp) increase resolution while synthesising plausible detail rather than blurring.",
    },
    "ai/ai-safety-alignment.json": {
        "cai":         "Constitutional AI (CAI) trains the model to critique its own outputs against a written constitution before revising its answer.",
        "capability":  "Capability evaluation benchmarks (MMLU, HumanEval, ARC) measure what a model can do; alignment evaluation measures whether it will do the right thing.",
        "fundamentals":"Alignment is the problem of ensuring an AI system pursues goals its designers intended, at every capability level.",
        "hitl":        "Human-in-the-loop (HITL) keeps a human approval step before high-stakes actions, preventing autonomous harm.",
    },
    "ai/leverage-strategies.json": {
        "fundamentals":"AI leverage means making human effort multiply: AI handles scaffolding, boilerplate, and review while the human focuses on design and judgment.",
        "monitoring":  "Production AI leverage requires monitoring drift (prompt→result quality over time) and fallback strategies when the model degrades.",
    },
    "ai/llm-ops.json": {
        "allocation":  "Token budgeting allocates the context window: system prompt, conversation history, retrieved context, and completion headroom must all fit.",
        "cicd":        "LLM CI/CD pipelines gate deployments on regression evals: a new model version only goes live if benchmark scores stay above a threshold.",
        "compliance":  "LLMOps compliance tracks data residency, PII redaction in logs, and model-card documentation for audit trails.",
        "evals":       "Evals (evaluations) are automated test suites that score model outputs on correctness, safety, style, and latency for a frozen task set.",
        "ragas":       "RAGAS is an open-source framework for evaluating RAG pipelines on faithfulness, answer relevancy, context recall, and context precision.",
        "rlhf":        "Reinforcement Learning from Human Feedback (RLHF) fine-tunes a model using a reward model trained on human preference labels.",
        "statistics":  "Key LLMOps stats: p50/p95/p99 latency, token throughput, cost-per-query, hallucination rate, and task-completion rate.",
    },
    "ai/llms.json": {
        "evaluation":  "LLM evaluation tracks perplexity (internal), benchmark accuracy (external), and human preference win-rate.",
        "limitations": "LLMs have a fixed context window, no real-time knowledge unless RAG is used, and are susceptible to prompt injection and hallucination.",
        "peft":        "Parameter-Efficient Fine-Tuning (PEFT) methods like LoRA and prefix-tuning adapt a model by training only a small fraction of parameters.",
        "prompting":   "Prompt quality directly affects output: clear role, format, and example shots reduce ambiguity and improve consistency.",
    },
    "ai/ml-basics.json": {
        "workflow": "The ML workflow: define problem → collect data → EDA → feature engineering → model selection → train → evaluate → iterate → deploy → monitor.",
    },
    "ai/multimodal-models.json": {
        "compliance":  "Multimodal systems face extra compliance requirements: images may contain PII (faces), so ingestion pipelines need blur/redaction steps.",
        "fundamentals":"Multimodal models process more than one input modality (text + image, audio, video) by encoding each into a shared embedding space.",
        "hallucination":"Vision-language models can confidently describe objects not in the image; grounding scores and object-detection overlap can catch this.",
    },
    "ai/neural-nets.json": {
        "embeddings":  "Embedding layers map discrete tokens to dense vectors; the learned weights encode semantic similarity so similar tokens cluster in space.",
        "optimizers":  "SGD, AdaGrad, RMSProp, and Adam adapt the effective learning rate; Adam is the default because it handles sparse gradients and noisy updates well.",
        "theory":      "Universal approximation theorem: a single hidden layer with enough neurons can approximate any continuous function—but depth is more efficient in practice.",
    },
    "ai/prompt-engineering-advanced.json": {
        "hyde":               "HyDE (Hypothetical Document Embeddings) generates a hypothetical answer, embeds it, and uses that vector to retrieve real documents—improving recall.",
        "memory-management":  "Long-running agents use a memory hierarchy: in-context (short), summary buffer (compressed), vector store (semantic), and structured store (relational).",
        "multimodal":         "Advanced prompts can interleave image tokens with text instructions; vision-language models process them jointly in one forward pass.",
        "reliability":        "Reliability patterns: retry with exponential backoff, output validation against a JSON schema, self-consistency voting across N samples.",
        "retrieval":          "Retrieval-augmented prompting fetches relevant chunks before constructing the final prompt, keeping context fresh and factually grounded.",
        "security":           "Prompt injection attacks embed adversarial instructions in user data to override the system prompt; mitigate with input sanitisation and output parsing.",
        "techniques":         "Advanced techniques include chain-of-thought, tree-of-thought, ReAct, self-consistency, least-to-most decomposition, and structured output forcing.",
        "trade-offs":         "Longer, richer prompts give better results but cost more tokens and increase latency; balance instruction detail against acceptable cost/speed.",
        "vision":             "Vision prompting passes image URLs or base64 blobs alongside text in the messages array; describe regions explicitly for spatial tasks.",
    },
    "ai/prompting-fundamentals.json": {
        "evaluation":  "Evaluate prompts systematically: run a fixed test set, score outputs on correctness and format, track score across prompt iterations.",
        "sampling":    "Sampling parameters: temperature (0 = greedy, >1 = creative), top_p (nucleus sampling), and max_tokens cap the output length.",
        "security":    "Prompt injection: never interpolate raw user text into a privileged system prompt; always separate instruction and data channels.",
    },
    "ai/rag.json": {
        "comparison": "RAG vs fine-tuning: RAG grounds answers in up-to-date retrieved documents at query time; fine-tuning bakes knowledge into weights but goes stale.",
    },
    "ai/transformers.json": {
        "complexity":        "Self-attention is O(n²) in sequence length because every token attends to every other; flash attention reduces memory to O(n) with tiling.",
        "flash attention":   "Flash Attention rewrites the attention kernel to tile computations in SRAM, avoiding large HBM reads/writes and enabling much longer contexts.",
        "normalization":     "Layer normalisation (LayerNorm) stabilises training by normalising each token's hidden state to zero mean and unit variance before residual addition.",
        "qkv":               "Query (Q), Key (K), and Value (V) projections let each token ask what it needs, announce what it contains, and share what it returns.",
    },
    "ai/vector-databases.json": {
        "chunking":      "Chunking splits documents into overlapping segments (e.g., 512 tokens, 64-token overlap) so embeddings capture local semantics.",
        "compression":   "Product Quantisation (PQ) and scalar quantisation compress vectors from fp32 to int8, reducing RAM at the cost of slight recall drop.",
        "engines":       "Popular vector engines: Chroma (local), Pinecone (managed), Weaviate, Qdrant, Milvus; each differs on index type, scale, and latency.",
        "errors":        "ANN search is approximate; recall@k measures how many true nearest neighbours appear in the top-k results (target > 0.9 in production).",
        "expansion":     "Query expansion (HyDE, synonym injection) improves recall when the raw query is under-specified.",
        "fundamentals":  "A vector database indexes high-dimensional embeddings for approximate nearest-neighbour (ANN) search in sub-millisecond latency at scale.",
        "math":          "Similarity is measured by cosine similarity (angle) or dot product (magnitude + angle); cosine is preferred for normalised embeddings.",
        "normalisation": "L2-normalise embeddings before indexing so cosine similarity equals dot product, simplifying ANN index tuning.",
        "ops":           "Production ops: monitor index freshness (new writes take effect after re-index or upsert), track p99 query latency, and set memory limits.",
        "tuning":        "Tune the `ef` (HNSW search expansion factor) and `nprobe` (IVF probe count) to trade recall against query latency.",
    },

    # ── ANGULAR ─────────────────────────────────────────────────────────────
    "angular/angular-data-binding.json": {
        "bubbling":  "DOM events bubble up the component tree; Angular's `(event)=` binding catches the event at any ancestor; `$event.stopPropagation()` halts bubbling.",
        "mutation":  "Angular change detection is immutability-aware: mutating an object in place under OnPush won't trigger a re-render—replace the reference instead.",
    },
    "angular/angular-directives.json": {
        "renderer2": "Renderer2 is Angular's DOM abstraction layer; use it instead of `document.querySelector` so directives work in server-side rendering environments.",
    },
    "angular/angular-fundamentals.json": {
        "angular17":    "Angular 17 introduced the `@if`, `@for`, `@switch` block syntax as an ergonomic replacement for `*ngIf`/`*ngFor` structural directives.",
        "comparison":   "Angular is a full framework (DI, routing, forms, HTTP, build) bundled together; React is a UI library; Vue sits in between.",
        "gotcha":       "Common gotcha: forgetting to import a standalone component or directive in the `imports` array causes 'unknown element' template errors at runtime.",
        "hierarchy":    "Angular has a hierarchical injector tree; child components inherit parent providers but can override them with their own `providers`.",
        "performance":  "OnPush change detection skips a component's subtree unless an @Input reference changes or an event fires inside it, reducing render work.",
        "zonejs":       "Zone.js patches browser async APIs (setTimeout, Promise, XHR) to notify Angular automatically when async work finishes so it can run change detection.",
    },
    "angular/angular-routing.json": {
        "candeactivate": "CanDeactivate guards prompt the user before leaving a route with unsaved changes; implement `canDeactivate()` on a guard service or inline function.",
    },
    "angular/angular-rxjs.json": {
        "anti-patterns": "Common RxJS anti-patterns: nested subscribe calls (use switchMap), forgetting to unsubscribe (use takeUntilDestroyed), and sharing cold observables (use shareReplay).",
        "multicasting":  "Multicasting shares one upstream execution among multiple subscribers; `share()` uses a Subject, `shareReplay(1)` also caches the last value for late subscribers.",
    },
    "angular/angular-services-di.json": {
        "architecture":    "Services encapsulate business logic and state that is shared across components; inject them rather than duplicating logic or passing props deeply.",
        "best-practices":  "Best practices: declare services `providedIn: 'root'` for app-wide singletons, use feature-level providers for scoped state, and test services in isolation.",
    },
    "angular/angular-standalone.json": {
        "routing":  "Standalone routing uses `provideRouter(routes)` in `bootstrapApplication`; lazy routes use `loadComponent` to import standalone components on demand.",
        "testing":  "Standalone components are easier to unit-test because `TestBed.configureTestingModule` only imports the exact dependencies listed in `imports`.",
    },

    # ── AWS ─────────────────────────────────────────────────────────────────
    "aws/aws-ecs-fargate.json": {
        "high-availability": "Run tasks across at least two Availability Zones in the Service definition; ECS replaces failed tasks automatically within the same AZ.",
        "integrations":      "ECS integrates natively with ALB (path/host routing), ECR (container registry), CloudWatch Logs, IAM task roles, and App Mesh.",
        "logging":           "Set `logConfiguration.logDriver` to `awslogs` in the task definition to stream container stdout/stderr to CloudWatch Log Groups.",
        "observability":     "CloudWatch Container Insights collects CPU, memory, network, and storage metrics per task and service with near-real-time graphs.",
        "performance":       "Right-size Fargate tasks with CloudWatch metrics; use Capacity Provider weights to blend Fargate and Fargate Spot for cost savings.",
    },
    "aws/aws-lambda-deep-dive.json": {
        "databases":    "Lambda connects to RDS/Aurora via RDS Proxy (connection pooling) or DynamoDB directly; avoid raw RDS connections which exhaust the DB connection pool.",
        "limits":       "Lambda hard limits: 15-minute max duration, 10 GB memory, 512 MB–10 GB ephemeral /tmp, 6 MB synchronous payload, 256 KB async event.",
        "optimization": "Cold-start tips: use arm64 runtime, minimise package size, initialise SDK clients outside the handler, and use Provisioned Concurrency for latency-critical paths.",
        "performance":  "Measure p50/p99 duration in CloudWatch Insights; cold start adds ~100–500 ms depending on runtime and package size.",
        "security":     "Principle of least privilege: each Lambda function gets its own IAM role with only the Actions it needs; never share roles across functions.",
    },
    "aws/aws-mastery.json": {
        "networking":   "Advanced AWS networking: VPC peering, Transit Gateway (hub-and-spoke for many VPCs), PrivateLink (expose services without routing through internet).",
        "reliability":  "Multi-region reliability: Route 53 health checks trigger DNS failover; Global Accelerator routes users to the nearest healthy endpoint.",
        "rollback":     "CloudFormation rollback triggers revert a stack to its last stable state on CREATE/UPDATE failure; use `--disable-rollback` only for debugging.",
    },
    "aws/aws-practitioner.json": {
        "auditing":    "AWS CloudTrail records every API call (who, what resource, when); use it for compliance audits and incident forensics.",
        "elasticity":  "Elasticity is the ability to scale capacity up AND down automatically in response to demand—only pay for what you use.",
        "pricing":     "AWS pricing pillars: pay-per-use (EC2 On-Demand), reserved (1-3 yr commitment for discount), spot (spare capacity for 90% off with interruption risk).",
        "route53":     "Route 53 is AWS's managed DNS; it supports routing policies: Simple, Weighted (A/B), Latency-based, Failover, Geolocation, and Multi-Value.",
    },
    "aws/aws-rds-advanced.json": {
        "pitr": "Point-In-Time Recovery (PITR) lets you restore a DB instance to any second within the backup retention window using transaction logs plus automated snapshots.",
    },
    "aws/aws-sqs.json": {
        "cloudwatch":    "SQS emits CloudWatch metrics: `ApproximateNumberOfMessagesVisible` (queue depth), `NumberOfMessagesSent`, and `ApproximateAgeOfOldestMessage`.",
        "configuration": "Key SQS settings: Visibility Timeout (how long a received message is hidden), Message Retention (1 min–14 days), Receive Message Wait Time (long poll).",
        "decoupling":    "SQS decouples producers from consumers: the sender doesn't wait for the receiver; each side scales independently.",
        "idempotency":   "Consumers should process messages idempotently because SQS delivers at-least-once; use a deduplication key or check a processed-IDs store.",
        "monitoring":    "Set CloudWatch alarms on queue depth to trigger Auto Scaling of consumer instances or Lambda concurrency adjustments.",
        "scaling":       "SQS throughput is unlimited; consumer scaling is the bottleneck—use Auto Scaling based on queue depth to match consumer count to workload.",
    },
    "aws/aws-vpc-networking.json": {
        "monitoring": "VPC Flow Logs capture accepted/rejected traffic per ENI; ship to CloudWatch Logs or S3 for security audits and traffic analysis.",
        "routing":    "Route tables control where packets go; each subnet has exactly one route table; internet-bound traffic routes to the IGW, private traffic to the NAT Gateway.",
    },

    # ── CLOUD-DEVOPS ─────────────────────────────────────────────────────────
    "cloud-devops/cicd-pipelines.json": {
        "testing": "CI pipelines typically run unit tests, integration tests, linting, and security scans in parallel stages before any deployment step.",
    },
    "cloud-devops/cloud-fundamentals.json": {
        "economics": "Cloud economics: CAPEX (buy hardware upfront) vs OPEX (pay monthly); cloud shifts IT cost to OPEX and eliminates hardware depreciation.",
        "iac":       "Infrastructure as Code (IaC) tools like Terraform, CloudFormation, and Pulumi version-control infrastructure just like application code.",
    },
    "cloud-devops/docker.json": {
        "healthcheck":  "HEALTHCHECK in a Dockerfile defines a command Docker runs periodically; an unhealthy container is restarted by the daemon or orchestrator.",
        "debugging":    "Debug containers with `docker logs`, `docker exec -it container sh`, and `docker inspect`; check exit codes with `docker inspect --format='{{.State.ExitCode}}'`.",
        "persistence":  "Data written to a container's writable layer is lost when the container is removed; use named volumes or bind mounts for persistent data.",
        "pipes":        "Docker layers are copy-on-write; avoid cache-busting by ordering Dockerfile instructions from least-changed (base image) to most-changed (source copy).",
        "tags":         "Image tags are mutable pointers; always pin production images to immutable SHA digests (`image@sha256:...`) to guarantee reproducibility.",
    },
    "cloud-devops/error-logging.json": {
        "percentiles": "p50/p95/p99 latency percentiles describe the distribution tail; p99 = the slowest 1% of requests, which often defines user-perceived worst-case performance.",
    },
    "cloud-devops/kubernetes.json": {
        "availability":   "High availability in K8s: run ≥2 replicas per Deployment, use pod anti-affinity to spread across nodes, and set PodDisruptionBudgets.",
        "debugging":      "Debug pods with `kubectl logs`, `kubectl describe pod`, `kubectl exec -it pod -- sh`, and events from `kubectl get events --sort-by=.lastTimestamp`.",
        "organization":   "Use Namespaces to isolate teams/environments, Labels for selection and grouping, and Annotations for tooling metadata.",
        "scheduling":     "K8s scheduling decisions: nodeSelector pins pods to labelled nodes; resource requests/limits drive bin-packing; taints/tolerations mark specialised nodes.",
    },
    "cloud-devops/pycharm.json": {
        "readability": "Code readability tools: auto-formatting with Black/Ruff, import sorting with isort, and inline type hints shown on hover in PyCharm's editor.",
    },
    "cloud-devops/serverless-patterns.json": {
        "database":      "Serverless database options: DynamoDB (key-value, millisecond latency), Aurora Serverless v2 (auto-pause relational), and Firestore (document).",
        "gotcha":        "Common serverless gotcha: Lambda cold starts add latency; avoid by using Provisioned Concurrency, smaller packages, or compiled runtimes.",
        "limits":        "Lambda limits: 15 min max, 10 GB memory, 512 MB–10 GB /tmp, 1000 default concurrency; SQS batch size capped at 10 000 for Lambda triggers.",
        "orchestration": "Step Functions orchestrates multi-Lambda workflows with retries, parallel branches, and error catching, avoiding deeply nested callbacks.",
        "performance":   "Profile serverless performance with X-Ray traces; identify cold start overhead vs handler execution time per function.",
        "reliability":   "Reliability patterns: DLQ for failed async invocations, idempotent handlers, and SQS visibility timeout > Lambda max duration.",
        "scheduling":    "Use EventBridge Scheduler (or CloudWatch Events rule with cron/rate expression) to trigger Lambda on a time schedule.",
        "trade-offs":    "Serverless trade-offs: no server management + auto-scale vs cold starts, 15-min max runtime, vendor lock-in, and harder local debugging.",
    },

    # ── DSA-JAVA ─────────────────────────────────────────────────────────────
    "dsa-java/dsa-java-arrays.json": {
        "copying":    "Shallow copy (`Arrays.copyOf`) copies references; deep copy requires iterating or `clone()` on each element. Primitive arrays are always deep-copied.",
        "exceptions": "Common array exceptions: `ArrayIndexOutOfBoundsException` (wrong index), `NegativeArraySizeException` (size < 0), `NullPointerException` (null array).",
        "floyd":      "Floyd's cycle detection applies to arrays too: detect a duplicate in a read-only array by treating values as 'next pointers' (fast/slow pointers).",
        "intervals":  "Interval problems: sort by start time, then merge overlapping pairs in O(n) by comparing the current interval's start with the previous end.",
        "rotation":   "Array rotation by k: reverse the full array, then reverse [0..k-1] and [k..n-1]. Time O(n), space O(1).",
        "types":      "Java array types: primitive (`int[]` stores values directly) vs reference (`Integer[]` stores pointers); primitives are faster and avoid boxing overhead.",
    },
    "dsa-java/dsa-java-binary-trees.json": {
        "complexity":      "Most balanced BST operations are O(log n); degenerate (unbalanced) trees degrade to O(n). Self-balancing trees (AVL, Red-Black) guarantee O(log n).",
        "reconstruction":  "Reconstruct a binary tree from inorder + preorder (or postorder) traversals: the root is the first (or last) preorder element; its index in inorder splits left/right.",
        "symmetry":        "A tree is symmetric if the left subtree is a mirror of the right; check recursively: `left.val == right.val && mirror(left.left, right.right) && mirror(left.right, right.left)`.",
        "tracing":         "Trace tree recursion by drawing the call stack: each recursive call processes a node, then returns a value that bubbles up to the parent call.",
    },
    "dsa-java/dsa-java-dp-intro.json": {
        "fundamentals":  "Dynamic programming avoids redundant computation by storing subproblem results; choose DP when the problem has overlapping subproblems and optimal substructure.",
        "greedy-vs-dp":  "Greedy makes the locally optimal choice at each step; DP explores all subproblems. Greedy works for interval scheduling; DP is needed for 0/1 knapsack.",
        "house-robber":  "House Robber: `dp[i] = max(dp[i-2] + nums[i], dp[i-1])` — at each house choose to rob (+ previous non-adjacent) or skip.",
        "jump-game":     "Jump Game I: track `maxReach`; if `i > maxReach` return false; otherwise `maxReach = max(maxReach, i + nums[i])`. O(n) greedy.",
        "overflow":      "When accumulating values, cast to `long` early: `(long) a * b` avoids int overflow that silently wraps around to produce wrong sums.",
        "patterns":      "Common DP patterns: linear (Fibonacci, house robber), 2-D grid, interval, knapsack, bitmask, tree DP.",
        "state":         "The DP state encodes everything needed to compute the answer for a subproblem; designing the state correctly is the hardest part.",
        "tracing":       "Trace DP by filling the table manually for a small example and verify the recurrence matches your expected answers.",
    },
    "dsa-java/dsa-java-dp-sequences.json": {
        "complexity":      "LCS and LIS are O(n²) with standard DP; LIS can be solved in O(n log n) using patience sorting with binary search.",
        "fundamentals":    "Sequence DP builds answers incrementally: for LCS, `dp[i][j] = dp[i-1][j-1]+1` if chars match, else `max(dp[i-1][j], dp[i][j-1])`.",
        "insight":         "Insight: many sequence problems reduce to LCS variants; editing distance, shortest supersequence, and count-distinct-subsequences share the same table structure.",
        "patterns":        "Patterns: 1-D sequence (LIS), 2-D two-sequence (LCS, edit distance), palindrome subsequence (reverse-string LCS), partition DP.",
        "reconstruction":  "Reconstruct the actual LCS/LIS sequence by backtracking through the DP table from `dp[m][n]` following the direction that produced each cell's value.",
        "scs":             "Shortest Common Supersequence (SCS): length = m + n − LCS_length; reconstruct by merging both strings guided by the LCS backtracking path.",
        "tracing":         "Trace 2-D DP tables by drawing a grid with one string on each axis and filling cells from top-left to bottom-right.",
    },
    "dsa-java/dsa-java-graphs-advanced.json": {
        "applications": "Dijkstra: shortest path in weighted graphs (GPS, network routing). Bellman-Ford: handles negative edges (currency arbitrage). Floyd-Warshall: all-pairs shortest paths.",
        "comparison":   "Dijkstra O((V+E) log V) with a priority queue; Bellman-Ford O(VE); Floyd-Warshall O(V³). Choose based on graph density and whether negative edges exist.",
        "complexity":   "Dijkstra with a binary heap is O((V+E) log V); with a Fibonacci heap O(V log V + E), but in practice a simple PriorityQueue suffices.",
        "tracing":      "Trace Dijkstra by maintaining a distances array and a min-heap; at each step extract the minimum-distance unvisited node and relax its neighbours.",
    },
    "dsa-java/dsa-java-graphs-basics.json": {
        "applications":  "BFS: shortest path in unweighted graphs, level-order traversal, bipartite checking. DFS: cycle detection, topological sort, connected components.",
        "bipartite":     "A graph is bipartite if nodes can be 2-coloured so no edge connects same-colour nodes; BFS with 2-colouring detects this in O(V+E).",
        "complexity":    "BFS and DFS are both O(V+E) for adjacency lists; O(V²) for adjacency matrix.",
        "connectivity":  "Connected components: run DFS/BFS from each unvisited node; the number of times you start a new traversal = number of components.",
        "dag":           "A Directed Acyclic Graph (DAG) has no cycles; topological sort (Kahn's algorithm or DFS post-order) gives a valid linear ordering of nodes.",
        "tracing":       "Trace BFS with a queue and a visited set; trace DFS with recursion (or explicit stack) and mark nodes visited before processing their neighbours.",
    },
    "dsa-java/dsa-java-hashing.json": {
        "anagrams":   "Anagram check: two strings are anagrams if their sorted characters are equal, or if their frequency maps match. O(n) with a frequency array.",
        "exceptions": "HashMap throws no exceptions on get (returns null for missing keys); ConcurrentModificationException fires when modifying a map during iteration.",
        "ordering":   "HashMap has no guaranteed ordering. LinkedHashMap preserves insertion order. TreeMap maintains sorted (natural or comparator) order.",
        "patterns":   "Common hashing patterns: frequency count, two-sum (complement lookup), grouping by key (group anagrams), sliding-window with a map.",
    },
    "dsa-java/dsa-java-heaps.json": {
        "applications": "Use a heap for: top-K elements (size-K min-heap in O(n log K)), Dijkstra's priority queue, median of a stream (two heaps), task scheduling.",
        "tracing":      "Trace heap operations: insert adds to the end and sifts up; remove-min swaps root with last element, removes it, then sifts down.",
    },
    "dsa-java/dsa-java-linked-lists.json": {
        "comparison": "Array vs linked list: arrays give O(1) random access; linked lists give O(1) front/back insert-delete. Choose based on access vs insertion pattern.",
        "deletion":   "Deleting a node without reference to the previous: copy the next node's value into the current node and unlink the next node. Works except for the tail.",
        "merging":    "Merge two sorted lists by comparing heads and linking the smaller node; recurse or iterate until one list is exhausted, then append the rest.",
        "structure":  "A singly linked list node holds a `val` and a `next` pointer. A doubly linked list also holds `prev`. Sentinel (dummy) head nodes simplify edge cases.",
    },
    "dsa-java/dsa-java-queues.json": {
        "applications": "Queue use cases: BFS level-order traversal, task scheduling (FIFO), sliding-window maximum (monotonic deque), printer spooler.",
        "performance":  "`ArrayDeque` is Java's preferred Queue implementation: O(1) amortised for add/remove at both ends; `LinkedList` works but has higher constant overhead.",
    },
    "dsa-java/dsa-java-recursion.json": {
        "applications":  "Recursion naturally fits: tree traversal, divide-and-conquer (merge sort, quick sort), backtracking (permutations, N-queens), parsing nested structures.",
        "complexity":    "Recursive complexity: solve the recurrence T(n) = aT(n/b) + O(n^d) with the Master Theorem; e.g. merge sort T(n) = 2T(n/2) + O(n) → O(n log n).",
        "fast-power":    "Fast exponentiation: `pow(x, n) = pow(x, n/2)² if n even`, else `x * pow(x, n-1)`. Reduces O(n) multiplications to O(log n).",
        "fundamentals":  "Every recursive function needs a base case that stops recursion and a recursive case that makes progress toward the base case.",
        "sorting":       "Recursive sorting algorithms: merge sort (stable, O(n log n)), quick sort (O(n log n) average, O(n²) worst), heap sort (O(n log n) in-place).",
        "tracing":       "Trace recursion with a call-stack diagram: each call frame holds its own local variables; the return value bubbles back up the stack.",
    },
    "dsa-java/dsa-java-searching.json": {
        "applications":   "Binary search applications: search in sorted array, find first/last position, search in rotated array, find peak element, allocate minimum pages.",
        "complexity":     "Binary search is O(log n); linear search O(n). For n = 10⁶, binary search does ~20 comparisons vs 1 million for linear.",
        "generalisation": "Binary search generalises to monotone functions: if a predicate flips from false→true, binary search finds the boundary in O(log n) iterations.",
        "tracing":        "Trace binary search by tracking lo, hi, mid values at each iteration; ensure the loop invariant holds (answer is always within [lo, hi]).",
    },
    "dsa-java/dsa-java-sliding-window.json": {
        "applications": "Sliding window applications: longest substring without repeat, max sum subarray of size K, minimum window substring, number of subarrays with given sum.",
        "complexity":   "Sliding window is O(n): each element enters and leaves the window at most once, so the total pointer moves are bounded by 2n.",
        "implementation":"Two-pointer variant: left and right pointers define the window; expand right, shrink left when the window violates the constraint.",
        "invariant":    "The window invariant is the constraint the window must always satisfy (e.g., all unique chars); maintain it throughout the scan.",
        "mechanics":    "Fixed-size window: slide by moving both pointers together. Variable-size window: expand right until invalid, shrink left until valid again.",
        "tracing":      "Trace sliding window by drawing the array with left/right pointers and the current window contents at each step.",
    },
    "dsa-java/dsa-java-stacks.json": {
        "applications": "Stack applications: balanced parentheses, next greater element, monotonic stack for span/histogram problems, undo/redo, call stack simulation.",
        "infix":        "Infix to postfix conversion: scan left-to-right, push operators by precedence, output operands immediately; pop remaining operators at the end.",
        "nge":          "Next Greater Element (NGE): iterate right-to-left, maintain a decreasing monotonic stack; the top of the stack is the NGE for the current element.",
        "postfix":      "Postfix evaluation: scan left-to-right, push numbers; on an operator pop two operands, apply the operator, and push the result.",
    },
    "dsa-java/dsa-java-strings.json": {
        "anagrams":     "Anagram detection: frequency array (O(n)) or sort-and-compare (O(n log n)). Sliding window + frequency map solves 'find all anagrams in string'.",
        "immutability": "Java Strings are immutable; every `+` creates a new String object. Use `StringBuilder` for O(1) amortised appending in a loop.",
        "performance":  "String comparison: `==` compares references; `.equals()` compares content; `.equalsIgnoreCase()` ignores case. Always use `.equals()` for value comparison.",
        "reversal":     "Reverse a string: `new StringBuilder(s).reverse().toString()`. Reverse words in place: reverse the full string, then reverse each word.",
    },
    "dsa-java/dsa-java-trees.json": {
        "comparison": "BST vs balanced BST vs heap: BST operations O(log n) only if balanced; AVL/Red-Black self-balance; heap gives O(1) min/max but no ordered traversal.",
    },
    "dsa-java/dsa-java-tries.json": {
        "applications": "Trie applications: autocomplete, spell-checker, IP routing (longest prefix match), word search in a board, count words with a given prefix.",
        "comparison":   "Trie vs HashMap<String>: trie shares prefixes saving memory for large dictionaries; prefix queries are O(prefix_length) vs O(word_length) hash lookup.",
        "complexity":   "Insert, search, and prefix-check are all O(m) where m is the word length, independent of the number of stored words.",
        "implementation":"TrieNode has `TrieNode[] children = new TrieNode[26]` and `boolean isEnd`. Insert: for each char, create child if absent; mark `isEnd` after the last char.",
        "insight":      "Trie is a tree where edges represent characters and the root represents the empty string; every root-to-leaf path spells a stored word.",
        "tracing":      "Trace trie insert/search by walking the children array one character at a time and drawing the node that gets created or visited.",
        "variants":     "Variants: compressed trie (Patricia tree), suffix trie/tree (all substrings), ternary search trie (memory-efficient for sparse alphabets).",
    },
    "dsa-java/dsa-java-two-pointers.json": {
        "applications":  "Two-pointer applications: two-sum on sorted array, remove duplicates in-place, container with most water, valid palindrome, merge sorted arrays.",
        "complexity":    "Two-pointer reduces O(n²) brute-force pair searches to O(n) by exploiting a sorted or montonically-ordered structure.",
        "prerequisites": "Two-pointer works on sorted arrays or linked lists where moving a pointer in one direction monotonically changes the property you care about.",
        "tracing":       "Trace two-pointer by drawing the array with left and right arrows and the values they reference at each step until they meet.",
    },

    # ── FINANCE ─────────────────────────────────────────────────────────────
    "finance/fin-fundamental-analysis.json": {
        "fcf": "Free Cash Flow (FCF) = Operating Cash Flow − Capital Expenditures; it measures cash a business generates after maintaining/expanding its asset base.",
    },
    "finance/fin-macroeconomics.json": {
        "compound-learning": "Compound growth: a 7% annual return doubles money in ~10 years (Rule of 72: 72 / rate%). The same logic applies to compounding knowledge over time.",
        "fundamentals":      "Macroeconomics studies economy-wide forces: GDP, inflation, unemployment, interest rates, and fiscal/monetary policy that affect all asset classes.",
        "personal-finance":  "Macro awareness improves personal finance decisions: rising rates → higher bond yields and mortgage costs; inflation → real purchasing power erosion.",
        "preparation":       "Interview prep: know the current central bank rate, latest CPI print, and the shape of the yield curve—these contextualise every macro question.",
    },
    "finance/fin-mutual-funds.json": {
        "aum": "Assets Under Management (AUM) is the total market value of a fund's holdings; large AUM funds have liquidity but may underperform in small-cap stocks.",
        "nfo": "New Fund Offer (NFO) is the first sale of a new mutual fund; like an IPO, it has no track record—evaluate the fund house's existing performance instead.",
    },
    "finance/fin-options-basics.json": {
        "hedging": "Hedging with options: buy a put to insure a long stock position (protective put); buy a call to lock in a purchase price for a future buy (synthetic long).",
    },
    "finance/fin-personal-finance.json": {
        "automation": "Automate saving by scheduling transfers on pay-day; set up auto-invest in index funds; automation removes the willpower barrier to consistent saving.",
    },
    "finance/fin-stock-market-basics.json": {
        "corporate-actions": "Corporate actions: dividends (cash/stock), stock splits (more shares, same total value), buybacks (reduces share count, EPS increases), and rights issues.",
        "diversification":   "Diversification lowers portfolio risk by combining assets whose returns are not perfectly correlated; sector, geography, and asset class all matter.",
        "risk-management":   "Risk management tools: stop-loss orders, position sizing (never > 5% in one stock), portfolio rebalancing, and correlation monitoring.",
    },
    "finance/fin-technical-analysis.json": {
        "candlesticks": "Candlestick patterns signal reversals: Doji (equal open/close = indecision), Hammer (long lower wick = potential bottom), Engulfing (prior candle fully covered).",
        "stochastic":   "Stochastic oscillator compares close to high-low range over N periods; readings > 80 = overbought, < 20 = oversold; crossovers signal entries.",
        "ta-principles":"Technical analysis assumes all information is priced in, prices move in trends, and history repeats; it works better on liquid, actively traded markets.",
        "volatility":   "ATR (Average True Range) measures daily price range volatility; Bollinger Band width expands in high volatility; VIX tracks S&P 500 implied volatility.",
    },

    # ── FOUNDATIONS ─────────────────────────────────────────────────────────
    "foundations/embedded-databases.json": {
        "badgerdb":   "BadgerDB is a fast, embeddable key-value store for Go built on LSM tree + WAL; it uses value log separation to reduce write amplification.",
        "integrity":  "SQLite enforces referential integrity with `PRAGMA foreign_keys = ON`; transactions with `BEGIN`/`COMMIT` give ACID guarantees within a single file.",
        "networking": "Unlike client-server databases, embedded databases have zero network overhead since the application and storage engine share the same process.",
        "tradeoffs":  "Embedded DB trade-offs: no network latency + zero config vs single-writer (SQLite WAL mode allows concurrent readers), no multi-host replication.",
    },
    "foundations/git-fundamentals.json": {
        "debugging":       "`git bisect` performs a binary search through commit history to find the commit that introduced a bug; reduces debugging from O(n) to O(log n).",
        "security":        "Signed commits (`git commit -S`) and signed tags use GPG to prove authorship; GitHub shows a 'Verified' badge for commits signed with a trusted key.",
        "visualization":   "`git log --oneline --graph --all --decorate` renders the branch topology as ASCII art in the terminal; GUI tools like GitKraken or gitg show the same graphically.",
    },
    "foundations/memory-stack-heap.json": {
        "debugging": "Memory debugging tools: Valgrind (C/C++ leak detection), AddressSanitizer (compile-flag, catches heap-out-of-bounds), jmap/jstat (Java heap snapshots).",
        "flags":     "JVM heap flags: `-Xms` (initial heap), `-Xmx` (max heap), `-XX:+HeapDumpOnOutOfMemoryError` (dump heap to file when OOM occurs for post-mortem analysis).",
        "interning": "String interning stores one copy of each distinct string in a pool; in Java `String.intern()` adds to the pool; constants and literals are interned automatically.",
        "uaf":       "Use-After-Free (UAF) is a memory error where code accesses heap memory after it has been freed; causes undefined behaviour in C/C++; impossible in GC languages.",
    },
    "foundations/pointers-references.json": {
        "contract":      "A function's pointer contract specifies whether it receives ownership (must free), a borrowed reference (must not free), or a raw observer (read-only).",
        "encapsulation": "Encapsulation hides internal pointers behind a public API; callers cannot corrupt the object's state because they never touch raw pointers directly.",
        "fundamentals":  "A pointer stores the memory address of a value; dereferencing follows the address to read or write the value; null pointers point to address 0.",
        "practices":     "Best practices: initialise pointers to null, always check for null before dereferencing, prefer smart pointers (C++) or references (Java/Python) over raw pointers.",
        "traversal":     "Pointer traversal walks a data structure (linked list, tree) by following pointer chains; track visited nodes to avoid infinite loops in cyclic structures.",
    },
    "foundations/recursion-mental-model.json": {
        "bug":          "Common recursion bugs: missing base case (infinite recursion/stack overflow), wrong recursive case (incorrect subproblem), not returning the sub-result.",
        "fibonacci":    "Naive Fibonacci is exponential O(2ⁿ); memoisation (cache results) makes it O(n); bottom-up DP iterates from fib(0) to fib(n) in O(n) time and O(1) space.",
        "fundamentals": "Recursion is a function calling itself with a smaller version of the same problem; the key insight is trusting the recursive call to solve the sub-problem correctly.",
        "limits":       "Python default recursion limit is 1000 (`sys.setrecursionlimit`); Java stack depth depends on thread stack size; deep recursion should be converted to iteration.",
        "optimisation": "Tail-call optimisation (TCO) reuses the current stack frame for a tail-recursive call; Python doesn't support TCO; use iterative loops for deep recursion.",
        "ordering":     "Recursion ordering: pre-order (process node before children), in-order (left, node, right), post-order (children before node)—mirrors tree traversal.",
        "output":       "Trace recursion output by printing at entry and exit of each call, annotating with the current parameters, to see the full call-return sequence.",
        "tabulation":   "Tabulation (bottom-up DP) fills a table from small sub-problems to large, avoiding recursion altogether; often faster and avoids stack overhead.",
    },
    "foundations/relational-databases-sql.json": {
        "aggregation":  "GROUP BY + aggregate functions (COUNT, SUM, AVG, MIN, MAX) collapse rows into summary rows; HAVING filters after aggregation (WHERE filters before).",
        "injection":    "SQL injection occurs when unsanitised user input is concatenated into a query; prevent with parameterised queries / prepared statements in every language.",
        "optimisation": "Query optimisation: add indexes on columns used in WHERE/JOIN/ORDER BY; use EXPLAIN to see the query plan; avoid SELECT * in large tables.",
        "security":     "Database security: use least-privilege roles (app user cannot DROP), encrypt connections (TLS), never log raw SQL containing sensitive values.",
    },
    "foundations/relational-databases.json": {
        "basics":      "A relational database stores data in tables of rows and columns; relations between tables are expressed via foreign keys and joined at query time.",
        "design":      "Normalisation eliminates redundancy: 1NF (atomic values), 2NF (no partial key dependencies), 3NF (no transitive dependencies). Denormalise for read performance.",
        "readability": "Readable SQL: use meaningful aliases, align keywords, and break JOINs onto separate lines; consistent formatting helps reviews and maintenance.",
        "returning":   "The `RETURNING` clause (PostgreSQL, SQLite) returns columns from the modified row after INSERT/UPDATE/DELETE without a separate SELECT round-trip.",
        "vacuum":      "PostgreSQL VACUUM reclaims storage from dead row versions created by MVCC updates; AUTOVACUUM runs automatically, but manual VACUUM ANALYZE refreshes planner stats.",
    },
    "foundations/time-space-complexity.json": {
        "calculation":    "Calculate time complexity by counting the number of basic operations as a function of input size n; ignore constants and lower-order terms.",
        "complexities":   "Hierarchy by growth: O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ) < O(n!). Algorithms with O(n!) complexity are only feasible for n ≤ 12.",
        "fundamentals":   "Big-O describes an upper bound on growth rate; Ω is a lower bound; Θ is a tight bound. In interviews 'time complexity' means the worst-case Big-O.",
        "misconception":  "Common misconception: a smaller constant factor doesn't change Big-O class. O(100n) and O(n) are both O(n); the constant only matters for very small n.",
        "simplification": "Simplification rules: drop constants O(3n) → O(n); keep the dominant term O(n² + n) → O(n²); sum of loops O(n + m) not O(n) unless m ≤ n.",
        "standard":       "Standard complexities to memorise: hash table O(1) avg, binary search O(log n), merge sort O(n log n), matrix multiply O(n³) naïve.",
        "subsets":        "Subset enumeration: 2ⁿ subsets for n items (bitmask or backtracking). Permutations: n! orderings. Both grow too fast for large n.",
    },

    # ── JAVA ─────────────────────────────────────────────────────────────────
    "java/java-multithreading.json": {
        "atomics": "java.util.concurrent.atomic classes (AtomicInteger, AtomicLong, AtomicReference) provide lock-free thread-safe operations using CPU CAS (Compare-And-Swap) instructions.",
        "join":    "`Thread.join()` blocks the calling thread until the target thread completes; use it to wait for a spawned thread before reading its results.",
    },

    # ── NETWORKING ───────────────────────────────────────────────────────────
    "networking/firewalls.json": {
        "bastion":         "A bastion host (jump server) is the single, hardened SSH endpoint exposed to the internet; all admin access to private servers tunnels through it.",
        "blacklist":       "Blocklist/denylist blocks known-bad IPs or domains; allowlist/allowlist blocks everything except explicitly permitted entries—use allowlist where possible.",
        "layer7":          "Layer 7 (application-layer) firewalls inspect HTTP headers, URLs, and payloads; they can block SQL injection patterns and enforce API rate limits.",
        "least-privilege": "Firewall least privilege: close all ports by default, open only necessary ones, log and alert on denied traffic.",
        "ngfw":            "Next-Generation Firewalls (NGFW) add to stateful inspection: deep packet inspection, application awareness, IDS/IPS, and TLS inspection.",
        "whitelist":       "A blocklist blocks known-bad traffic; an allowlist (whitelist) permits only explicitly approved traffic—allowlisting is more secure but less flexible.",
    },
    "networking/ftp.json": {
        "aws":        "AWS Transfer Family provides managed SFTP/FTPS/FTP to S3 or EFS; no server management, integrates with IAM and CloudWatch.",
        "comparison": "FTP sends credentials in plaintext; FTPS adds TLS; SFTP (SSH File Transfer Protocol) is a completely different protocol over port 22 with end-to-end encryption.",
        "delta":      "Delta transfer (rsync) only transfers changed blocks, dramatically reducing bandwidth vs FTP which always transfers entire files.",
        "rsync":      "rsync uses a rolling checksum algorithm to synchronise only changed file blocks over SSH; `rsync -avz src/ user@host:dest/` is the common form.",
    },
    "networking/load-balancing.json": {
        "canary":          "Canary deployment routes a small percentage of traffic (e.g., 5%) to the new version; monitor error rates before gradually shifting all traffic.",
        "circuit-breaker": "The circuit-breaker pattern tracks failure rates; once a threshold is exceeded it 'opens' and fast-fails requests, preventing cascade failures.",
        "resilience":      "Resilience patterns at the load balancer: health checks remove failed backends, circuit breaker stops sending to degraded upstreams, retries with jitter avoid thundering herd.",
        "retry":           "Retry with exponential backoff: double the wait time on each attempt (100 ms → 200 ms → 400 ms) plus jitter (random offset) to spread retries.",
        "termination":     "TLS/SSL termination at the load balancer decrypts HTTPS traffic once, forwards HTTP to backends, reducing CPU load on individual servers.",
    },
    "networking/long-polling.json": {
        "c10k":           "C10k problem: serving 10,000 simultaneous connections requires non-blocking I/O and event loop architectures (Node.js, nginx, Go) instead of one-thread-per-connection.",
        "comet":          "Comet is the umbrella term for server-push techniques over HTTP (long-polling, forever-frame, streaming) that predate WebSockets.",
        "configuration":  "Configure long-poll timeout to be shorter than upstream proxy timeouts (e.g., 20s vs nginx's default 60s proxy_read_timeout) to avoid 502 errors.",
        "efficiency":     "Long-polling is less efficient than WebSockets: each response requires a new HTTP handshake; suitable for low-frequency updates or environments that block WebSockets.",
        "history":        "Long-polling emerged ~2008 as a workaround when WebSockets didn't exist; it was superseded by WebSockets (2011) and SSE for most use cases.",
        "implementation": "Server implementation: hold the request open (deferred response), write+flush when data arrives, respond with 200 + data, close; client re-connects immediately.",
        "load-balancing": "Sticky sessions (consistent hashing by client IP or cookie) ensure long-poll requests reach the same server process that holds the client's pending response.",
        "proxy":          "Reverse proxies must be configured with long read timeouts (e.g., `proxy_read_timeout 90s` in nginx) to prevent premature 504 gateway-timeout errors.",
        "reliability":    "Reliability: include a sequence ID in each event so clients can detect gaps on reconnect and request a replay of missed messages.",
        "scalability":    "Scale long-polling with an event bus (Redis Pub/Sub, Kafka): any server can publish; all servers subscribe and forward events to their holding connections.",
        "trade-offs":     "Trade-offs vs WebSockets: long-polling works through all firewalls/proxies; WebSockets may be blocked in restricted networks; both deliver real-time updates.",
    },
    "networking/proxies.json": {
        "architecture":  "Reverse proxy sits between clients and servers, providing load balancing, TLS termination, caching, and a single entry point for the service.",
        "cdn":           "A CDN (Content Delivery Network) is a geographically distributed set of reverse proxies and caches; it serves static assets from the closest PoP to the user.",
        "comparison":    "Forward proxy: client knows about it, used to anonymise outbound requests or bypass geo-restrictions. Reverse proxy: client is unaware, used to protect/scale backends.",
        "database":      "Proxy databases (ProxySQL, RDS Proxy) route queries to the correct replica, pool connections, and gracefully handle failover without application changes.",
        "envoy":         "Envoy is a high-performance, service-mesh proxy that runs as a sidecar; it handles retries, circuit breaking, observability, and mTLS between microservices.",
        "headers":       "Reverse proxies forward the real client IP in `X-Forwarded-For`; backends must trust and read this header to log accurate IP addresses.",
        "tunnel":        "An HTTP CONNECT tunnel asks the proxy to open a raw TCP connection to a host; used for HTTPS through an HTTP forward proxy.",
    },
    "networking/qps-capacity.json": {
        "littles-law":  "Little's Law: L = λW (average queue size = arrival rate × average time in system); it relates throughput, latency, and concurrency.",
        "logs":         "Capacity logs need all four fields: timestamp, operation, duration, and outcome; without duration you cannot compute percentile latency.",
        "order":        "Back-of-envelope order of magnitudes: disk seek ~10 ms, SSD random read ~100 µs, network round-trip ~1 ms, L2 cache ~10 ns, L3 ~40 ns.",
        "percentiles":  "Percentiles vs averages: p99 latency captures the worst-case user experience that averages hide; always report both for capacity planning.",
        "units":        "Keep units consistent: convert requests/hour to requests/second (÷3600) and bytes to MB (÷10⁶) before plugging numbers into formulas.",
    },
    "networking/rate-limiting.json": {
        "architecture":  "Distributed rate limiting stores counters in Redis so all API instances share the same limits; local in-process counters only work for single-server deployments.",
        "commercial":    "Commercial API gateways (Kong, AWS API Gateway, Apigee) include built-in rate limiting with configurable quotas, burst allowances, and API-key scoping.",
        "throttling":    "Throttling is rate limiting enforced by the server: respond with HTTP 429 + `Retry-After` header; clients should back off exponentially and respect the header.",
    },
    "networking/rpc.json": {
        "design":       "RPC design: define the service contract in a schema (Protobuf, Thrift) before writing any implementation; the schema is the source of truth for both sides.",
        "hateoas":      "HATEOAS (Hypermedia as the Engine of Application State) embeds links to related resources in REST responses so clients discover actions without hardcoded URLs.",
        "headers":      "gRPC metadata (headers): send per-call metadata in the `Metadata` map for authentication tokens, tracing IDs, and deadline propagation.",
        "http2":        "gRPC runs over HTTP/2, which multiplexes many streams over one TCP connection, removes head-of-line blocking, and enables server push and bidirectional streaming.",
        "idempotency":  "Idempotent RPCs can be retried safely on failure without side effects; tag methods as idempotent in the schema to let the framework auto-retry.",
        "limitations":  "gRPC limitations: not human-readable without a tool (use grpcurl), limited browser support (use grpc-web), and harder to debug than plain REST.",
        "versioning":   "API versioning strategies: URL path (`/v1/`, `/v2/`), request header, or content negotiation; Protobuf's field numbering supports backward-compatible evolution.",
    },
    "networking/websockets.json": {
        "comparison":    "WebSockets vs SSE: WebSockets are bidirectional (client and server can push); SSE is server-to-client only (simpler, works over HTTP/2, auto-reconnects).",
        "compression":   "Per-message deflate (`permessage-deflate`) extension compresses WebSocket frames; reduces bandwidth by 60-90% for text-heavy streams like JSON.",
        "deployment":    "WebSocket deployment: configure nginx with `proxy_http_version 1.1; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection 'upgrade';`.",
        "ordering":      "WebSocket guarantees message ordering within a single connection; if you open multiple connections, order is only preserved per connection.",
        "performance":   "WebSocket sends only a 2-14 byte frame header per message vs HTTP's multi-kilobyte headers; at high message frequency this is a major win.",
        "subprotocol":   "The `Sec-WebSocket-Protocol` header negotiates an application-level sub-protocol (e.g., STOMP, MQTT over WebSockets) during the handshake.",
        "testing":       "Test WebSockets with `wscat -c ws://localhost:3000` (CLI) or browser DevTools Network tab → WS connections to inspect frames in real time.",
    },

    # ── PYTHON ───────────────────────────────────────────────────────────────
    "python/python-error-handling.json": {
        "best-practices": "Best practices: raise specific exception types, never use bare `except:`, use `finally` for cleanup, and log the full traceback with `logging.exception()`.",
        "inheritance":    "Exception classes form a hierarchy: `BaseException → Exception → ValueError / TypeError / …`. Catching `Exception` misses `KeyboardInterrupt` and `SystemExit`.",
    },
    "python/python-functional.json": {
        "best-practices": "Prefer `map`/`filter`/`reduce` for simple one-liners; use list comprehensions for readability; avoid stateful lambdas; keep functions pure when possible.",
        "performance":    "Generator expressions are lazy and memory-efficient for large datasets; list comprehensions materialise the whole list; use `itertools` for composable iteration.",
        "sorting":        "`sorted(iterable, key=func, reverse=True)` is stable O(n log n) (TimSort); pass a key function to sort by a computed attribute without a custom comparator.",
    },
    "python/python-fundamentals.json": {
        "closures":     "A closure is a function that captures variables from its enclosing scope; each call to the outer function creates a new closure with its own bound variables.",
        "concurrency":  "Python has the GIL (Global Interpreter Lock) so threads don't run Python bytecode in parallel; use `multiprocessing` for CPU-bound work, `asyncio` for I/O-bound.",
        "enumerate":    "`enumerate(iterable, start=0)` yields `(index, value)` tuples; use it instead of `range(len(lst))` to iterate with indices.",
        "gil":          "The GIL is a mutex that allows only one thread to execute Python bytecode at a time; it simplifies memory management but limits multi-core CPU parallelism.",
        "immutability": "Immutable types (int, str, tuple, frozenset) cannot be changed in place; mutable types (list, dict, set) can; immutables are hashable and safe as dict keys.",
        "iteration":    "Python's iterator protocol: `__iter__` returns the iterator object, `__next__` returns the next value and raises `StopIteration` when exhausted.",
        "main":         "`if __name__ == '__main__':` block runs only when the file is executed directly, not when imported as a module; use it to guard top-level script code.",
        "modules":      "A module is a `.py` file; a package is a directory with `__init__.py`. `import` caches modules in `sys.modules`; re-importing returns the cached version.",
        "nonlocal":     "`nonlocal x` in a nested function allows assignment to a variable in the enclosing (non-global) scope; without it, assignment creates a new local variable.",
        "slicing":      "`s[start:stop:step]` — all parts optional; `s[::-1]` reverses; negative indices count from the end; slices return a new object (for lists/strings).",
    },
    "python/python-oop.json": {
        "attributes":       "Instance attributes are per-object (set in `__init__`); class attributes are shared by all instances. Class attributes create bugs when mutated as a list.",
        "context-manager":  "Implement `__enter__` and `__exit__` to create a context manager; `__exit__` receives exception info and can suppress it by returning True.",
        "encapsulation":    "Python uses convention: single underscore `_x` = protected (internal use); double underscore `__x` = name-mangled to `_ClassName__x` to prevent accidental override.",
        "hashing":          "Mutable objects are not hashable by default; define `__hash__` alongside `__eq__` to make an object usable as a dict key; if `__eq__` is defined, Python sets `__hash__` to None.",
        "immutability":     "Make a class effectively immutable by using `__slots__` or inheriting from `NamedTuple`/`@dataclass(frozen=True)` to prevent attribute reassignment.",
        "mutability":       "Mutable default argument trap: `def f(lst=[]):` creates one list shared across all calls; use `None` default and create the list inside the function body.",
        "protocols":        "Protocols (structural subtyping via `typing.Protocol`) define duck-typed interfaces; a class satisfies a Protocol if it implements the required methods, no explicit inheritance needed.",
    },
    "python/python-type-hints.json": {
        "basics":    "Type hints are annotations, not enforced at runtime; use `mypy` or `pyright` as a static checker to catch type errors before running the code.",
        "constants": "`Final[T]` marks a variable as a constant (cannot be reassigned); useful for module-level configuration that should not be mutated.",
        "tooling":   "Key type-checking tools: `mypy` (strict mode with `--strict`), `pyright` (used by Pylance in VS Code/PyCharm), `ruff` (also validates type annotations in some rules).",
    },

    # ── REACT ────────────────────────────────────────────────────────────────
    "react/react-context.json": {
        "design":          "Design context for coarse-grained global state (theme, auth, locale); don't reach for context for every shared value—lift state or use Zustand/Jotai for fine-grained updates.",
        "high-frequency":  "High-frequency context updates (e.g., mouse position) re-render every consumer; split contexts or use `useSyncExternalStore` to reduce churn.",
        "optimisation":    "Optimise context: memoize the value object with `useMemo` so consumers only re-render when the actual data changes, not on every parent render.",
        "patterns":        "Compound-component pattern: expose `Context.Provider` + custom hook (`useTheme()`) that throws if used outside the Provider—this gives clear error messages.",
        "typescript":      "Type context with `createContext<T | undefined>(undefined)` and assert non-null in the custom hook after checking for undefined.",
    },
    "react/react-forms.json": {
        "prefill":   "Prefill a controlled form by initialising `useState` from props or fetched data; always update state (not just the initial value) on data change.",
        "readonly":  "`readOnly` prop prevents user edits of a controlled input without disabling it; the value is still submitted in forms, unlike `disabled` inputs.",
        "reset":     "Reset a form by setting state back to initial values; alternatively unmount-and-remount the form by changing its `key` prop to force a fresh mount.",
    },
    "react/react-fundamentals.json": {
        "gotcha":      "Common gotcha: setting state inside a render (without useEffect) causes an infinite render loop; always guard state updates with conditions or effects.",
        "lifecycle":   "React component lifecycle: mount (first render + useEffect run), update (re-render on state/prop change), unmount (cleanup function returned from useEffect).",
        "memoisation": "React.memo wraps a component to skip re-renders when props haven't changed; combine with useCallback for stable function prop references.",
        "performance": "Performance checklist: use React.memo + useCallback + useMemo for expensive subtrees; profile with React DevTools Profiler before optimising.",
        "refs":        "useRef stores a mutable value that doesn't trigger re-renders; common uses: DOM element access, interval/timeout IDs, previous value tracking.",
        "syntax":      "JSX compiles to `React.createElement(type, props, ...children)`; fragments (`<>...</>`) avoid extra DOM wrappers; dynamic classes need curly braces `{}`.",
        "unmount":     "Return a cleanup function from useEffect to run on unmount (or before the effect re-runs); unsubscribe listeners, cancel fetches, and clear timers there.",
    },
    "react/react-hooks.json": {
        "design":      "Hook design rule: each hook should have one responsibility; compose complex behaviour from multiple small hooks rather than one large hook.",
        "memoisation": "useMemo caches the return value of a computation; useCallback caches the function reference itself; both take a dependency array and recalculate when deps change.",
    },
    "react/react-performance.json": {
        "best-practices": "Performance best practices: code-split with `React.lazy`, avoid anonymous functions in JSX (new reference each render), virtualise long lists with react-window.",
        "concurrent":     "React 18 concurrent features: `useTransition` marks low-priority state updates so urgent updates (typing) stay snappy; `useDeferredValue` defers expensive derived state.",
        "error-handling": "Use Error Boundary components to catch render errors in a subtree and show a fallback UI instead of crashing the whole page.",
    },
    "react/react-rendering.json": {
        "diffing":      "React's reconciliation diffing compares virtual DOM trees depth-first; different node types trigger full subtree replacement; same types update props in-place.",
        "fiber":        "React Fiber is the reconciler architecture that makes rendering interruptible; work is split into units and the scheduler yields to the browser's event loop.",
        "optimisation": "Rendering optimisation: stable `key` props, memoised components, `useTransition` for non-urgent updates, and server components for zero-JS subtrees.",
        "patterns":     "Patterns that prevent unnecessary renders: component composition (children slot avoids prop drilling), memoisation, and `React.memo` on leaf components.",
    },
    "react/react-router.json": {
        "code-splitting":  "Code split routes with `React.lazy(() => import('./Page'))` inside a `Suspense` boundary; the bundle for that route is only downloaded when navigated to.",
        "hooks":           "React Router hooks: `useParams` (URL params), `useSearchParams` (query string), `useNavigate` (programmatic nav), `useLocation` (full location object).",
        "routing":         "Routing modes: `createBrowserRouter` (HTML5 history API, clean URLs), `createHashRouter` (hash-based, works without server config), `createMemoryRouter` (testing).",
        "usenavigation":   "`useNavigation` (React Router v6.4+) returns the navigation state (`idle | loading | submitting`) for showing loading indicators during route transitions.",
    },
    "react/react-server-components.json": {
        "architecture":    "Server Components run on the server at request time: they access databases/files directly, never ship to the client, and reduce JS bundle size.",
        "composition":     "`'use client'` marks a client boundary; Server Components can import and render Client Components but not vice versa (no importing server code into client).",
        "hooks":           "Server Components cannot use React state or effects; add `'use client'` at the top of any component that needs useState, useEffect, or browser APIs.",
        "libraries":       "Not all npm packages work in Server Components; packages that use browser APIs (window, document) must be in Client Components or lazy-loaded.",
        "mental-model":    "Mental model: Server Components = HTML templates that run on the server; Client Components = interactive React you know; mix them in the same tree.",
        "props":           "Props passed from Server to Client Components must be serialisable (JSON); functions, class instances, and non-serialisable values cannot cross the boundary.",
        "serialization":   "The Server Component payload is a compact binary React tree (RSC payload); it streams to the client and hydrates the client-rendered shell.",
    },
    "react/react-state-effects.json": {
        "bailout":        "State update bailout: if the new state is `Object.is`-equal to the current state, React skips the re-render (no effect, no component update).",
        "batching":       "React 18 automatic batching: multiple setState calls inside any async callback are batched into one re-render; use `flushSync` to opt out.",
        "design":         "State design: store the minimal representation; derive everything else with useMemo or computed variables to avoid state synchronisation bugs.",
        "immutability":   "Always create new objects/arrays when updating state; mutating in place won't trigger re-renders because React compares references.",
        "infinite-loop":  "Infinite loop pattern: calling setState unconditionally inside useEffect without deps causes render → effect → setState → render… Add a dependency array.",
        "optimisation":   "Optimise effects: move invariant values outside useEffect, use cleanup to cancel stale async operations, and split effects by concern.",
        "performance":    "State performance: put fast-changing state low in the tree to minimise re-renders; use `useReducer` instead of many useState calls for complex state.",
        "react18":        "React 18: concurrent rendering, automatic batching, `useTransition`, `useDeferredValue`, and the new `createRoot` API replacing `ReactDOM.render`.",
    },

    # ── SCALING ──────────────────────────────────────────────────────────────
    "scaling/caching.json": {
        "basics":      "Cache-aside: app checks cache first; on miss, fetches from DB, writes to cache, returns. Write-through: writes go to both cache and DB synchronously.",
        "comparison":  "Redis vs Memcached: Redis supports rich data types, persistence, pub/sub, Lua scripting, clustering; Memcached is simpler, faster for pure string caching.",
        "reliability": "Cache reliability: use replication (Redis Sentinel or Cluster) to avoid a single cache being a SPOF; design for cache failure gracefully.",
        "sessions":    "Session caching: store user sessions in Redis with a TTL equal to the session timeout; set a shared secret for signing session tokens across instances.",
        "trade-offs":  "Cache trade-offs: speed vs consistency. TTL-based expiry is simple but stale; event-based invalidation is fresh but complex; choose based on staleness tolerance.",
    },
    "scaling/embedded-databases.json": {
        "architecture":  "Embedded databases (SQLite, LevelDB, RocksDB) run in-process; the application links a library instead of connecting over a socket.",
        "basics":        "SQLite stores an entire relational database in one cross-platform file; it is the most deployed database engine in the world (billions of devices).",
        "limits":        "SQLite write throughput is limited by WAL flush: ~100–1000 TPS single-writer; not suitable for high-concurrency multi-writer web services.",
        "security":      "SQLite file security: protect the file with OS permissions (600); use SQLCipher for AES-256 encryption of the entire file at rest.",
        "serverless":    "SQLite suits serverless functions because there's no connection pool to manage; each invocation opens the file, reads/writes, and closes it.",
    },
    "scaling/kafka.json": {
        "comparison":   "Kafka vs RabbitMQ: Kafka is a distributed log (consumer retains position, replay possible); RabbitMQ is a message broker (message deleted after ack).",
        "integration":  "Kafka Connect integrates with databases (CDC with Debezium), S3, Elasticsearch, and JDBC without writing custom consumers.",
        "partitioning": "Kafka partitions are the unit of parallelism; each partition is an ordered, immutable log; more partitions = more consumer parallelism but more overhead.",
    },
    "scaling/partitioning.json": {
        "basics":       "Partitioning (sharding) horizontally splits a table across multiple nodes; each partition owns a disjoint subset of rows determined by a partition key.",
        "categorical":  "List partitioning assigns rows to partitions based on a discrete set of values (e.g., country code); useful when data naturally clusters by a small set of categories.",
        "design":       "Partition key design: choose a key with high cardinality and even distribution to avoid hot partitions; avoid keys that monotonically increase (e.g., timestamp).",
        "maintenance":  "Partition maintenance: adding a partition is cheap; splitting an existing partition requires data migration; plan for growth upfront.",
        "parallelism":  "Partitioned tables enable parallel query execution: each partition is scanned independently and results merged, reducing query time proportionally.",
    },
    "scaling/rabbitmq.json": {
        "acknowledgement": "Consumer acks confirm processing completion; unacked messages requeue after the consumer disconnects; `basic_reject(requeue=False)` moves them to the DLX.",
        "durability":      "Durable queues and persistent messages survive broker restarts; non-durable queues are lost on restart—always use durable for production workloads.",
        "expiry":          "Message TTL (`x-message-ttl`) and queue TTL (`x-expires`) auto-expire messages or queues after a set millisecond duration.",
        "persistence":     "Persistent messages are written to disk before the broker acks the publisher; combine with publisher confirms for end-to-end durability.",
        "priority":        "`x-max-priority` (1–255) on a queue enables per-message priority; higher-priority messages are delivered first but add sorting overhead.",
        "scaling":         "Scale RabbitMQ horizontally with a cluster of nodes; use quorum queues for replication and automatic leader election on node failure.",
    },
    "scaling/sharding.json": {
        "basics":      "Database sharding distributes rows across multiple DB instances by a shard key; each shard handles a subset of the data, scaling write throughput.",
        "comparison":  "Sharding vs partitioning: both split data; partitioning is within one DB instance, sharding is across multiple instances (different hosts/clusters).",
        "mysql":       "MySQL sharding: use ProxySQL or Vitess to route queries to the correct shard; Vitess adds automatic re-sharding and connection pooling.",
        "operations":  "Sharding complications: cross-shard joins require scatter-gather, distributed transactions need 2PC, and re-sharding requires data migration.",
        "postgresql":  "PostgreSQL sharding: use Citus extension (columnar + distributed tables) or declarative partitioning with postgres_fdw for cross-server queries.",
        "vitess":      "Vitess is a database clustering system for MySQL that adds horizontal sharding, connection pooling, and query routing without application changes.",
        "vnodes":      "Virtual nodes (vnodes): consistent hashing divides the ring into many small virtual tokens; each physical node owns several vnodes, making rebalancing smoother.",
    },

    # ── SECURITY ─────────────────────────────────────────────────────────────
    "security/security-fundamentals.json": {
        "authorisation":  "Authorisation (authz) determines what an authenticated user is allowed to do; implement with RBAC (role-based) or ABAC (attribute-based) access control.",
        "defense":        "Defence-in-depth: layer security controls so that a single failure doesn't compromise the whole system (network firewall + WAF + app validation + encryption).",
        "path-traversal": "Path traversal attacks use `../` sequences in filenames to escape the intended directory; always canonicalise and validate paths with `Path.resolve()` and prefix checks.",
        "pii":            "PII (Personally Identifiable Information) handling: encrypt at rest, redact in logs, apply data minimisation (collect only what you need), and honour deletion requests.",
    },

    # ── SYSTEM-DESIGN ────────────────────────────────────────────────────────
    "system-design/api-design-patterns.json": {
        "best-practices": "API best practices: use nouns not verbs in REST paths, version the API, return meaningful HTTP status codes, document with OpenAPI, and rate-limit all endpoints.",
        "database":       "API-to-database patterns: use pagination (cursor or offset) to avoid full-table scans, add DB indexes on filter columns, and cache frequent read-heavy endpoints.",
    },
    "system-design/caching-advanced.json": {
        "complexity": "Cache coherence complexity grows with the number of layers; each layer introduces its own TTL, invalidation delay, and stale-read window—document these SLAs explicitly.",
    },
    "system-design/data-structures-advanced.json": {
        "comparison":        "HyperLogLog vs exact counting: HLL uses ~12 KB for cardinality estimates with 0.81% error; exact counting requires O(n) memory but is always accurate.",
        "complexity":        "Space-time complexity of advanced structures: Bloom filter O(m) space and O(k) per query (k = hash functions); skip list O(n) space and O(log n) expected operations.",
        "implementation":    "Bloom filter implementation: m-bit array, k independent hash functions; insert hashes to k positions; query returns false-positive if all k bits set, never false-negative.",
        "matrix":            "Sparse matrix representations: COO (coordinate list), CSR (compressed sparse row), CSC (compressed sparse column); choose based on whether you traverse rows or columns.",
        "space":             "Space complexity of a data structure is the extra memory it needs beyond the input; O(1) extra space means the algorithm is in-place.",
        "space-complexity":  "Analyse space complexity separately from time; a recursive algorithm may be O(n) time but also O(n) space due to the call stack.",
    },
    "system-design/database-internals.json": {
        "checkpoint":       "A checkpoint in PostgreSQL/MySQL flushes dirty buffer pages from RAM to disk and records the position in the WAL so recovery can start from there.",
        "comparison":       "B+ tree vs LSM tree: B+ tree has better random reads (O(log n)); LSM tree has better write throughput (sequential writes) at the cost of read amplification.",
        "complexity":       "B+ tree operations: O(log n) search/insert/delete where n is the number of records; page size is tuned for disk block size (typically 4–16 KB).",
        "covering":         "A covering index includes all columns needed by a query in the index itself; the engine never needs to touch the main table (index-only scan).",
        "include":          "`CREATE INDEX idx ON t (a) INCLUDE (b, c)` adds b and c as non-key columns to make the index covering for queries that filter on a and select b, c.",
        "innodb":           "InnoDB stores rows in a clustered B+ tree keyed by the primary key; all secondary indexes store the primary key value as a pointer to locate the full row.",
        "monitoring":       "Monitor DB internals: track page hit ratio (buffer_pool / total_reads), long-running queries (`pg_stat_activity`), and lock waits (`pg_locks`).",
        "shared-buffers":   "`shared_buffers` in PostgreSQL is the DB page cache size (default 128 MB, recommended 25% of RAM); increasing it reduces disk I/O for hot data.",
        "storage":          "Storage engines differ on write path: InnoDB uses a redo log + buffer pool; RocksDB uses a memtable → SSTable → compaction pipeline.",
    },
    "system-design/distributed-systems.json": {
        "lww":         "Last-Write-Wins (LWW) conflict resolution keeps the write with the highest timestamp; fast but risks data loss if clocks diverge—use vector clocks for correctness.",
        "protocols":   "Consensus protocols: Paxos (theoretical foundation), Raft (understandable + production-proven), PBFT (byzantine fault tolerant, used in blockchains).",
        "replication": "Replication strategies: single-leader (strong consistency, SPOF), multi-leader (lower latency, conflict risk), leaderless/quorum (Dynamo-style availability).",
        "safety":      "Safety in distributed systems means the system never returns an incorrect result; liveness means it eventually returns a result—CAP forces a trade-off under partition.",
        "sharding":    "Consistent hashing distributes data across shards by mapping both keys and shards onto a ring; adding/removing a shard only rebalances a 1/n fraction of keys.",
        "split-brain": "Split-brain occurs when a network partition makes both sides believe they are the primary; prevent with quorum-based leader election (odd number of nodes).",
    },
    "system-design/event-driven-architecture.json": {
        "decoupling":    "Event-driven decoupling: producers publish events without knowing consumers; consumers subscribe to event types independently—both sides evolve without coordination.",
        "dlq":           "Dead Letter Queue (DLQ): messages that fail processing N times are moved to the DLQ for inspection; prevents poison pills from blocking the main queue forever.",
        "fundamentals":  "Event-driven architecture uses events (immutable records of things that happened) as the primary integration mechanism between services.",
        "idempotency":   "Event consumers must be idempotent: receiving the same event twice produces the same result; use an event-ID deduplication store to detect replays.",
        "reliability":   "At-least-once delivery (Kafka, SQS) guarantees every event is delivered but may duplicate; exactly-once requires distributed transactions or idempotent consumers.",
    },
    "system-design/microservices-patterns.json": {
        "bff":      "Backend-For-Frontend (BFF): each client type (mobile, web, IoT) has its own API gateway that aggregates microservice calls into a client-optimised payload.",
        "security": "Microservice security: mTLS between services for transport encryption + service identity, API gateway for authn/authz at the edge, secrets management with Vault.",
    },
    "system-design/observability.json": {
        "cardinality":  "Cardinality is the number of unique label combinations in a metric; high cardinality (e.g., per-user labels) causes metric store explosion—keep label spaces small.",
        "performance":  "Observability performance cost: traces add ~1-5% latency overhead; sample at < 100% in production; tail-based sampling captures slow/error traces preferentially.",
        "policy":       "Retention policy: keep high-resolution metrics for 15 days, downsampled for 1 year; raw traces for 7 days; logs for 30–90 days based on compliance requirements.",
        "security":     "Security in observability: scrub PII from logs/traces before storage, use mTLS on metrics endpoints, and restrict dashboard access with RBAC.",
    },
    "system-design/system-design-fundamentals.json": {
        "back-of-envelope":   "Back-of-envelope estimation: estimate DAU × actions/day / 86400 = QPS; multiply by request size for bandwidth; divide by server capacity for server count.",
        "cap-theorem":        "CAP theorem: a distributed system can guarantee at most two of Consistency (all nodes see the same data), Availability (every request gets a response), and Partition tolerance (survives network splits).",
        "consistent-hashing": "Consistent hashing maps both keys and servers to a ring; adding/removing a server only rebalances ~1/n keys; virtual nodes improve load distribution.",
        "decoupling":         "Decoupling patterns: async messaging (queue), event stream (Kafka), strangler fig (gradual replacement), and API gateway (single entry point).",
        "encoding":           "Serialisation formats: JSON (human-readable, verbose), Protocol Buffers (binary, schema-enforced, fast), MessagePack (compact JSON), Avro (schema registry friendly).",
        "performance":        "Performance at scale: read replicas for read-heavy workloads, CDN for static assets, connection pooling to avoid DB exhaustion, edge caching for global reach.",
    },

    # ── TYPESCRIPT ───────────────────────────────────────────────────────────
    "typescript/ts-advanced-types.json": {
        "limitations": "Limitations of conditional types: they can be slow to evaluate for deeply nested conditions; `infer` only works inside `extends` clauses and infers from one position at a time.",
        "tuple":       "Tuple types in TS: `[string, number]` is a fixed-length array with known element types; variadic tuples `[...T, ...U]` concatenate tuple types.",
    },
    "typescript/ts-decorators.json": {
        "dependency-injection": "Decorators power DI in Angular and NestJS: `@Injectable()` marks a class as injectable, and the container reads `design:paramtypes` metadata to wire dependencies.",
        "memoization":          "A memoize decorator wraps a method to cache its return value on the first call and return the cached value for identical arguments on subsequent calls.",
        "stacking":             "Stacking decorators: decorators apply bottom-to-top (innermost first for composition); order matters if decorators depend on each other's side-effects.",
        "targets":              "Decorator targets: class decorator (whole class), method decorator (single method), accessor decorator (getter/setter), property decorator, parameter decorator.",
        "tc39":                 "TC39 Stage 3 decorators (ECMAScript proposal) have different semantics from TypeScript's legacy `experimentalDecorators`; Angular/NestJS still use the legacy form.",
    },
    "typescript/ts-fundamentals.json": {
        "arrays":          "Array types: `string[]` or `Array<string>`; tuple types `[string, number]` for fixed-length mixed arrays; readonly arrays with `ReadonlyArray<T>` or `readonly T[]`.",
        "control-flow":    "TypeScript's control-flow analysis narrows types inside `if`/`switch` blocks; after `if (x !== null)` the type of x excludes `null` in the true branch.",
        "exhaustiveness":  "Exhaustiveness checking with `never`: add a default case that assigns the switch value to `never`; if you miss a case, TypeScript reports a type error.",
        "gotcha":          "Type widening gotcha: `const x = 'hello'` infers literal type `'hello'`; `let x = 'hello'` widens to `string`. Use `as const` to preserve the literal.",
        "widening":        "Widening: TypeScript broadens literal types to their base type when a value is mutable; use `as const` or an explicit literal type to prevent widening.",
    },
    "typescript/ts-generics.json": {
        "explicit-args":       "Explicit type arguments: `identity<string>('hello')` forces the generic; usually TypeScript infers them, but explicit args improve readability for complex types.",
        "inference":           "Generic inference: TypeScript infers T from arguments at the call site; if inference gives too wide a type, add a constraint `<T extends SomeBase>` to narrow it.",
        "intersection":        "Intersection type `A & B` requires a value to satisfy both A and B simultaneously; used to merge multiple constraints into one type variable bound.",
        "structural-typing":   "TypeScript uses structural (duck) typing: if a type has all the required properties, it satisfies the interface—no explicit `implements` keyword needed.",
        "tuples":              "Generic tuple manipulation: `type Head<T extends unknown[]> = T extends [infer H, ...unknown[]] ? H : never` extracts the first element type of a tuple.",
    },
    "typescript/ts-interfaces-types.json": {
        "comparison":   "Interface vs type alias: interfaces are extendable and can be merged via declaration merging; type aliases support unions and primitives; prefer `interface` for public APIs.",
        "immutability": "`Readonly<T>` marks all properties as `readonly`; `ReadonlyArray<T>` prevents mutation; `as const` makes an entire literal object deeply readonly.",
    },
    "typescript/ts-modules.json": {
        "patterns": "Module patterns: default export for the primary export, named exports for utilities; avoid circular imports; use barrel files (`index.ts`) to re-export a package's public API.",
    },
    "typescript/ts-tsconfig.json": {
        "inheritance":    "`extends` in tsconfig.json inherits settings from a base config; monorepos use a root `tsconfig.base.json` that per-package configs extend and specialise.",
        "jsx":            "`\"jsx\": \"react-jsx\"` uses the JSX automatic runtime (no `import React` needed); `\"react\"` requires explicit imports; `\"preserve\"` passes JSX through for another tool.",
        "skiplibcheck":   "`skipLibCheck: true` skips type-checking `.d.ts` declaration files; speeds up builds and avoids errors from third-party types—reasonable for most projects.",
    },
    "typescript/ts-utility-types.json": {
        "async":           "`Awaited<T>` recursively unwraps Promise types: `Awaited<Promise<string>>` → `string`; essential for typing the resolved value of async functions.",
        "comparison":      "Comparison: `Partial<T>` makes all props optional; `Required<T>` removes optional; `Pick<T, K>` keeps named keys; `Omit<T, K>` drops them.",
        "indexed-access":  "Indexed access type: `T[K]` extracts the type of property K from T; `Person['age']` returns `number`; `Person[keyof Person]` returns the union of all value types.",
        "patterns":        "Common patterns: `ReturnType<typeof fn>` captures a function's return type; `Parameters<typeof fn>` captures its parameter tuple; `InstanceType<typeof Cls>` captures class instance type.",
        "tuples":          "Variadic tuple type: `type Concat<T extends unknown[], U extends unknown[]> = [...T, ...U]`; enables type-safe argument forwarding and pipeline composition.",
    },
}


def _append_section(guide: str, section_blurbs: dict[str, str]) -> str:
    """Append a 'Deeper Concepts & Quick-Reference' section to a guide."""
    header = "\n\n---\n\n## Deeper Concepts & Quick-Reference\n\n"
    header += ("The following concepts appear in quizzes, labs, or projects. "
               "Everything below can be understood from the guide above — "
               "you do not need external material to answer questions about these topics.\n\n")
    body = ""
    for concept, blurb in sorted(section_blurbs.items()):
        # Use the concept name as a bold heading, then the blurb
        body += f"**{concept.replace('-', ' ').replace('_', ' ').title()}** — {blurb}\n\n"
    # Don't add if already present (idempotent)
    if "## Deeper Concepts & Quick-Reference" in guide:
        # Replace the old section body with a fresh one
        idx = guide.index("## Deeper Concepts & Quick-Reference")
        guide = guide[:idx - 4]  # remove prior "---\n\n" too
    return guide + header + body.rstrip()


def needs_section(guide: str, blurbs: dict[str, str]) -> bool:
    """Return True if any concept in blurbs is not already discussed in guide."""
    guide_lc = guide.lower()
    for concept in blurbs:
        # Check concept itself and its parts
        parts = [p for p in re.split(r'[-_]', concept) if len(p) > 2]
        already = any(p in guide_lc for p in parts)
        if not already:
            return True
    return False


def main() -> None:
    patched = 0
    skipped = 0
    for rel_path, blurbs in PATCHES.items():
        fp = ROOT / rel_path
        if not fp.exists():
            print(f"  MISSING: {rel_path}")
            continue
        data = json.loads(fp.read_text(encoding='utf-8'))
        guide = data.get('guide', '')
        if not guide:
            skipped += 1
            continue
        if not needs_section(guide, blurbs):
            skipped += 1
            print(f"  SKIP (already covered): {rel_path}")
            continue
        data['guide'] = _append_section(guide, blurbs)
        fp.write_text(json.dumps(data, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')
        patched += 1
        print(f"  PATCHED: {rel_path}")
    print(f"\nDone: {patched} patched, {skipped} skipped.")


if __name__ == '__main__':
    main()

