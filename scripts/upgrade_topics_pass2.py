#!/usr/bin/env python3
"""
upgrade_topics_pass2.py  — handles the 24 remaining issues after pass 1.
- Adds question upgrades for networking/rpc.json
- Adds project upgrades for all thin-project DSA/Java/TS topics
- Expands thin finance and AI guides
"""

import json
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')


QUESTION_UPGRADES = {
    "networking/rpc.json": [
        {"id":"rpc-q21","type":"order",
         "prompt":"Order the steps to define and call a gRPC service end-to-end:",
         "items":["Generate client/server stubs from the .proto file","Run the gRPC server","Write the .proto service definition","Write a client that calls a stub method"],
         "correctOrder":[2,0,1,3],
         "explanation":"Define contract in .proto → generate stubs → implement + run server → client calls stub method.","tags":["design"]},
        {"id":"rpc-q22","type":"fillBlank",
         "prompt":"The Protobuf field that allows adding new fields without breaking existing clients is identified by a unique ___.","accepted":["field number","field tag","tag number","number"],"explanation":"Protobuf uses field numbers (not names) in the wire format; adding a new field with a new number is backward-compatible because old clients ignore unknown field numbers.","tags":["versioning"]},
        {"id":"rpc-q23","type":"match",
         "prompt":"Match each gRPC streaming type to its pattern:",
         "left":["Unary","Server streaming","Client streaming","Bidirectional streaming"],
         "right":["Both sides stream simultaneously (chat, gaming)","Client sends one request, receives stream of responses","Single request → single response","Client streams requests, server replies once (e.g. file upload)"],
         "pairs":[[0,2],[1,1],[2,3],[3,0]],"explanation":"Unary=1:1; server-stream=1:many; client-stream=many:1; bidirectional=many:many.","tags":["design","http2"]},
        {"id":"rpc-q24","type":"multi",
         "prompt":"Which are advantages of gRPC over REST+JSON? (Select all that apply)",
         "choices":["Binary Protobuf encoding is smaller and faster than JSON","HTTP/2 multiplexing eliminates head-of-line blocking","Native browser support without grpc-web","Bidirectional streaming is built in","Human-readable payloads without tooling"],
         "answerIndexes":[0,1,3],"explanation":"gRPC wins on encoding efficiency, HTTP/2 multiplexing, and streaming. Browser support requires grpc-web; payloads are binary (not human-readable without grpcurl/reflection).","tags":["limitations","http2"]},
        {"id":"rpc-q25","type":"codeOutput",
         "prompt":"What does this Protobuf definition specify?",
         "code":"service OrderService {\n  rpc PlaceOrder (OrderRequest) returns (OrderResponse);\n  rpc TrackOrder (TrackRequest) returns (stream TrackUpdate);\n}","choices":["Two unary RPC methods","One unary method and one server-streaming method","Two bidirectional streaming methods","One client-streaming and one unary method"],"answerIndex":1,"explanation":"PlaceOrder returns a single OrderResponse (unary). TrackOrder returns `stream TrackUpdate` — a server-side stream of updates. Two different patterns in the same service.","tags":["design","http2"]},
    ],
}

PROJECT_UPGRADES = {
    "advanced/sql-advanced.json": {
        "brief": "## Project: Optimise a Slow Reporting Query\n\nYou have a PostgreSQL reporting query that joins `orders`, `order_items`, and `products` and runs an aggregation — it takes 8 seconds on 10M rows.\n\n**Your task:** Analyse the query, identify the bottlenecks using EXPLAIN ANALYZE, and propose a comprehensive optimisation plan. Include window functions where appropriate and document the expected performance impact of each change.",
        "checklist": [
            {"id":"proj-sqla-1","text":"Ran EXPLAIN ANALYZE and identified the bottleneck (Seq Scan vs Index Scan, Rows Removed by Filter, Sort)","weight":20},
            {"id":"proj-sqla-2","text":"Added appropriate indexes (covering index, partial index) with justification for each","weight":20},
            {"id":"proj-sqla-3","text":"Rewrote the aggregation using window functions (RANK/DENSE_RANK/SUM OVER) and explained the benefit","weight":25},
            {"id":"proj-sqla-4","text":"Used a WITH (CTE) or MATERIALIZED CTE to avoid re-scanning the same subquery","weight":20},
            {"id":"proj-sqla-5","text":"Estimated the expected query time reduction and trade-off of each optimisation (index write overhead, CTE materialisation cost)","weight":15},
        ],
        "hints": ["Start with EXPLAIN ANALYZE — the plan shows exactly where time is lost.",
                  "A covering index includes all columns the query reads so the DB never touches the main table.",
                  "Window functions can replace self-JOINs; RANK() partitioned by category replaces GROUP BY + correlated subquery."]
    },
    "dsa-java/dsa-java-arrays.json": {
        "brief": "## Project: Implement a Space-Efficient Sliding Window Max\n\nSolve the **Sliding Window Maximum** problem: given an array and a window size k, return the maximum in each position of the sliding window in O(n) time using a monotonic deque.\n\nWrite `int[] maxSlidingWindow(int[] nums, int k)` with a full solution, trace through `nums=[3,1,3,0,5,3,6,7], k=3`, and write 3 unit tests.",
        "checklist": [
            {"id":"proj-arr-1","text":"Implemented the monotonic deque approach in O(n) time (not O(n*k) brute force)","weight":25},
            {"id":"proj-arr-2","text":"Correctly removes elements from the front when they fall outside the window and from the back when they are smaller than the new element","weight":25},
            {"id":"proj-arr-3","text":"Traced through the example array step by step, showing deque state at each position","weight":25},
            {"id":"proj-arr-4","text":"Wrote unit tests covering: normal case, k=1 (every element), k=array_length (one window)","weight":25},
        ],
        "hints": ["A monotonic deque stores indices, not values — this allows both the out-of-window check and the max lookup.", "The front of the deque is always the index of the current window maximum.","k=1 means every element is its own maximum — verify your edge case handling."]
    },
    "dsa-java/dsa-java-graphs-advanced.json": {
        "brief": "## Project: Dijkstra with a Priority Queue — End-to-End\n\nImplement Dijkstra's shortest-path algorithm for a weighted directed graph. Input: an adjacency list and a source node. Output: shortest distances to all nodes.\n\nTrace through a 5-node example, write the Java implementation with a `PriorityQueue<int[]>`, and add a helper to reconstruct the actual path (not just the distance).",
        "checklist": [
            {"id":"proj-gaadv-1","text":"Implemented Dijkstra using Java's PriorityQueue and achieved O((V+E) log V)","weight":25},
            {"id":"proj-gaadv-2","text":"Correctly handles unreachable nodes (distance stays Integer.MAX_VALUE)","weight":15},
            {"id":"proj-gaadv-3","text":"Added path reconstruction by storing a `prev[]` array during relaxation","weight":30},
            {"id":"proj-gaadv-4","text":"Traced through a 5-node example showing the priority queue state and distance array at each extraction step","weight":30},
        ],
        "hints": ["PriorityQueue<int[]> with `(a, b) -> a[1] - b[1]` gives you a min-heap on distance.", "Path reconstruction: when you relax edge (u → v), store prev[v] = u. Then backtrack from target to source.","For unreachable nodes, output Integer.MAX_VALUE or -1 consistently."]
    },
    "dsa-java/dsa-java-hashing.json": {
        "brief": "## Project: Group Anagrams\n\nSolve **Group Anagrams**: given a list of strings, group all anagrams together. Return a list of groups in any order.\n\nImplement two solutions: (1) sort-based key O(n · m log m), (2) frequency-array key O(n · m). Compare their time/space complexity and write 3 unit tests.",
        "checklist": [
            {"id":"proj-hash-1","text":"Implemented the sort-key approach: sorted each word's chars as the HashMap key","weight":25},
            {"id":"proj-hash-2","text":"Implemented the frequency-array approach: 26-element int[] as key (via Arrays.toString)","weight":25},
            {"id":"proj-hash-3","text":"Correctly compared time/space complexity of both approaches","weight":25},
            {"id":"proj-hash-4","text":"Unit tests: empty input, all same word, no anagrams, mixed groups","weight":25},
        ],
        "hints": ["For the frequency key, Arrays.toString(int[]) gives a stable string representation usable as a map key.","Both solutions are O(n·m) space; the sort approach has an extra log-m factor per word.","Test edge cases: single character words, empty string in input."]
    },
    "dsa-java/dsa-java-heaps.json": {
        "brief": "## Project: Median of a Data Stream\n\nDesign a data structure that supports `addNum(int)` and `findMedian() -> double` in O(log n) and O(1) respectively, using two heaps.\n\nImplement `MedianFinder` in Java, trace through: add 5, 2, 6, then calls to findMedian, add 3, findMedian.",
        "checklist": [
            {"id":"proj-heap-1","text":"Used a max-heap for the lower half and a min-heap for the upper half","weight":25},
            {"id":"proj-heap-2","text":"Correctly balanced the heaps so `|max.size - min.size| <= 1` after each add","weight":30},
            {"id":"proj-heap-3","text":"findMedian returns the top of the larger heap (odd count) or average of both tops (even count)","weight":25},
            {"id":"proj-heap-4","text":"Traced through the example sequence showing both heap states at each step","weight":20},
        ],
        "hints": ["Java's PriorityQueue is a min-heap; negate values to simulate a max-heap.", "After each insert, rebalance: if one heap is 2+ elements larger, move its top to the other.", "Test: even number of elements (median = average of two values), odd (median = single middle value)."]
    },
    "dsa-java/dsa-java-linked-lists.json": {
        "brief": "## Project: Reverse a Linked List in Three Ways\n\nImplement `reverseIterative`, `reverseRecursive`, and `reverseKGroup` (reverse every k nodes) for a singly linked list. Trace each algorithm for input `1->2->3->4->5`.",
        "checklist": [
            {"id":"proj-ll-1","text":"Iterative reverse: correct 3-pointer (prev, curr, next) approach in O(n) time, O(1) space","weight":25},
            {"id":"proj-ll-2","text":"Recursive reverse: correct base case and recursive step with O(n) time and O(n) stack space","weight":25},
            {"id":"proj-ll-3","text":"reverseKGroup: correctly reverses chunks of k nodes, leaves remainder as-is if < k","weight":30},
            {"id":"proj-ll-4","text":"Traced all three algorithms on `1->2->3->4->5` step by step","weight":20},
        ],
        "hints": ["Iterative: temp = curr.next → curr.next = prev → prev = curr → curr = temp.", "For reverseKGroup: first check if k nodes remain; if yes, reverse them and recurse on the rest.","Recursive reverse: base case = null or single node; recursive step reverses the tail, then appends head."]
    },
    "dsa-java/dsa-java-queues.json": {
        "brief": "## Project: Implement a Circular Buffer\n\nDesign a fixed-capacity circular buffer (ring buffer) that supports `enqueue`, `dequeue`, `peek`, `isEmpty`, and `isFull` in O(1). Back it with an array, not Java's ArrayDeque.\n\nAdd a trace for capacity=3: enqueue A, B, C, dequeue, enqueue D, show the internal array state at each step.",
        "checklist": [
            {"id":"proj-q-1","text":"Implemented using a fixed-size array with head and tail indices (modulo capacity)","weight":25},
            {"id":"proj-q-2","text":"Correctly distinguishes full from empty without wasting a slot (use a size counter or mark approach)","weight":25},
            {"id":"proj-q-3","text":"All five operations (enqueue/dequeue/peek/isEmpty/isFull) are O(1) and handle edge cases","weight":30},
            {"id":"proj-q-4","text":"Traced the example showing head, tail, and array state at each step","weight":20},
        ],
        "hints": ["Use a `size` counter to distinguish full (size==capacity) from empty (size==0) without ambiguity.", "Wrap indices with: `tail = (tail + 1) % capacity`.", "Test: enqueue to full (should reject or throw), dequeue from empty (should throw), wrap-around."]
    },
    "dsa-java/dsa-java-stacks.json": {
        "brief": "## Project: Evaluate a Postfix Expression\n\nWrite a postfix (Reverse Polish Notation) evaluator. Trace the evaluation of `3 4 + 2 * 7 /`. Then implement a full infix-to-postfix converter using a stack and evaluate the result.\n\nHandle operators: `+ - * /` and single/multi digit integers.",
        "checklist": [
            {"id":"proj-stk-1","text":"Postfix evaluator correctly implemented: numbers pushed, operators pop two, apply, push result","weight":25},
            {"id":"proj-stk-2","text":"Traced `3 4 + 2 * 7 /` step by step showing stack state and final result (=2)","weight":25},
            {"id":"proj-stk-3","text":"Infix-to-postfix converter handles operator precedence (* / before + -) and parentheses","weight":30},
            {"id":"proj-stk-4","text":"End-to-end test: convert `(3+4)*2/7` to postfix then evaluate to get 2","weight":20},
        ],
        "hints": ["Postfix evaluation is simpler: no precedence rules — just follow the algorithm.", "Infix-to-postfix: Shunting-yard algorithm; precendence: * and / = 2, + and - = 1.", "After processing all tokens, pop remaining operators from the operator stack."]
    },
    "dsa-java/dsa-java-strings.json": {
        "brief": "## Project: Minimum Window Substring\n\nFind the minimum-length window in string `s` that contains all characters of string `t`. Solve it in O(n) using a sliding window + frequency map.\n\nTrace through `s='ADOBECODEBANC'`, `t='ABC'`. Explain why brute force is O(n² × m) and how the sliding window achieves O(n).",
        "checklist": [
            {"id":"proj-str-1","text":"Implemented using two HashMap frequency counters and a `have/need` control variable","weight":30},
            {"id":"proj-str-2","text":"Correctly shrinks the window from the left only when all chars of t are satisfied","weight":25},
            {"id":"proj-str-3","text":"Traced `s='ADOBECODEBANC', t='ABC'` showing window boundaries and result","weight":25},
            {"id":"proj-str-4","text":"Explained the brute-force O(n²) approach and why sliding window is O(n)","weight":20},
        ],
        "hints": ["`have` tracks how many chars in t have been satisfied; when `have == need` the window is valid.", "Shrink left while the window is valid, update the answer, then expand right.", "Handle empty t and no valid window (return empty string)."]
    },
    "dsa-java/dsa-java-trees.json": {
        "brief": "## Project: Validate and Balance a BST\n\nImplement two operations: (1) `isValidBST(root)` — validate that a binary tree satisfies BST property, (2) `sortedArrayToBST(int[] nums)` — construct a height-balanced BST from a sorted array.\n\nTrace both on a 7-node example. Explain why checking `left.val < root.val < right.val` is insufficient for `isValidBST`.",
        "checklist": [
            {"id":"proj-tree-1","text":"isValidBST uses min/max bounds propagation (not just parent comparison) and handles duplicates correctly","weight":30},
            {"id":"proj-tree-2","text":"Explained why local parent comparison fails (e.g. right subtree contains a value less than a grandparent)","weight":20},
            {"id":"proj-tree-3","text":"sortedArrayToBST picks the middle element as root recursively, producing a balanced tree","weight":30},
            {"id":"proj-tree-4","text":"Traced both algorithms on a 7-element example showing the tree structure at each step","weight":20},
        ],
        "hints": ["isValidBST: pass (min, max) bounds down the tree; every node must satisfy min < node.val < max.", "For sortedArrayToBST: mid = (lo + hi) / 2 as root; recurse on [lo, mid-1] (left) and [mid+1, hi] (right).","Local-only check fails: `[5, [4, null, 6], null]` looks valid locally but 6 > 5 (the root), violating BST property."]
    },
    "java/java-multithreading.json": {
        "brief": "## Project: Thread-Safe Bounded Queue\n\nImplement a thread-safe bounded blocking queue in Java (`BoundedQueue<T>`) that supports `put(T)` (blocks when full) and `take() → T` (blocks when empty). Use `synchronized`, `wait()`, and `notifyAll()`.\n\nTest it with a producer-consumer scenario: 2 producer threads, 3 consumer threads, capacity=5.",
        "checklist": [
            {"id":"proj-java-mt-1","text":"Implemented put() with synchronized block: waits while full, enqueues, calls notifyAll","weight":25},
            {"id":"proj-java-mt-2","text":"Implemented take() with synchronized block: waits while empty, dequeues, calls notifyAll","weight":25},
            {"id":"proj-java-mt-3","text":"Used while (not if) loop on wait() to guard against spurious wakeups","weight":20},
            {"id":"proj-java-mt-4","text":"Described the producer-consumer test setup and what would happen without synchronisation (race conditions, lost updates)","weight":30},
        ],
        "hints": ["Always wait() inside a while loop: `while (queue.isFull()) wait();` guards against spurious wakeups.", "notifyAll wakes all waiting threads; use notify() only if exactly one waiter should run (risky).", "Show the race condition that occurs without synchronisation: two producers could both see `isFull()=false` and over-fill."]
    },
    "typescript/ts-advanced-types.json": {
        "brief": "## Project: Build a Type-Safe Event System\n\nDesign a fully type-safe event emitter in TypeScript where calling `emit('userLoggedIn', { userId: 1 })` with a wrong payload shape is a compile-time error.\n\nUse mapped types, conditional types, and proper generics. Show how `Extract` and `Exclude` utility types aid the implementation.",
        "checklist": [
            {"id":"proj-ts-adv-1","text":"Defined an event map interface `EventMap { [eventName: string]: unknown }` that callers extend","weight":20},
            {"id":"proj-ts-adv-2","text":"Used `K extends keyof EventMap` to constrain emit/on so argument types are inferred from the map","weight":25},
            {"id":"proj-ts-adv-3","text":"Demonstrated a compile-time error when emitting with the wrong payload type","weight":25},
            {"id":"proj-ts-adv-4","text":"Used `Extract<K, string>` or a conditional type to filter the event key type and explained why","weight":30},
        ],
        "hints": ["The key insight: `emit<K extends keyof T>(event: K, payload: T[K])` — payload type is automatically inferred from the map.", "Extract<T, U> keeps only the members of T that are assignable to U — use it to exclude symbols from string event names.", "TypeScript will error at the call site if the payload doesn't match the declared type in EventMap."]
    },
    "typescript/ts-interfaces-types.json": {
        "brief": "## Project: Design a Type-Safe HTTP Client\n\nCreate a typed HTTP client wrapper where `get<User>('/users/1')` returns `Promise<User>` and calling it with the wrong type parameter is caught at compile time.\n\nDemonstrate interface extension, discriminated unions (for API success/error responses), and Readonly<T> to prevent mutation of fetched data.",
        "checklist": [
            {"id":"proj-ts-int-1","text":"Defined `ApiResponse<T>` as a discriminated union: `{ ok: true; data: T } | { ok: false; error: string }`","weight":25},
            {"id":"proj-ts-int-2","text":"HTTP client method `get<T>(url: string): Promise<ApiResponse<T>>` correctly typed","weight":25},
            {"id":"proj-ts-int-3","text":"Narrowed the union in calling code: after checking `resp.ok`, TypeScript knows `resp.data` is available","weight":25},
            {"id":"proj-ts-int-4","text":"Applied `Readonly<User>` to the fetched user to prevent accidental mutation of cached data","weight":25},
        ],
        "hints": ["Discriminated unions narrow on the `ok` literal: inside `if (resp.ok)` TypeScript knows `data` exists.", "The generic `<T>` flows through: `get<User>` makes `data` typed as `User` — no casting needed.", "Readonly<T> makes every property readonly at compile time; real enforcement requires Object.freeze at runtime."]
    },
}

GUIDE_EXPANSIONS = {
    "ai/ai-safety-alignment.json": """

---

## Core AI Safety Concepts

### Constitutional AI (CAI)

Constitutional AI trains a model to evaluate its own outputs against a written set of principles:

1. **SFT phase** — supervised fine-tuning on helpful responses
2. **CAI critique phase** — model critiques its responses against the constitution
3. **RL phase** — model is reinforced for outputs that satisfy the constitution

**Example constitution principle:** "Choose the response that is least likely to contain information that could be used for bioweapons development."

### RLHF (Reinforcement Learning from Human Feedback)

```
Step 1 — Supervised Fine-Tuning (SFT)
  Prompt → Human-written ideal response
  Train base model on these examples

Step 2 — Reward Model Training
  Prompt + ResponseA vs ResponseB → Human preference
  Train reward model to predict human preference score

Step 3 — RL Optimisation (PPO)
  Policy (LLM) generates response
  Reward model scores it
  PPO updates policy to maximise reward
```

### Capability vs Alignment Evaluation

| Measure | Purpose | Example Benchmarks |
|---|---|---|
| Capability | What can the model do? | MMLU, HumanEval, ARC |
| Alignment | Does it do the right thing? | ToxiGen, TruthfulQA, BBQ bias |
| Safety | Can it be misused? | Red-teaming, jailbreak resistance |

### Human-In-The-Loop (HITL)

HITL workflows require a human to approve high-stakes AI outputs before execution:
- **Agentic tasks**: "Delete all files older than 30 days" — human approves before execution
- **Medical/legal advice**: AI drafts, human reviews and signs off
- **Content moderation**: Model flags, human makes final call on borderline cases

### Key Safety Mitigations

```
Input guardrails:   Detect and refuse harmful requests
Output filters:     Scan completions for policy violations
Rate limiting:      Prevent automated abuse
Audit logging:      Every request/response stored for review
Content policies:   Written rules that define acceptable use
```

""",

    "ai/multimodal-models.json": """

---

## Multimodal Architecture Deep Dive

### How Vision-Language Models Work

```
Image → Vision Encoder (CLIP/ViT) → Image embeddings
                                         ↓
Text  → Text Tokenizer  → Text embeddings
                                         ↓
                           Fusion layer (cross-attention)
                                         ↓
                              LLM decoder → text output
```

**GPT-4o approach:** Image patches are tokenised and interleaved directly with text tokens in the same sequence. The model sees `[image tokens][text tokens]` as one unified sequence.

### Key Multimodal Capabilities

| Capability | Description | Example |
|---|---|---|
| Visual QA | Answer questions about an image | "What text is in this sign?" |
| OCR | Extract text from images | Receipt scanning |
| Image captioning | Describe an image in text | Product description generation |
| Chart analysis | Interpret graphs and tables | "What was revenue in Q3?" |
| Spatial reasoning | Understand object positions | "Is the red box left or right of the blue box?" |

### RAG for Multimodal Systems

Multimodal RAG pipelines:
1. **Embed images** alongside text documents in the vector store
2. **Retrieve** by text query — returned chunks may include images
3. **Pass** retrieved images + text to the multimodal LLM in the prompt
4. **Model** synthesises across both modalities

**Challenge:** Images require CLIP-style embeddings, not standard text embeddings — you need a multimodal embedding model for cross-modal retrieval.

### Hallucination in Vision Models

Common causes of vision hallucinations:
- The model "fills in" plausible but incorrect details not visible in the image
- Training data biases (objects that commonly co-occur get predicted together)
- Low-resolution or ambiguous images

**Mitigations:** Grounding scores, object-detection overlap checks, asking the model to cite which region of the image supports its answer.

### Compliance Considerations

- **Face detection/PII:** Images may contain faces or personally identifiable information — blur or redact before external processing
- **Data residency:** Images sent to cloud Vision APIs must comply with data-sovereignty requirements
- **Copyright:** Training on scraped images raises legal questions; production systems should use licensed datasets

""",

    "dsa-java/dsa-java-searching.json": """

---

## Searching Deep Dive

### Binary Search Generalisations

Binary search works on any monotone predicate, not just sorted arrays:

```java
// Generic binary search: find the leftmost position where predicate is true
int binarySearch(int lo, int hi) {
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (predicate(mid)) hi = mid;   // mid might be the answer
        else              lo = mid + 1; // mid is definitely not
    }
    return lo;  // leftmost true position
}
```

**Examples using this template:**
- First bad version: `predicate(v) = isBad(v)`
- Minimum in rotated array: `predicate(i) = a[i] <= a[hi]`
- Koko eating bananas: `predicate(k) = canFinish(piles, k, h)`
- Allocate minimum pages: `predicate(pages) = feasible(pages, students)`

### Binary Search on a Rotated Sorted Array

```java
int searchRotated(int[] a, int target) {
    int lo = 0, hi = a.length - 1;
    while (lo <= hi) {
        int mid = (lo + hi) / 2;
        if (a[mid] == target) return mid;
        // Left half is sorted
        if (a[lo] <= a[mid]) {
            if (a[lo] <= target && target < a[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {  // Right half is sorted
            if (a[mid] < target && target <= a[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}
```

### Linear Search with a Twist: Floyd's Tortoise and Hare

Find a duplicate in array `[1..n]` in O(n) time and O(1) space by treating values as "next pointers":

```java
int findDuplicate(int[] nums) {
    int slow = nums[0], fast = nums[0];
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);          // phase 1: detect cycle
    slow = nums[0];
    while (slow != fast) {           // phase 2: find entry point
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}
```

### Complexity Comparison

| Algorithm | Time | Space | Requirement |
|---|---|---|---|
| Linear search | O(n) | O(1) | None |
| Binary search | O(log n) | O(1) | Sorted or monotone |
| Hash-based | O(n) avg | O(n) | Hashable keys |
| Interpolation search | O(log log n) avg | O(1) | Uniformly distributed sorted |
| Jump search | O(√n) | O(1) | Sorted |

""",

    "finance/fin-fundamental-analysis.json": """

---

## Fundamental Analysis Deep Dive

### Free Cash Flow (FCF) — The Most Important Metric

```
Free Cash Flow = Operating Cash Flow − Capital Expenditures

              OR

FCF = Net Income + D&A − Change in Working Capital − CapEx
```

**Why FCF matters:** Earnings (net income) can be manipulated through accounting choices. FCF is much harder to fake because it requires actual cash movement.

**FCF Yield** = FCF per share / Stock price — analogous to P/E but cash-based.

### Discounted Cash Flow (DCF) Model

DCF values a company by the present value of its future free cash flows:

```
Intrinsic Value = Σ FCF_t / (1 + WACC)^t   for t = 1..N
               + Terminal Value / (1 + WACC)^N

Terminal Value = FCF_N × (1 + g) / (WACC − g)
  where g = long-term growth rate (~2-3% for mature companies)
```

**WACC** (Weighted Average Cost of Capital) = blended cost of debt + equity.

**DCF sanity checks:**
- Small changes in WACC or g compound to huge value changes — always run sensitivity analysis
- Growth rates above 10% for 10+ years are rarely sustainable — be conservative

### Key Ratios Reference

| Ratio | Formula | Good | Bad |
|---|---|---|---|
| P/E | Price / EPS | < industry avg | Very high = expensive |
| P/B | Price / Book Value | < 1 = potential value | — |
| Debt/Equity | Total Debt / Equity | < 1 for most sectors | > 2 = risky |
| ROE | Net Income / Shareholders' Equity | > 15% | < 8% |
| FCF Yield | FCF per share / Price | > 5% | < 2% = expensive |
| Current Ratio | Current Assets / Current Liabilities | > 1.5 | < 1 = liquidity risk |

### Reading a 10-K (Annual Report)

Key sections to study:
1. **MD&A (Management Discussion & Analysis)** — management's own words on performance and risks
2. **Financial statements** — income statement, balance sheet, cash flow statement
3. **Footnotes** — where the important details and accounting choices hide
4. **Risk factors** — legally required list of everything that could go wrong
5. **Auditor's opinion** — clean vs qualified opinion

""",

    "finance/fin-mutual-funds.json": """

---

## Mutual Funds Deep Dive

### AUM (Assets Under Management)

AUM is the total market value of everything a fund holds. It matters because:
- **Large AUM** (>$10B): hard to move in/out of small-cap stocks without moving the price; often follows the index closely despite active management fees
- **Small AUM** (<$100M): more flexibility in small/mid-caps; risk of fund closure if assets fall further

**AUM ≠ performance.** Some of the best-performing funds are small.

### NFO (New Fund Offer)

When a fund house launches a new scheme, it raises money during the NFO window (like an IPO):
- Units are issued at face value (usually ₹10)
- No track record to evaluate — judge by the fund house's existing schemes
- Be cautious of NFOs with unique/complex mandates — simpler funds with track records are usually better

### NAV and Returns

**NAV (Net Asset Value)** = (Total Assets − Liabilities) / Number of Units

Returns are typically displayed as:
- **Absolute return** for < 1 year: `(Current NAV - Invested NAV) / Invested NAV × 100%`
- **CAGR (Annualised)** for ≥ 1 year: `(Current NAV / Invested NAV)^(1/years) − 1`
- **XIRR** for SIPs: accounts for timing of each instalment using IRR calculation

### SIP vs Lump Sum

```
SIP (Systematic Investment Plan):
  + Rupee cost averaging — buy more units when price is low
  + Removes timing anxiety
  - In steadily rising markets, lump sum often outperforms

Lump Sum:
  + Works well in rising markets (invested earlier = more time)
  - Painful if market drops right after investment
```

For most retail investors, SIP into an index fund is the evidence-backed recommendation.

### Expense Ratio Impact Over 20 Years

```
₹10,000/month SIP, 12% gross return, 20 years:
  0.1% expense ratio (index fund): ~₹99.9 lakh
  1.5% expense ratio (active fund): ~₹88.5 lakh
  2.5% expense ratio (high-cost):  ~₹79.6 lakh

Difference between 0.1% and 2.5% = ₹20 lakh on the same gross return
```

This is why expense ratio is the #1 factor in long-term outcome.

""",

    "finance/fin-options-basics.json": """

---

## Options Deep Dive

### Profit/Loss at Expiry

```
Long Call:
  Max loss = premium paid (option expires worthless below strike)
  Profit = max(0, stock_price − (strike + premium))

Long Put:
  Max loss = premium paid
  Profit = max(0, (strike − premium) − stock_price)

Short Call (naked):
  Max gain = premium received
  Loss = UNLIMITED as stock rises (very risky)

Short Put:
  Max gain = premium received
  Loss = large if stock falls (theoretically limited to strike − premium)
```

### Hedging with Options

**Protective Put** (insurance for a long stock position):
- Own 100 shares of AAPL at $175
- Buy 1 put contract (100 shares), strike $170, expiry 3 months, premium $3/share
- If AAPL falls to $140: put pays $30/share profit, offsetting most loss
- Cost: $300 premium = insurance premium

**Covered Call** (income from a long stock position):
- Own 100 shares of AAPL at $175
- Sell 1 call contract, strike $185, expiry 1 month, premium $2/share
- Receive $200 premium income
- If AAPL rises above $185: shares are called away (capped upside)

### The Greeks Summary

| Greek | Measures | Direction |
|---|---|---|
| Delta | Sensitivity to $1 stock move | Call: 0-1, Put: -1-0 |
| Gamma | Rate of change of delta | Positive for long options |
| Theta | Time decay per day | Negative for long options (hurts buyers, helps sellers) |
| Vega | Sensitivity to 1% volatility change | Positive for long options |
| Rho | Sensitivity to 1% interest rate change | Smaller effect for short-dated options |

### Common Strategies

```
Bull Call Spread: Buy call at lower strike, sell call at higher strike
  — Reduces cost; caps upside; net debit

Bear Put Spread: Buy put at higher strike, sell put at lower strike
  — Reduces cost; caps profit; net debit

Iron Condor: Sell a call spread + sell a put spread simultaneously
  — Profitable when stock stays within a range; defined risk

Straddle: Buy call + put at same strike
  — Profits from large move in either direction
  — Expensive: pays both premiums
```

""",

    "finance/fin-personal-finance.json": """

---

## Personal Finance Deep Dive

### The 50/30/20 Budget Framework

```
After-tax income = 100%
├── 50% Needs:   Rent/mortgage, groceries, utilities, insurance, minimum debt payments
├── 30% Wants:   Dining out, streaming, travel, hobbies, entertainment
└── 20% Savings: Emergency fund, retirement, investments, extra debt repayment
```

**In practice:** Adjust ratios for your situation (high-rent city → reduce wants). The framework is directional, not rigid.

### Emergency Fund

**Goal:** 3-6 months of essential expenses in a liquid, high-yield savings account.

```
Monthly essentials: rent + groceries + utilities + insurance = ₹40,000
Emergency fund target = 3-6 × ₹40,000 = ₹1.2L – ₹2.4L
```

**Why it matters:** Without an emergency fund, any surprise expense forces debt or investment liquidation at the worst possible time.

### Debt Priority: Avalanche vs Snowball

```
Avalanche (mathematically optimal):
  Order debts by interest rate (highest first)
  Pay minimums on all, extra money to the highest-rate debt
  → Minimises total interest paid

Snowball (psychologically effective):
  Order by balance (smallest first)
  Pay off smallest balance first for quick wins
  → Builds momentum; costs slightly more in interest
```

Research shows both work; the best method is the one you'll actually follow.

### Automation for Consistency

```
Pay day (e.g. 1st of month):
  → Auto-transfer 20% to savings/investment account  ← do this FIRST
  → Auto-pay credit card minimum (avoid late fees)
  → Auto-invest in index fund (SIP / dollar-cost averaging)
  → Remaining = spend on needs + wants without guilt
```

**Pay yourself first:** Transfer to savings before you can spend it. This is the single most effective personal finance habit.

### Compound Growth — Long-Term Impact

```
₹5,000/month invested from age 25 vs 35 at 10% CAGR:

Age 25 start (35 years): ₹5,000 × (((1.0083)^420 - 1) / 0.0083) ≈ ₹1.6 crore
Age 35 start (25 years): ₹5,000 × (((1.0083)^300 - 1) / 0.0083) ≈ ₹59 lakh

Starting 10 years earlier = ~2.7× more wealth
```

Time in the market beats timing the market. Start early, automate, don't stop.

""",

    "finance/fin-stock-market-basics.json": """

---

## Stock Market Deep Dive

### Corporate Actions

**Dividend:** Company distributes profits to shareholders.
- Ex-dividend date: own shares BEFORE this date to receive the dividend
- Stock price typically drops by the dividend amount on ex-div date

**Stock Split:** Increases share count, reduces price proportionally (e.g. 2-for-1: 1 share at ₹200 → 2 shares at ₹100).
- Total market cap unchanged
- Purpose: improve liquidity and accessibility for smaller investors

**Share Buyback:** Company repurchases its own shares on the open market.
- Reduces share count → EPS increases → usually positive signal
- Alternative to dividend: more tax-efficient in many jurisdictions

**Rights Issue:** Company offers existing shareholders the right to buy new shares at a discount.
- Dilutes existing shareholding if you don't participate
- Companies raise capital this way to fund expansion

### Diversification in Practice

```
Bad (concentrated):          Good (diversified):
100% in one tech stock       10% in each of 10 sectors
                             30% US, 30% India, 40% international
                             70% equity, 20% bonds, 10% gold
```

Correlation matters: two tech stocks that both fall in a crash are NOT diversified even though there are two of them.

**Key principle:** Assets with low correlation reduce portfolio volatility. Stocks + bonds + real estate + international tend to move differently.

### Risk Management Framework

```
Position sizing:  No single stock > 5-10% of portfolio
Stop-loss:        Define maximum acceptable loss before buying (e.g. -15%)
Rebalancing:      Return to target allocation annually (sell winners, buy laggards)
Liquidity:        Keep 3-6 months expenses in cash, not stocks
```

**Volatility is not risk** — temporary price drops are normal. Real risk is permanent capital loss (company goes bankrupt) or forced selling at a low.

### Market Indices

| Index | Country | Components | What it measures |
|---|---|---|---|
| S&P 500 | USA | 500 large-cap | US large-cap equity market |
| NASDAQ 100 | USA | 100 tech-heavy | US technology sector |
| Nifty 50 | India | 50 large-cap | Indian large-cap equity |
| FTSE 100 | UK | 100 large-cap | UK large-cap equity |
| Nikkei 225 | Japan | 225 stocks | Japanese equity market |

""",

    "finance/fin-technical-analysis.json": """

---

## Technical Analysis Deep Dive

### Candlestick Patterns

Each candlestick shows: Open, High, Low, Close for a time period.

```
Bullish candle (close > open):   Bearish candle (close < open):
       ┃ (upper shadow)                  ┃
       █ (body: open to close)           █
       ┃ (lower shadow)                  ┃
```

**Key single-candle patterns:**
- **Doji:** open ≈ close = indecision/potential reversal
- **Hammer:** small body at top, long lower shadow = bullish reversal signal after downtrend
- **Shooting star:** small body at bottom, long upper shadow = bearish reversal after uptrend

**Multi-candle patterns:**
- **Bullish engulfing:** small red candle followed by large green candle that "engulfs" it
- **Evening star:** green candle + doji + red candle = bearish reversal
- **Three white soldiers:** three consecutive green candles = strong bullish momentum

### Stochastic Oscillator

```
%K = (Close - Lowest Low(14)) / (Highest High(14) - Lowest Low(14)) × 100
%D = 3-period SMA of %K (the "signal line")

Interpretation:
  > 80 = overbought (not necessarily sell — can stay overbought in strong trend)
  < 20 = oversold (not necessarily buy — can stay oversold in strong downtrend)
  %K crosses above %D in oversold territory = buy signal
  %K crosses below %D in overbought territory = sell signal
```

### Volatility Indicators

**ATR (Average True Range):**
```
True Range = max(High-Low, |High-PrevClose|, |Low-PrevClose|)
ATR(14) = 14-period average of True Range
```
ATR measures daily price movement. Used for stop-loss placement: common rule is stop = entry ± 2×ATR.

**Bollinger Bands:**
- Middle band = 20-period SMA
- Upper/lower = SMA ± 2 standard deviations
- Price outside bands = unusual volatility
- Band squeeze (bands narrow) = low volatility, often precedes a breakout

### TA Principles and Limitations

**Principles:**
1. Price discounts everything (all known information is already priced in)
2. Prices move in trends (trend is your friend)
3. History repeats (pattern recognition works because human psychology repeats)

**Limitations:**
- TA is a probability tool, not a guarantee
- Works better on high-volume, liquid markets (easier to manipulate thin markets)
- Self-fulfilling to a degree: if enough traders act on the same signal, the move follows
- Combine with fundamental analysis for best results — don't use TA in isolation

""",
}


def replace_last_n_mcqs(questions, replacements, n=5):
    mcq_indices = [i for i, q in enumerate(questions) if q.get('type') == 'mcq']
    replace_idxs = set(mcq_indices[-n:]) if len(mcq_indices) >= n else set(mcq_indices)
    new_qs = [q for i, q in enumerate(questions) if i not in replace_idxs]
    new_qs.extend(replacements)
    return new_qs


def patch_topic(fp, question_upgrades, project_upgrade, guide_expansion):
    data = json.loads(fp.read_text(encoding='utf-8'))
    changed = False

    if question_upgrades:
        qs = data.get('questions', []) or []
        existing_ids = {q.get('id') for q in qs}
        new_q_ids = {q['id'] for q in question_upgrades}
        if not new_q_ids.issubset(existing_ids):
            data['questions'] = replace_last_n_mcqs(qs, question_upgrades, n=5)
            changed = True

    if project_upgrade:
        proj = data.get('project') or {}
        brief = proj.get('brief', '')
        checklist = proj.get('checklist') or []
        if len(checklist) < 5 or brief.startswith('TODO') or not brief.strip():
            data['project'] = {
                **proj,
                'brief': project_upgrade['brief'],
                'checklist': project_upgrade['checklist'],
                'hints': project_upgrade.get('hints', proj.get('hints', [])),
            }
            changed = True

    if guide_expansion:
        guide = data.get('guide', '')
        if len(guide) < 9000 and guide_expansion.strip()[:40] not in guide:
            data['guide'] = guide + guide_expansion
            changed = True

    if changed:
        fp.write_text(json.dumps(data, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')
    return changed


def main():
    total = patched = 0
    all_keys = set(QUESTION_UPGRADES) | set(PROJECT_UPGRADES) | set(GUIDE_EXPANSIONS)
    for rel in sorted(all_keys):
        fp = ROOT / rel
        if not fp.exists():
            print(f'  MISSING: {rel}')
            continue
        total += 1
        changed = patch_topic(
            fp,
            QUESTION_UPGRADES.get(rel),
            PROJECT_UPGRADES.get(rel),
            GUIDE_EXPANSIONS.get(rel),
        )
        status = 'PATCHED' if changed else 'SKIP'
        print(f'  {status}: {rel}')
        if changed:
            patched += 1

    print(f'\nDone: {patched}/{total} topics upgraded.')


if __name__ == '__main__':
    main()

