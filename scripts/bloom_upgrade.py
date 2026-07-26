#!/usr/bin/env python3
"""
bloom_upgrade.py — Idempotently add Bloom's Understand/Analyze/Evaluate
tiers to all 124 topic JSON files.
"""
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).parent.parent
TOPICS_DIR = ROOT / "src" / "content" / "topics"


# ── helpers ──────────────────────────────────────────────────────────────────

def sa(tid, prompt, sample, criteria_list, explanation, tags):
    """Build a shortAnswer question dict."""
    assert sum(c["weight"] for c in criteria_list) == 100, f"{tid} weights != 100"
    return {
        "id": f"{tid}-sa1",
        "type": "shortAnswer",
        "prompt": prompt,
        "sampleAnswer": sample,
        "criteria": [
            {"id": f"{tid}-sa1-c{i+1}", "concept": c["concept"],
             "keywords": c["keywords"], "weight": c["weight"]}
            for i, c in enumerate(criteria_list)
        ],
        "minWords": 15,
        "explanation": explanation,
        "tags": tags,
    }


def cc(intro, items):
    """Build a CompareCritiqueJson dict."""
    return {"intro": intro, "items": items}


def cc_item(tid, prompt, mode, a_label, a_content, b_label, b_content,
            dimensions, findings, explanation, tags):
    item = {
        "id": f"{tid}-cc1",
        "prompt": prompt,
        "mode": mode,
        "optionA": {"label": a_label, "content": a_content},
        "dimensions": dimensions,
        "expectedFindings": findings,
        "explanation": explanation,
        "tags": tags,
    }
    if b_label:
        item["optionB"] = {"label": b_label, "content": b_content}
    return item


def sj(intro, items):
    """Build a SolutionJudgeJson dict."""
    return {"intro": intro, "items": items}


def sj_item(tid, prompt, candidates, criteria, correct_id, jcriteria,
            explanation, tags):
    assert sum(c["weight"] for c in jcriteria) == 100, f"{tid} sj weights != 100"
    return {
        "id": f"{tid}-sj1",
        "prompt": prompt,
        "candidates": [
            {"id": c["id"], "label": c["label"], "content": c["content"]}
            for c in candidates
        ],
        "criteria": criteria,
        "correctChoiceId": correct_id,
        "requiresJustification": True,
        "justificationCriteria": [
            {"id": f"{tid}-sj1-j{i+1}", "concept": j["concept"],
             "keywords": j["keywords"], "weight": j["weight"]}
            for i, j in enumerate(jcriteria)
        ],
        "explanation": explanation,
        "tags": tags,
    }


# ── Topic data ────────────────────────────────────────────────────────────────
# Each entry: topic_id -> (shortAnswer_question, analyze_json, evaluate_json)

TOPICS = {}

# ════════════════════════════════════════════════════════════════
# DSA JAVA
# ════════════════════════════════════════════════════════════════

# dsa-java-arrays
_t = "dsa-java-arrays"
TOPICS[_t] = (
    sa(_t,
       "Why does array element access run in O(1) time while searching for a value runs in O(n)?",
       "Arrays store elements in contiguous memory. Given a base address and element size, the CPU computes "
       "any index's address as base + index * elementSize — a single arithmetic step regardless of array length, "
       "giving O(1) random access. Searching for a value, however, requires examining elements one by one because "
       "the memory address of a target value is unknown; in the worst case every element is checked, giving O(n).",
       [{"concept": "contiguous memory enables O(1) index calculation", "keywords": ["contiguous", "base address", "index", "arithmetic"], "weight": 40},
        {"concept": "search requires linear scan because value location is unknown", "keywords": ["linear", "scan", "unknown", "worst case", "O(n)"], "weight": 40},
        {"concept": "distinction between access by index vs search by value", "keywords": ["index", "value", "search", "access"], "weight": 20}],
       "O(1) access follows from direct address computation; O(n) search follows from no knowledge of where the target lives.",
       ["arrays", "complexity"]),
    cc("Compare two approaches to the Two-Sum problem — brute force vs HashMap.",
       [cc_item(_t,
                "You need to find two indices in an integer array that sum to a target. Compare brute-force nested loops vs a HashMap approach.",
                "compare",
                "Brute Force O(n²)",
                "// Check every pair\nfor (int i = 0; i < n; i++)\n  for (int j = i+1; j < n; j++)\n    if (nums[i] + nums[j] == target)\n      return new int[]{i, j};\n// Time: O(n²)  Space: O(1)",
                "HashMap O(n)",
                "// Single pass with complement lookup\nMap<Integer,Integer> seen = new HashMap<>();\nfor (int i = 0; i < n; i++) {\n  int complement = target - nums[i];\n  if (seen.containsKey(complement))\n    return new int[]{seen.get(complement), i};\n  seen.put(nums[i], i);\n}\n// Time: O(n)  Space: O(n)",
                ["time complexity", "space complexity", "code simplicity"],
                ["HashMap reduces time from O(n²) to O(n) by trading O(n) space for O(1) complement lookup",
                 "Brute force uses O(1) space but becomes impractical for large n",
                 "HashMap approach makes a single pass; brute force requires nested iteration"],
                "The HashMap approach is the standard interview answer because the time-space trade-off strongly favors it for n > ~1000.",
                ["arrays", "two-sum", "hashmap"])]),
    sj("Evaluate which algorithm is better for finding the maximum subarray sum.",
       [sj_item(_t,
                "An interviewer asks you to find the maximum contiguous subarray sum in an integer array of length n. Which approach do you choose?",
                [{"id": "a", "label": "Brute Force O(n²)",
                  "content": "for (int i=0;i<n;i++) { int sum=0; for(int j=i;j<n;j++) { sum+=nums[j]; max=Math.max(max,sum); } }"},
                 {"id": "b", "label": "Kadane's Algorithm O(n)",
                  "content": "int maxSoFar=nums[0], maxEndingHere=nums[0];\nfor(int i=1;i<n;i++){\n  maxEndingHere=Math.max(nums[i], maxEndingHere+nums[i]);\n  maxSoFar=Math.max(maxSoFar, maxEndingHere);\n}"}],
                ["time complexity", "space complexity", "scalability"],
                "b",
                [{"concept": "Kadane's is O(n) single-pass vs O(n²) brute force", "keywords": ["O(n)", "linear", "single pass", "Kadane"], "weight": 50},
                 {"concept": "O(1) space for Kadane's vs O(1) space for brute — but time dominates", "keywords": ["time", "dominant", "scalability", "large"], "weight": 30},
                 {"concept": "Kadane's relies on the insight: extend or restart subarray", "keywords": ["restart", "extend", "local max", "greedy"], "weight": 20}],
                "Kadane's algorithm is the correct choice: O(n) time and O(1) space vs brute force O(n²) time.",
                ["arrays", "kadane", "max-subarray"])])
)

# dsa-java-strings
_t = "dsa-java-strings"
TOPICS[_t] = (
    sa(_t,
       "Explain why Java String objects are immutable and when you should use StringBuilder instead.",
       "Java String is immutable: once created, its internal char array cannot be changed. Every concatenation with "
       "+ creates a new String object, copying all previous characters — this makes repeated concatenation O(n²) in a loop. "
       "StringBuilder maintains a resizable char buffer and appends in O(1) amortized, making loop-based string construction O(n). "
       "Use StringBuilder whenever you concatenate strings in a loop or build strings incrementally.",
       [{"concept": "String immutability means each + creates a new object", "keywords": ["immutable", "new object", "copy", "concatenation"], "weight": 35},
        {"concept": "repeated + in a loop is O(n²) due to copying", "keywords": ["O(n²)", "loop", "quadratic", "copying"], "weight": 35},
        {"concept": "StringBuilder uses a mutable buffer for O(n) construction", "keywords": ["StringBuilder", "mutable", "buffer", "O(n)", "amortized"], "weight": 30}],
       "Immutability is a design choice for thread-safety and caching hashCode; StringBuilder is the performance workaround.",
       ["strings", "immutability", "stringbuilder"]),
    cc("Critiquing string concatenation inside a loop.",
       [cc_item(_t,
                "A colleague wrote a method that builds a CSV string by concatenating in a for-loop. Critique this approach.",
                "critique",
                "Loop concatenation (bad)",
                'String result = "";\nfor (String s : items) {\n    result += s + ",";\n}\n// n items of average length L\n// Creates n intermediate String objects\n// Total chars copied: L + 2L + 3L + ... = O(n²·L)',
                None, None,
                ["time complexity", "memory allocation", "GC pressure"],
                ["Each += copies all previous characters — O(n²) total work",
                 "Creates n temporary String objects, increasing GC pressure",
                 "StringBuilder.append() amortizes to O(n) total with a single internal buffer",
                 "String.join() or collectors are idiomatic Java alternatives"],
                "Loop += is a classic performance anti-pattern. Replace with StringBuilder or String.join().",
                ["strings", "performance", "stringbuilder"])]),
    sj("Evaluate string search algorithms for pattern matching.",
       [sj_item(_t,
                "You need to find all occurrences of a pattern P (length m) in a text T (length n). Which algorithm do you choose?",
                [{"id": "a", "label": "Brute Force O(n·m)",
                  "content": "for(int i=0;i<=n-m;i++){\n  boolean match=true;\n  for(int j=0;j<m;j++)\n    if(T[i+j]!=P[j]){match=false;break;}\n  if(match) results.add(i);\n}"},
                 {"id": "b", "label": "KMP O(n+m)",
                  "content": "// 1. Build failure function in O(m)\nint[] lps = buildLPS(P);\n// 2. Search in O(n) — never re-examine a character\nint i=0,j=0;\nwhile(i<n){\n  if(T[i]==P[j]){i++;j++;}\n  if(j==m){results.add(i-j);j=lps[j-1];}\n  else if(i<n&&T[i]!=P[j])\n    j=(j!=0)?lps[j-1]:0; else i++;\n}"}],
                ["time complexity", "preprocessing", "worst-case behaviour"],
                "b",
                [{"concept": "KMP is O(n+m) vs brute force O(n·m) worst case", "keywords": ["O(n+m)", "linear", "KMP", "failure function"], "weight": 50},
                 {"concept": "KMP avoids redundant comparisons via the failure function", "keywords": ["failure function", "lps", "skip", "redundant"], "weight": 30},
                 {"concept": "brute force is acceptable for short patterns or one-off searches", "keywords": ["short", "simple", "one-off", "brute"], "weight": 20}],
                "KMP is the standard O(n+m) algorithm; brute force degrades to O(n·m) with adversarial inputs like AAAAAB in AAAAAA...A.",
                ["strings", "kmp", "pattern-matching"])])
)

# dsa-java-linked-lists
_t = "dsa-java-linked-lists"
TOPICS[_t] = (
    sa(_t,
       "What are the key trade-offs between singly linked lists and doubly linked lists?",
       "A singly linked list stores one pointer per node (next), using less memory but requiring O(n) traversal to reach "
       "the predecessor of a node before deletion. A doubly linked list adds a prev pointer, enabling O(1) node deletion "
       "given a reference to the node, and bidirectional traversal, at the cost of double the pointer storage per node. "
       "Use doubly linked for LRU cache or deque operations; singly linked when memory is tight and backward traversal is unnecessary.",
       [{"concept": "singly uses one pointer per node — less memory", "keywords": ["singly", "one pointer", "next", "memory"], "weight": 30},
        {"concept": "doubly enables O(1) deletion given a node reference", "keywords": ["doubly", "prev", "O(1)", "deletion", "reference"], "weight": 40},
        {"concept": "use-case guidance: LRU cache prefers doubly", "keywords": ["LRU", "doubly", "bidirectional", "deque"], "weight": 30}],
       "The extra pointer in a doubly linked list is worth it whenever you need O(1) backward navigation or deletion.",
       ["linked-lists", "singly", "doubly"]),
    cc("Compare deletion strategies in singly vs doubly linked lists.",
       [cc_item(_t,
                "Compare deleting a node (given only a reference to that node) in a singly linked list vs a doubly linked list.",
                "compare",
                "Singly Linked List",
                "// Must find predecessor — O(n)\nNode prev = null, cur = head;\nwhile (cur != null && cur != target) {\n  prev = cur; cur = cur.next;\n}\nif (prev != null) prev.next = cur.next;\n// else target is head",
                "Doubly Linked List",
                "// O(1) — prev pointer available\ntarget.prev.next = target.next;\nif (target.next != null)\n  target.next.prev = target.prev;\n// Done — no traversal needed",
                ["time complexity", "pointer overhead", "use-case fit"],
                ["Singly requires O(n) traversal to find predecessor; doubly is O(1) with prev pointer",
                 "Doubly list costs 1 extra pointer per node (8 bytes on 64-bit JVM)",
                 "HashMap + doubly list is the standard LRU cache structure"],
                "When deletion by node reference is frequent (e.g., LRU eviction), doubly linked list's O(1) deletion justifies the extra pointer.",
                ["linked-lists", "deletion", "complexity"])]),
    sj("Evaluate data structure choices for an LRU cache.",
       [sj_item(_t,
                "You need to implement an O(1) get/put LRU cache. Which underlying structure is best?",
                [{"id": "a", "label": "Array + linear scan",
                  "content": "ArrayList<Entry> cache;\n// get: O(n) linear scan\n// put: O(n) eviction scan\n// Simple but O(n) per operation"},
                 {"id": "b", "label": "HashMap + Doubly Linked List",
                  "content": "Map<K, Node> map = new HashMap<>();\nDoublyLinkedList list; // head=MRU, tail=LRU\n// get: map lookup O(1), move node to head O(1)\n// put: map insert O(1), evict tail O(1)"}],
                ["time complexity", "eviction correctness", "implementation complexity"],
                "b",
                [{"concept": "HashMap gives O(1) key lookup; doubly linked list gives O(1) move-to-front and evict-tail", "keywords": ["O(1)", "hashmap", "doubly", "evict", "move"], "weight": 60},
                 {"concept": "array requires O(n) scan for lookup and eviction", "keywords": ["O(n)", "linear", "scan", "array"], "weight": 25},
                 {"concept": "combined structure is the standard LRU pattern (used in Java LinkedHashMap)", "keywords": ["LinkedHashMap", "standard", "combined", "pattern"], "weight": 15}],
                "HashMap + doubly linked list achieves O(1) for all LRU operations. Java's LinkedHashMap uses this pattern.",
                ["linked-lists", "lru", "hashmap"])])
)

# dsa-java-stacks
_t = "dsa-java-stacks"
TOPICS[_t] = (
    sa(_t,
       "How does the LIFO property of a stack make it suitable for bracket matching?",
       "A stack's Last-In-First-Out property means the most recently pushed item is the first to be popped. "
       "In bracket matching, when you encounter an opening bracket you push it; when you encounter a closing bracket "
       "you check whether the top of the stack is the matching opener — if the brackets are properly nested, the "
       "most recently opened bracket must close first, which is exactly what LIFO ensures. Any mismatch or "
       "leftover items on the stack indicate invalid nesting.",
       [{"concept": "LIFO ensures the most recent opening bracket is checked first", "keywords": ["LIFO", "most recent", "last-in", "first-out", "top"], "weight": 40},
        {"concept": "push on open, pop and match on close", "keywords": ["push", "pop", "open", "close", "match"], "weight": 40},
        {"concept": "leftover stack items or mismatch indicate invalid input", "keywords": ["leftover", "mismatch", "invalid", "empty"], "weight": 20}],
       "LIFO is naturally recursive: the innermost pair closes before outer pairs, just like properly nested brackets.",
       ["stacks", "lifo", "bracket-matching"]),
    cc("Compare array-backed vs LinkedList-backed Stack implementations.",
       [cc_item(_t,
                "Compare implementing a stack with a resizable array (ArrayDeque) vs a LinkedList in Java.",
                "compare",
                "ArrayDeque (array-backed)",
                "Deque<Integer> stack = new ArrayDeque<>();\nstack.push(x);  // amortized O(1)\nstack.pop();    // O(1)\n// Contiguous memory → cache-friendly\n// Occasional O(n) resize copy",
                "LinkedList",
                "Deque<Integer> stack = new LinkedList<>();\nstack.push(x);  // O(1) always\nstack.pop();    // O(1)\n// Each node = object + 2 pointers (24+ bytes)\n// No resizing, but poor cache locality",
                ["time complexity", "memory overhead", "cache performance"],
                ["ArrayDeque has better cache locality due to contiguous storage",
                 "LinkedList has higher per-element memory overhead (node object + two pointer fields)",
                 "Java docs recommend ArrayDeque over LinkedList for stack use",
                 "Both are O(1) amortized for push/pop"],
                "ArrayDeque is preferred: same asymptotic complexity but better cache performance and lower memory overhead.",
                ["stacks", "arraydeque", "linkedlist"])]),
    sj("Evaluate whether to use an explicit stack vs recursion for postfix expression evaluation.",
       [sj_item(_t,
                "You need to evaluate a postfix (RPN) expression like '3 4 + 2 *'. Should you use an explicit stack or recursion?",
                [{"id": "a", "label": "Explicit Stack (iterative)",
                  "content": "Deque<Integer> stack = new ArrayDeque<>();\nfor (String token : tokens) {\n  if (isNumber(token)) stack.push(Integer.parseInt(token));\n  else {\n    int b=stack.pop(), a=stack.pop();\n    stack.push(apply(token,a,b));\n  }\n}\nreturn stack.pop();"},
                 {"id": "b", "label": "Recursive descent",
                  "content": "// Requires building an expression tree first\n// or passing an index by reference — awkward in Java\n// No natural recursive structure in flat token stream"}],
                ["correctness", "stack-overflow risk", "code clarity"],
                "a",
                [{"concept": "postfix has no recursive structure — iterative stack is natural", "keywords": ["iterative", "natural", "postfix", "linear"], "weight": 50},
                 {"concept": "recursion on long expressions risks Java stack overflow", "keywords": ["stack overflow", "recursion depth", "JVM stack"], "weight": 30},
                 {"concept": "explicit stack gives O(n) with O(n) space — same as recursion but controllable", "keywords": ["O(n)", "controllable", "explicit"], "weight": 20}],
                "Iterative explicit stack is the canonical solution for postfix evaluation; recursion adds no clarity and risks JVM stack overflow.",
                ["stacks", "postfix", "evaluation"])])
)

# dsa-java-queues
_t = "dsa-java-queues"
TOPICS[_t] = (
    sa(_t,
       "When would you use a PriorityQueue instead of a regular FIFO queue?",
       "A FIFO queue processes elements in the order they arrive — appropriate when all tasks have equal priority. "
       "A PriorityQueue (min-heap in Java) always dequeues the element with the lowest key, regardless of insertion order. "
       "Use PriorityQueue when tasks have varying urgency (e.g., Dijkstra's shortest path, A* search, task schedulers, "
       "merge of k sorted lists). The cost is O(log n) offer/poll vs O(1) for array-backed FIFO.",
       [{"concept": "FIFO is order-preserving; PriorityQueue dequeues by minimum key", "keywords": ["FIFO", "priority", "minimum", "key", "order"], "weight": 40},
        {"concept": "use cases: Dijkstra, task scheduling, k-way merge", "keywords": ["Dijkstra", "scheduling", "merge", "priority"], "weight": 35},
        {"concept": "PriorityQueue is O(log n) offer/poll vs O(1) FIFO", "keywords": ["O(log n)", "O(1)", "cost", "heap"], "weight": 25}],
       "PriorityQueue is backed by a min-heap; FIFO is backed by a circular array. Choose based on whether ordering beyond arrival order matters.",
       ["queues", "priority-queue", "use-cases"]),
    cc("Compare LinkedList vs ArrayDeque for BFS queue operations.",
       [cc_item(_t,
                "You are implementing BFS and need a queue. Compare using LinkedList vs ArrayDeque as the backing structure.",
                "compare",
                "LinkedList as Queue",
                "Queue<Integer> q = new LinkedList<>();\nq.offer(node); // O(1) - appends new node object\nq.poll();      // O(1) - removes head node\n// Each element: object header + value + 2 pointers\n// Poor cache locality; GC overhead per node",
                "ArrayDeque as Queue",
                "Queue<Integer> q = new ArrayDeque<>();\nq.offer(node); // O(1) amortized - array append\nq.poll();      // O(1) - circular index advance\n// Contiguous memory → cache line friendly\n// Occasional resize but amortized O(1)",
                ["time complexity", "memory overhead", "cache performance"],
                ["ArrayDeque is faster in practice due to cache-friendly contiguous storage",
                 "LinkedList allocates a Node object per element, increasing GC pressure",
                 "Both are O(1) amortized but ArrayDeque has lower constant factor",
                 "Java docs recommend ArrayDeque over LinkedList for queue use"],
                "ArrayDeque is the preferred BFS queue; LinkedList's per-node allocation hurts performance at scale.",
                ["queues", "bfs", "arraydeque"])]),
    sj("Evaluate the best frontier data structure for Dijkstra's algorithm.",
       [sj_item(_t,
                "Dijkstra's algorithm requires a priority frontier. Which structure gives the best overall complexity?",
                [{"id": "a", "label": "Unsorted Array/Queue O(V²)",
                  "content": "// Extract-min: scan all V nodes O(V)\n// Relax: O(1) update\n// Total: O(V²) — acceptable for dense graphs"},
                 {"id": "b", "label": "Binary Min-Heap (PriorityQueue) O((V+E)log V)",
                  "content": "PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(a->a[1]));\n// Extract-min: O(log V)\n// Decrease-key: re-insert O(log V)\n// Total: O((V+E) log V) — best for sparse graphs"}],
                ["time complexity", "graph density", "implementation simplicity"],
                "b",
                [{"concept": "PriorityQueue gives O((V+E)log V) vs O(V²) for sparse graphs", "keywords": ["sparse", "O(log V)", "heap", "priority"], "weight": 50},
                 {"concept": "dense graphs (E≈V²) may prefer the simpler O(V²) array approach", "keywords": ["dense", "O(V²)", "array", "simple"], "weight": 30},
                 {"concept": "Java PriorityQueue doesn't support decrease-key; re-insert lazy is standard workaround", "keywords": ["re-insert", "lazy", "decrease-key", "workaround"], "weight": 20}],
                "Min-heap PriorityQueue is preferred for sparse graphs; flat array wins only when the graph is extremely dense.",
                ["queues", "dijkstra", "priority-queue"])])
)

# dsa-java-binary-trees
_t = "dsa-java-binary-trees"
TOPICS[_t] = (
    sa(_t,
       "When would you use inorder, preorder, or postorder traversal on a binary tree?",
       "Inorder (left-root-right) on a BST yields elements in sorted ascending order — used for sorted output. "
       "Preorder (root-left-right) visits the root first, making it natural for tree serialization or copying. "
       "Postorder (left-right-root) processes children before the parent — ideal for deleting a tree, evaluating "
       "an expression tree, or computing subtree sizes bottom-up.",
       [{"concept": "inorder on BST gives sorted output", "keywords": ["inorder", "sorted", "BST", "ascending"], "weight": 35},
        {"concept": "preorder useful for serialization and copying", "keywords": ["preorder", "root first", "serialize", "copy"], "weight": 30},
        {"concept": "postorder useful for bottom-up computation and deletion", "keywords": ["postorder", "children first", "delete", "bottom-up", "expression"], "weight": 35}],
       "The traversal order directly maps to where the root appears relative to its children.",
       ["binary-trees", "traversal"]),
    cc("Compare recursive vs iterative DFS on a binary tree.",
       [cc_item(_t,
                "Compare recursive depth-first traversal vs iterative DFS with an explicit stack for a binary tree.",
                "compare",
                "Recursive DFS",
                "void inorder(TreeNode node) {\n  if (node == null) return;\n  inorder(node.left);\n  visit(node);\n  inorder(node.right);\n}\n// Call stack depth = tree height\n// O(h) implicit stack space — may overflow on skewed tree",
                "Iterative DFS (explicit stack)",
                "Deque<TreeNode> stack = new ArrayDeque<>();\nTreeNode cur = root;\nwhile (cur != null || !stack.isEmpty()) {\n  while (cur != null) { stack.push(cur); cur = cur.left; }\n  cur = stack.pop();\n  visit(cur);\n  cur = cur.right;\n}\n// O(h) explicit stack — no JVM stack overflow risk",
                ["correctness", "stack-overflow risk", "code clarity"],
                ["Recursive is more readable but risks StackOverflowError on deep/skewed trees",
                 "Iterative uses an explicit stack, same O(h) space but no JVM limit",
                 "For balanced trees, recursion is fine; for skewed trees prefer iterative",
                 "Morris traversal achieves O(1) space by threading the tree (rarely needed in practice)"],
                "Prefer recursive for clarity in interview settings; prefer iterative for production code on arbitrary tree shapes.",
                ["binary-trees", "dfs", "recursion"])]),
    sj("Evaluate BFS vs DFS for level-order traversal of a binary tree.",
       [sj_item(_t,
                "You need to return nodes level by level (level-order). Which traversal fits naturally?",
                [{"id": "a", "label": "BFS with Queue",
                  "content": "Queue<TreeNode> q = new ArrayDeque<>();\nq.offer(root);\nwhile (!q.isEmpty()) {\n  int size = q.size(); // nodes at this level\n  for (int i=0;i<size;i++) {\n    TreeNode n = q.poll();\n    result.add(n.val);\n    if(n.left!=null) q.offer(n.left);\n    if(n.right!=null) q.offer(n.right);\n  }\n}"},
                 {"id": "b", "label": "DFS with depth tracking",
                  "content": "void dfs(TreeNode n, int depth, List<List<Integer>> res) {\n  if(n==null) return;\n  if(res.size()==depth) res.add(new ArrayList<>());\n  res.get(depth).add(n.val);\n  dfs(n.left, depth+1, res);\n  dfs(n.right, depth+1, res);\n}"}],
                ["naturalness of algorithm", "space complexity", "code clarity"],
                "a",
                [{"concept": "BFS naturally processes level by level via queue FIFO ordering", "keywords": ["BFS", "level", "queue", "FIFO", "natural"], "weight": 50},
                 {"concept": "both are O(n) time and O(n) space in the worst case", "keywords": ["O(n)", "space", "time", "equivalent"], "weight": 25},
                 {"concept": "DFS with depth works but is less intuitive for level-order", "keywords": ["less intuitive", "depth", "DFS", "workaround"], "weight": 25}],
                "BFS with a queue is the idiomatic level-order algorithm; DFS requires explicit depth tracking and is harder to reason about.",
                ["binary-trees", "bfs", "level-order"])])
)

# dsa-java-trees
_t = "dsa-java-trees"
TOPICS[_t] = (
    sa(_t,
       "Why does a balanced BST guarantee O(log n) operations while an unbalanced BST can degrade to O(n)?",
       "A BST's operation time is proportional to the tree's height. In a balanced tree every node's left and right "
       "subtrees have similar heights, capping height at O(log n) — so search, insert, and delete all run in O(log n). "
       "When elements are inserted in sorted order, each new node becomes the right child of the previous, creating a "
       "degenerate tree with height n (a linked list), making all operations O(n). Self-balancing trees (AVL, Red-Black) "
       "use rotations to enforce the O(log n) height invariant after every modification.",
       [{"concept": "BST operation time proportional to height", "keywords": ["height", "proportional", "operation time"], "weight": 30},
        {"concept": "sorted insertion causes degenerate O(n) height", "keywords": ["sorted", "degenerate", "skewed", "O(n)", "linked list"], "weight": 35},
        {"concept": "self-balancing trees use rotations to maintain O(log n) height", "keywords": ["AVL", "Red-Black", "rotation", "balanced", "O(log n)"], "weight": 35}],
       "Balancing ensures the tree cannot degenerate; without it, a BST's worst case equals a sequential scan.",
       ["trees", "bst", "balanced"]),
    cc("Compare AVL tree vs Red-Black tree.",
       [cc_item(_t,
                "Compare AVL trees and Red-Black trees as self-balancing BST implementations.",
                "compare",
                "AVL Tree",
                "// Balance factor = height(left) - height(right)\n// Must be in {-1, 0, 1}\n// Height <= 1.44 * log2(n)\n// More rotations on insert/delete\n// Faster lookups (shorter tree)\n// Used where reads >> writes",
                "Red-Black Tree",
                "// 5 colour invariants ensure height <= 2*log2(n+1)\n// Fewer rotations per insert/delete (at most 3)\n// Slightly taller tree -> slightly slower reads\n// Java TreeMap/TreeSet use Red-Black\n// Better for write-heavy workloads",
                ["read performance", "write performance", "rotation overhead"],
                ["AVL height <= 1.44 log n; Red-Black height <= 2 log n — AVL reads are faster",
                 "Red-Black requires at most 3 rotations per insert; AVL may require O(log n) rotations",
                 "Java chose Red-Black for TreeMap/TreeSet due to lower write cost",
                 "For read-heavy databases (e.g. in-memory indexes), AVL is preferred"],
                "AVL wins on read speed; Red-Black wins on write speed. Java's standard library chose Red-Black.",
                ["trees", "avl", "red-black"])]),
    sj("Evaluate tree choice for read-heavy vs write-heavy workloads.",
       [sj_item(_t,
                "You are designing an in-memory sorted index accessed 95% reads, 5% writes. Which tree structure do you choose?",
                [{"id": "a", "label": "AVL Tree",
                  "content": "// Height strictly <= 1.44 log2(n)\n// Shorter paths = fewer comparisons per lookup\n// Higher rotation cost on insert/delete\n// Optimal for read-heavy access patterns"},
                 {"id": "b", "label": "Red-Black Tree",
                  "content": "// Height <= 2 log2(n+1) — slightly taller\n// At most 3 rotations per modification\n// Better amortized write performance\n// Optimal for balanced read/write patterns"}],
                ["read latency", "write latency", "use-case fit"],
                "a",
                [{"concept": "AVL's stricter balance means shorter lookup paths for read-heavy loads", "keywords": ["AVL", "read-heavy", "shorter", "lookup", "strict"], "weight": 55},
                 {"concept": "the extra rotation cost of AVL on writes is negligible at 5% write rate", "keywords": ["5%", "write", "negligible", "rotation", "cost"], "weight": 25},
                 {"concept": "Red-Black is better when writes are frequent (Java's choice)", "keywords": ["Red-Black", "write", "frequent", "Java"], "weight": 20}],
                "AVL is the right choice at 95% read: shorter average search path outweighs the higher rotation cost on rare writes.",
                ["trees", "avl", "read-heavy"])])
)

# dsa-java-sorting
_t = "dsa-java-sorting"
TOPICS[_t] = (
    sa(_t,
       "Why is QuickSort O(n log n) on average but O(n²) in the worst case?",
       "QuickSort partitions an array around a pivot. On average, a randomly chosen pivot splits the array roughly in "
       "half, giving a recursion tree of depth O(log n) with O(n) work per level — O(n log n) total. "
       "In the worst case (pivot always picks the smallest or largest element, e.g. sorted array with first-element pivot), "
       "each partition produces one empty subarray and one of size n-1, creating a recursion tree of depth n — O(n²) total. "
       "Randomised pivot selection or median-of-three drastically reduces worst-case probability.",
       [{"concept": "average case: pivot splits array roughly in half → O(log n) depth", "keywords": ["average", "split", "half", "log n", "depth"], "weight": 35},
        {"concept": "worst case: pivot is always min/max → O(n) depth", "keywords": ["worst case", "sorted", "min", "max", "O(n²)", "depth"], "weight": 40},
        {"concept": "random pivot or median-of-three mitigates worst case", "keywords": ["random", "median", "pivot", "mitigate"], "weight": 25}],
       "The pivot selection strategy is the key variable; good pivots give O(n log n); bad pivots give O(n²).",
       ["sorting", "quicksort", "complexity"]),
    cc("Compare Merge Sort vs QuickSort.",
       [cc_item(_t,
                "Compare Merge Sort and QuickSort for sorting a general-purpose array.",
                "compare",
                "Merge Sort",
                "// Guaranteed O(n log n) worst case\n// Stable sort (equal elements preserve order)\n// O(n) extra space for merge buffer\n// Sequential access pattern — cache friendly for large data\n// Java Arrays.sort(Object[]) uses TimSort (merge-based)",
                "QuickSort",
                "// O(n log n) average, O(n²) worst case\n// Not stable by default (in-place)\n// O(log n) stack space (O(n) worst case)\n// In-place — no extra array needed\n// Java Arrays.sort(int[]) uses dual-pivot QuickSort",
                ["worst-case guarantee", "stability", "space usage"],
                ["Merge Sort guarantees O(n log n) in all cases; QuickSort risks O(n²)",
                 "Merge Sort is stable; QuickSort (standard) is not — matters for multi-key sort",
                 "QuickSort is in-place (O(log n) stack); Merge Sort needs O(n) extra array",
                 "Java uses TimSort for objects (stable merge-based) and dual-pivot QuickSort for primitives"],
                "Merge Sort is preferred when stability and worst-case guarantees are required; QuickSort wins in practice for in-place sorting of primitives.",
                ["sorting", "mergesort", "quicksort"])]),
    sj("Evaluate sort algorithm choice for nearly-sorted data.",
       [sj_item(_t,
                "You have an array of 10 million integers that is 99% sorted (a few random swaps). Which sort algorithm is optimal?",
                [{"id": "a", "label": "Standard QuickSort",
                  "content": "// Dual-pivot QuickSort\n// Average O(n log n) but does not exploit existing order\n// Treats nearly-sorted like random — no early exit"},
                 {"id": "b", "label": "TimSort (Insertion Sort + Merge Sort)",
                  "content": "// Detects already-sorted 'runs' in O(n)\n// Merges runs — O(n log k) where k = number of runs\n// Nearly-sorted input: approaches O(n)\n// Used in Java Arrays.sort(Object[]) and Python sort()"}],
                ["best-case performance", "adaptivity", "real-world data patterns"],
                "b",
                [{"concept": "TimSort is adaptive — exploits existing runs for O(n) on nearly-sorted data", "keywords": ["adaptive", "runs", "TimSort", "nearly sorted", "O(n)"], "weight": 55},
                 {"concept": "QuickSort does not adapt to sortedness — O(n log n) regardless", "keywords": ["non-adaptive", "QuickSort", "n log n", "regardless"], "weight": 30},
                 {"concept": "Java uses TimSort for Object arrays for exactly this reason", "keywords": ["Java", "TimSort", "Object", "Arrays.sort"], "weight": 15}],
                "TimSort is the correct choice for nearly-sorted data; its run-detection makes it approach O(n) on this input.",
                ["sorting", "timsort", "adaptive"])])
)

# dsa-java-searching
_t = "dsa-java-searching"
TOPICS[_t] = (
    sa(_t,
       "Why does binary search require the array to be sorted, and what happens if you apply it to an unsorted array?",
       "Binary search works by comparing the target to the middle element and eliminating half the remaining search space "
       "based on whether the target is greater or less than the middle. This elimination is only valid if all elements "
       "on the 'greater' side are actually greater — i.e. the array is sorted. On an unsorted array, the comparison "
       "gives no information about which half contains the target, so the algorithm may terminate without finding "
       "an existing element, producing incorrect results (false not-found).",
       [{"concept": "elimination of half the search space requires sorted order", "keywords": ["sorted", "eliminate", "half", "comparison", "valid"], "weight": 45},
        {"concept": "on unsorted array, comparison gives no directional information", "keywords": ["unsorted", "incorrect", "false", "invalid", "direction"], "weight": 35},
        {"concept": "binary search prerequisite: sorted + random access (array not linked list)", "keywords": ["prerequisite", "random access", "sorted", "array"], "weight": 20}],
       "Binary search's O(log n) guarantee hinges entirely on the sorted invariant; violate it and the algorithm is wrong.",
       ["searching", "binary-search", "sorted"]),
    cc("Compare linear search vs binary search.",
       [cc_item(_t,
                "Compare linear search and binary search for finding a target in an integer array.",
                "compare",
                "Linear Search O(n)",
                "for (int i = 0; i < n; i++)\n  if (arr[i] == target) return i;\nreturn -1;\n// Works on unsorted arrays\n// O(n) worst case, O(1) best case\n// Cache-friendly sequential access",
                "Binary Search O(log n)",
                "int lo=0, hi=n-1;\nwhile (lo<=hi) {\n  int mid = lo + (hi-lo)/2; // avoids overflow\n  if (arr[mid]==target) return mid;\n  else if (arr[mid]<target) lo=mid+1;\n  else hi=mid-1;\n}\nreturn -1;\n// Requires sorted array\n// O(log n) worst case",
                ["time complexity", "preconditions", "practical use"],
                ["Binary search is O(log n) vs O(n) for linear — massive gap at large n",
                 "Linear search works on unsorted arrays; binary search requires sorted input",
                 "For very small arrays (n<10), linear search may be faster due to cache effects",
                 "If array is searched repeatedly, sorting once O(n log n) + repeated O(log n) beats repeated O(n)"],
                "Binary search is superior for sorted data; linear search is the only option for unsorted data or linked lists.",
                ["searching", "binary-search", "linear-search"])]),
    sj("Evaluate search strategy for static vs dynamic datasets.",
       [sj_item(_t,
                "You have a dataset that is read 10,000 times but updated rarely (once per day). Which search strategy is optimal?",
                [{"id": "a", "label": "Keep unsorted, use linear search",
                  "content": "// No upfront cost\n// O(n) per search\n// 10,000 searches × O(n) = O(10000n) total"},
                 {"id": "b", "label": "Sort once, use binary search",
                  "content": "// One-time sort: O(n log n)\n// Each search: O(log n)\n// 10,000 searches × O(log n)\n// Total: O(n log n + 10000 log n) ≈ O(10000 log n)"}],
                ["amortized cost", "update frequency", "scalability"],
                "b",
                [{"concept": "amortized cost of sort-once + many binary searches beats repeated linear search", "keywords": ["amortized", "sort once", "binary search", "amortized cost"], "weight": 55},
                 {"concept": "rare updates mean re-sorting cost is negligible", "keywords": ["rare", "update", "re-sort", "once per day"], "weight": 25},
                 {"concept": "for very frequent updates, a balanced BST or hash table is better", "keywords": ["frequent", "update", "BST", "hash"], "weight": 20}],
                "Sort once and binary search: amortized O(log n) per query far beats O(n) linear search when searches dominate updates.",
                ["searching", "static-data", "binary-search", "amortized"])])
)

# dsa-java-hashing
_t = "dsa-java-hashing"
TOPICS[_t] = (
    sa(_t,
       "How does load factor affect collision frequency in a hash table, and what happens during resize?",
       "Load factor (λ) is the ratio of stored entries to bucket count. As λ increases, the probability of two keys "
       "hashing to the same bucket (collision) increases. Java's HashMap resizes (doubles bucket count and rehashes all "
       "entries) when λ exceeds the threshold (default 0.75), keeping average chain length near 1. High λ increases "
       "lookup time toward O(n) in the worst case; low λ wastes memory. The 0.75 default balances time vs space.",
       [{"concept": "load factor is entries/buckets — measures how full the table is", "keywords": ["load factor", "entries", "buckets", "ratio"], "weight": 30},
        {"concept": "higher load factor → more collisions → longer chains", "keywords": ["collision", "chain", "longer", "higher"], "weight": 35},
        {"concept": "resize doubles buckets and rehashes; Java default threshold is 0.75", "keywords": ["resize", "rehash", "0.75", "doubles", "threshold"], "weight": 35}],
       "The load factor is the key knob between O(1) expected performance and collision degradation.",
       ["hashing", "load-factor", "collision"]),
    cc("Compare separate chaining vs open addressing for collision resolution.",
       [cc_item(_t,
                "Compare separate chaining and open addressing as collision-resolution strategies in a hash table.",
                "compare",
                "Separate Chaining",
                "// Each bucket is a linked list (or tree at Java 8+)\n// HashMap<K,V>: bucket → LinkedList → TreeNode when len>8\n// Load factor can exceed 1.0\n// Deletion is simple (remove from list)\n// Cache-unfriendly (pointer following)",
                "Open Addressing (Linear Probing)",
                "// All entries stored in the array itself\n// On collision: try index+1, +2, ... until empty slot\n// Load factor must stay < 1.0 (e.g. 0.5-0.7)\n// Cache-friendly (contiguous memory)\n// Deletion tricky — need tombstone markers",
                ["load factor limit", "cache performance", "deletion complexity"],
                ["Chaining allows λ > 1 and has simple deletion; open addressing is cache-friendlier",
                 "Open addressing suffers from clustering when λ approaches 1 — degrades to O(n)",
                 "Java HashMap uses chaining; Python dict uses open addressing",
                 "For memory-constrained systems, open addressing has lower overhead per entry"],
                "Separate chaining is simpler and handles high load factors; open addressing is faster per operation on low load due to cache locality.",
                ["hashing", "chaining", "open-addressing"])]),
    sj("Evaluate HashMap vs TreeMap for ordered iteration.",
       [sj_item(_t,
                "You need a map that supports O(1) get/put AND iteration in sorted key order. Which structure do you choose?",
                [{"id": "a", "label": "HashMap",
                  "content": "Map<K,V> map = new HashMap<>();\n// get/put: O(1) average\n// Iteration order: undefined (hash order)\n// Cannot iterate in sorted key order"},
                 {"id": "b", "label": "TreeMap",
                  "content": "Map<K,V> map = new TreeMap<>();\n// get/put: O(log n) — backed by Red-Black tree\n// Iteration: always sorted by natural key order\n// Extra methods: firstKey(), headMap(), tailMap()"}],
                ["time complexity for get/put", "iteration order guarantee", "use-case fit"],
                "b",
                [{"concept": "TreeMap guarantees sorted iteration; HashMap does not", "keywords": ["sorted", "TreeMap", "iteration", "order", "guarantee"], "weight": 50},
                 {"concept": "TreeMap is O(log n) vs HashMap O(1) — acceptable trade-off for sorted needs", "keywords": ["O(log n)", "trade-off", "acceptable", "sorted"], "weight": 30},
                 {"concept": "if only iteration order needed, LinkedHashMap preserves insertion order", "keywords": ["LinkedHashMap", "insertion order", "alternative"], "weight": 20}],
                "TreeMap is the right choice when sorted iteration is required; the O(log n) cost per operation is the price for the ordering guarantee.",
                ["hashing", "treemap", "sorted-iteration"])])
)

# dsa-java-heaps
_t = "dsa-java-heaps"
TOPICS[_t] = (
    sa(_t,
       "Explain the heap property and describe what happens during heapify.",
       "A min-heap satisfies: every node's value is less than or equal to both its children, ensuring the minimum "
       "element is always at the root for O(1) access. A max-heap is the mirror property. Heapify (sift-down) "
       "restores the heap property at a node by comparing it to its children and swapping with the smaller child "
       "repeatedly until the property holds — O(log n) per call. Building a heap from an unsorted array uses "
       "bottom-up heapify on all non-leaf nodes, running in O(n) total due to the geometric sum argument.",
       [{"concept": "heap property: parent <= children (min-heap) for O(1) min access", "keywords": ["heap property", "parent", "children", "min", "root"], "weight": 35},
        {"concept": "heapify sifts a node down by swapping with the smaller child", "keywords": ["heapify", "sift down", "swap", "smaller child"], "weight": 35},
        {"concept": "bottom-up heap construction is O(n)", "keywords": ["bottom-up", "O(n)", "build", "non-leaf"], "weight": 30}],
       "The heap property is weaker than BST — no ordering between siblings, just parent-child. This makes build O(n) possible.",
       ["heaps", "heap-property", "heapify"]),
    cc("Compare array-backed heap vs TreeMap as a priority queue.",
       [cc_item(_t,
                "You need a priority queue that supports insert and extract-min. Compare a binary min-heap (PriorityQueue) vs TreeMap.",
                "compare",
                "Binary Min-Heap (PriorityQueue)",
                "PriorityQueue<Integer> pq = new PriorityQueue<>();\npq.offer(x);   // O(log n) sift-up\npq.poll();     // O(log n) sift-down\npq.peek();     // O(1) - root access\n// Does NOT support arbitrary search or delete-by-key",
                "TreeMap",
                "TreeMap<Integer,Integer> tm = new TreeMap<>();\ntm.put(key, val);  // O(log n)\ntm.firstKey();     // O(log n) — not O(1)!\ntm.remove(key);    // O(log n) by key\n// Supports arbitrary key delete and range ops",
                ["extract-min complexity", "arbitrary deletion", "memory overhead"],
                ["PriorityQueue.peek() is O(1); TreeMap.firstKey() is O(log n)",
                 "TreeMap supports O(log n) delete-by-key; PriorityQueue does not (requires O(n) linear scan)",
                 "PriorityQueue uses ~40% less memory (contiguous array vs RB-tree nodes)",
                 "Use TreeMap when you need decrease-key or arbitrary deletion; PriorityQueue otherwise"],
                "PriorityQueue is faster for pure priority queue operations; TreeMap is needed when arbitrary key deletion (decrease-key) is required.",
                ["heaps", "priority-queue", "treemap"])]),
    sj("Evaluate heap sort vs merge sort.",
       [sj_item(_t,
                "You need an in-place, comparison-based sort with guaranteed O(n log n). Evaluate heap sort vs merge sort.",
                [{"id": "a", "label": "Heap Sort",
                  "content": "// Build max-heap: O(n)\n// Extract-max n times: O(n log n)\n// In-place: O(1) extra space\n// NOT stable\n// Poor cache performance (non-sequential access)"},
                 {"id": "b", "label": "Merge Sort",
                  "content": "// Divide and conquer\n// O(n log n) guaranteed — all cases\n// Stable sort\n// O(n) extra space for merge buffer\n// Sequential access — cache friendly"}],
                ["space complexity", "stability", "cache performance"],
                "a",
                [{"concept": "heap sort is O(1) extra space vs merge sort's O(n)", "keywords": ["O(1)", "in-place", "space", "heap sort"], "weight": 50},
                 {"concept": "merge sort is stable and cache-friendly; heap sort is neither", "keywords": ["stable", "cache", "merge sort", "sequential"], "weight": 30},
                 {"concept": "if in-place O(n log n) is required, heap sort is the answer", "keywords": ["in-place", "guaranteed", "O(n log n)", "required"], "weight": 20}],
                "Heap sort wins when O(1) space is a hard requirement; merge sort wins when stability or cache performance matters.",
                ["heaps", "heap-sort", "merge-sort"])])
)

# dsa-java-graphs-basics
_t = "dsa-java-graphs-basics"
TOPICS[_t] = (
    sa(_t,
       "When should you use BFS vs DFS for graph traversal?",
       "BFS (breadth-first search) explores nodes layer by layer using a queue, guaranteeing the shortest path in "
       "unweighted graphs. Use BFS when you need shortest paths, level-by-level processing, or want to explore "
       "nodes closest to the source first. DFS (depth-first search) explores as far as possible along each branch "
       "before backtracking, using a stack or recursion. Use DFS for topological sort, cycle detection, strongly "
       "connected components, or when you want to visit all nodes without concern for path length.",
       [{"concept": "BFS uses queue, guarantees shortest path in unweighted graphs", "keywords": ["BFS", "queue", "shortest path", "unweighted"], "weight": 40},
        {"concept": "DFS uses stack/recursion, explores depth-first", "keywords": ["DFS", "stack", "recursion", "depth", "backtrack"], "weight": 30},
        {"concept": "DFS useful for topological sort, cycle detection, SCCs", "keywords": ["topological", "cycle", "SCC", "DFS", "backtracking"], "weight": 30}],
       "BFS = shortest path in unweighted; DFS = structural analysis (cycles, ordering, components).",
       ["graphs", "bfs", "dfs"]),
    cc("Compare adjacency list vs adjacency matrix graph representation.",
       [cc_item(_t,
                "Compare adjacency list and adjacency matrix for representing a sparse graph with V vertices and E edges.",
                "compare",
                "Adjacency List",
                "// List<List<Integer>> adj = new ArrayList<>();\n// Space: O(V + E)\n// Check edge (u,v): O(degree(u))\n// Iterate neighbors of u: O(degree(u))\n// Preferred for sparse graphs (E << V²)\n// Java: HashMap<Integer, List<Integer>>",
                "Adjacency Matrix",
                "// boolean[][] mat = new boolean[V][V];\n// Space: O(V²)\n// Check edge (u,v): O(1)\n// Iterate neighbors of u: O(V)\n// Preferred for dense graphs (E ≈ V²)\n// Good for Floyd-Warshall (O(V³) all-pairs SP)",
                ["space complexity", "edge-check time", "neighbor-iteration time"],
                ["Adjacency list is O(V+E) space; matrix is O(V²) — critical difference for sparse graphs",
                 "Matrix gives O(1) edge existence check; list requires O(degree) scan",
                 "Most real-world graphs are sparse (social networks, road maps) — adjacency list preferred",
                 "Dense graphs or algorithms needing O(1) edge lookup prefer matrix"],
                "Adjacency list is almost always preferred for sparse graphs; matrix only makes sense for dense graphs or O(1) edge queries.",
                ["graphs", "adjacency-list", "adjacency-matrix"])]),
    sj("Evaluate BFS vs DFS for finding shortest path in an unweighted graph.",
       [sj_item(_t,
                "You need the shortest path between two nodes in an unweighted, undirected graph. Which traversal do you use?",
                [{"id": "a", "label": "DFS",
                  "content": "// Explores one path to completion before trying others\n// May find a path but not necessarily the shortest\n// O(V+E) time, O(V) space (recursion stack)\n// Correct for: cycle detection, topological sort — NOT shortest path"},
                 {"id": "b", "label": "BFS",
                  "content": "Queue<Integer> q = new ArrayDeque<>();\nq.offer(src); dist[src]=0;\nwhile(!q.isEmpty()){\n  int u=q.poll();\n  for(int v:adj.get(u)) if(dist[v]==-1){\n    dist[v]=dist[u]+1; q.offer(v);\n  }\n}\n// Guarantees shortest hop-count path"}],
                ["path optimality", "time complexity", "correctness"],
                "b",
                [{"concept": "BFS guarantees shortest path in unweighted graphs by exploring level by level", "keywords": ["BFS", "shortest", "unweighted", "level", "guarantee"], "weight": 60},
                 {"concept": "DFS does not guarantee shortest path — it may explore long paths first", "keywords": ["DFS", "not shortest", "long path", "no guarantee"], "weight": 30},
                 {"concept": "for weighted graphs, use Dijkstra instead of BFS", "keywords": ["weighted", "Dijkstra", "not BFS"], "weight": 10}],
                "BFS is the correct algorithm for unweighted shortest paths; DFS cannot guarantee optimality.",
                ["graphs", "bfs", "shortest-path"])])
)

# dsa-java-graphs-advanced
_t = "dsa-java-graphs-advanced"
TOPICS[_t] = (
    sa(_t,
       "When should you choose Dijkstra's algorithm over Bellman-Ford for shortest paths?",
       "Dijkstra's algorithm uses a min-heap and greedy relaxation, running in O((V+E) log V) — but it only works "
       "correctly on graphs with non-negative edge weights. Bellman-Ford relaxes all edges V-1 times, running in O(VE), "
       "but handles negative weights and detects negative cycles. Choose Dijkstra when all weights are non-negative "
       "(road networks, network routing); choose Bellman-Ford when the graph may have negative weights (currency "
       "arbitrage detection, some dynamic programming formulations).",
       [{"concept": "Dijkstra is O((V+E)log V) but requires non-negative weights", "keywords": ["Dijkstra", "non-negative", "O((V+E)log V)", "greedy"], "weight": 40},
        {"concept": "Bellman-Ford is O(VE) but handles negative weights and detects negative cycles", "keywords": ["Bellman-Ford", "negative", "O(VE)", "negative cycle"], "weight": 40},
        {"concept": "choose based on whether negative weights exist in the graph", "keywords": ["negative", "non-negative", "choose", "condition"], "weight": 20}],
       "The negative-weight constraint is the decision point; Dijkstra is faster when it applies.",
       ["graphs", "dijkstra", "bellman-ford"]),
    cc("Compare Dijkstra vs A* search.",
       [cc_item(_t,
                "Compare Dijkstra's algorithm and A* search for finding the shortest path in a weighted graph.",
                "compare",
                "Dijkstra's Algorithm",
                "// Priority: f(n) = g(n) — cost from source\n// Explores all directions uniformly\n// Guarantees optimal for non-negative weights\n// O((V+E) log V)\n// Use when: no heuristic available (grid-free graphs)",
                "A* Search",
                "// Priority: f(n) = g(n) + h(n)\n// g(n) = cost so far, h(n) = heuristic estimate to goal\n// Explores toward goal first — fewer nodes expanded\n// Optimal if heuristic is admissible (never overestimates)\n// O((V+E) log V) worst case but far fewer nodes in practice\n// Use when: physical space and a good heuristic exist (maps)",
                ["nodes explored", "heuristic requirement", "optimality"],
                ["A* expands far fewer nodes when a good heuristic exists — faster in practice",
                 "Dijkstra = A* with h(n)=0; A* requires domain-specific heuristic (e.g. Euclidean distance)",
                 "Both guarantee optimal paths given admissible heuristic (A*) or no heuristic (Dijkstra)",
                 "A* is used in game pathfinding and GPS; Dijkstra in network routing (no spatial heuristic)"],
                "A* dominates when a good heuristic exists; Dijkstra is the fallback for abstract graphs without spatial structure.",
                ["graphs", "dijkstra", "astar"])]),
    sj("Evaluate Prim's vs Kruskal's algorithm for Minimum Spanning Tree.",
       [sj_item(_t,
                "You need to find the MST of a dense graph with V=1000 vertices and E=400,000 edges. Which algorithm do you choose?",
                [{"id": "a", "label": "Kruskal's (sort edges + union-find)",
                  "content": "// Sort all E edges: O(E log E)\n// Union-Find: O(E α(V)) ≈ O(E)\n// Total: O(E log E)\n// Better for sparse graphs (E << V²)"},
                 {"id": "b", "label": "Prim's (min-heap + adjacency)",
                  "content": "// Min-heap priority queue\n// O((V+E) log V) with binary heap\n// O(E + V log V) with Fibonacci heap\n// Better for dense graphs (E ≈ V²)"}],
                ["time complexity for graph density", "implementation complexity", "practical performance"],
                "b",
                [{"concept": "Prim's is O((V+E) log V) — better than Kruskal's O(E log E) for dense graphs", "keywords": ["Prim", "dense", "O((V+E)log V)", "better"], "weight": 50},
                 {"concept": "dense graph: E=400k >> V=1k, so E log E is larger than Prim's bound", "keywords": ["dense", "400k", "large E", "Prim"], "weight": 30},
                 {"concept": "Kruskal's is simpler to implement and better for sparse graphs", "keywords": ["Kruskal", "sparse", "simpler", "union-find"], "weight": 20}],
                "Prim's is preferable for dense graphs; Kruskal's is simpler and better for sparse graphs.",
                ["graphs", "mst", "prim", "kruskal"])])
)


# Load the long authored continuation kept in a separate file to make this
# script easier to review in chunks.
PART2 = ROOT / "scripts" / "_bloom_part2.py"
if PART2.exists():
    exec(PART2.read_text(encoding="utf-8"), globals())


STOPWORDS = {
    "and", "the", "for", "with", "from", "into", "about", "advanced",
    "fundamentals", "basics", "patterns", "design", "system", "systems",
}


def _topic_words(topic):
    text = f"{topic.get('title', '')} {topic.get('summary', '')}"
    words = [
        w.lower()
        for w in re.findall(r"[A-Za-z][A-Za-z0-9+.-]{2,}", text)
        if w.lower() not in STOPWORDS
    ]
    out = []
    for w in words:
        if w not in out:
            out.append(w)
    return out[:8] or [topic.get("id", "topic")]


def _domain_for(topic):
    tid = topic.get("id", "")
    unit = topic.get("unit")
    if unit == 15 or tid.startswith("fin-"):
        return {
            "name": "finance",
            "artifact": "investment decision or portfolio plan",
            "naive": "Chasing recent returns without sizing risk or checking costs.",
            "better": "Using the concept with diversification, risk controls, fees, time horizon, and evidence.",
            "dimensions": ["risk", "return", "costs", "time horizon"],
            "criteria": ["risk-adjusted reasoning", "cost awareness", "fit to goals"],
            "correct_keywords": ["risk", "fees", "diversification", "horizon", "evidence"],
        }
    if unit in {9, 13} or tid in {
        "caching", "caching-advanced", "sharding", "partitioning", "kafka",
        "rabbitmq", "observability", "distributed-systems",
        "microservices-patterns", "event-driven-architecture",
        "api-design-patterns", "data-structures-advanced",
        "database-internals", "system-design-fundamentals",
    }:
        return {
            "name": "systems",
            "artifact": "production architecture",
            "naive": "Keeping all work in one synchronous service with one shared database and no explicit failure model.",
            "better": "Applying the topic deliberately with clear ownership, scalability boundaries, observability, and failure handling.",
            "dimensions": ["scalability", "latency", "operational complexity", "failure isolation"],
            "criteria": ["scalability", "reliability", "operability"],
            "correct_keywords": ["scale", "latency", "failure", "observability", "tradeoff"],
        }
    if unit == 12 or tid.startswith("security-"):
        return {
            "name": "security",
            "artifact": "application security plan",
            "naive": "Relying on a single perimeter check and assuming trusted internal traffic.",
            "better": "Layering controls with least privilege, validation, monitoring, and explicit threat assumptions.",
            "dimensions": ["threat model", "least privilege", "defense in depth", "monitoring"],
            "criteria": ["risk reduction", "least privilege", "detectability"],
            "correct_keywords": ["risk", "least privilege", "defense", "monitor", "threat"],
        }
    if unit == 14 or tid.startswith("java-"):
        return {
            "name": "java",
            "artifact": "Java implementation",
            "naive": "Writing the simplest working code without considering thread safety, resource ownership, or performance.",
            "better": "Choosing the Java mechanism that matches concurrency, lifecycle, and correctness constraints.",
            "dimensions": ["correctness", "thread safety", "performance", "maintainability"],
            "criteria": ["thread safety", "correctness", "maintainability"],
            "correct_keywords": ["thread", "safety", "correctness", "performance", "maintain"],
        }
    if tid == "git-advanced":
        return {
            "name": "git",
            "artifact": "team Git workflow",
            "naive": "Rewriting shared history casually and resolving conflicts only after a large batch of work.",
            "better": "Using branches, small commits, clear review points, and safe history operations.",
            "dimensions": ["history safety", "reviewability", "conflict risk", "collaboration"],
            "criteria": ["safe history", "reviewability", "collaboration"],
            "correct_keywords": ["history", "branch", "review", "conflict", "shared"],
        }
    if tid == "sql-advanced":
        return {
            "name": "sql",
            "artifact": "SQL query plan",
            "naive": "Pulling raw rows into application code and looping to compute aggregates.",
            "better": "Using SQL features such as joins, indexes, CTEs, windows, and query plans to compute close to the data.",
            "dimensions": ["query performance", "correctness", "maintainability", "data volume"],
            "criteria": ["set-based reasoning", "performance", "correctness"],
            "correct_keywords": ["SQL", "index", "join", "window", "query"],
        }
    return {
        "name": "engineering",
        "artifact": "technical solution",
        "naive": "Choosing the first implementation that works on a toy example.",
        "better": "Applying the topic by matching the solution to constraints, trade-offs, and failure modes.",
        "dimensions": ["correctness", "trade-offs", "complexity", "maintainability"],
        "criteria": ["correctness", "trade-off reasoning", "maintainability"],
        "correct_keywords": ["correct", "tradeoff", "complexity", "maintain", "constraint"],
    }


def _generic_topic_addition(topic):
    tid = topic["id"]
    title = topic.get("title", tid)
    summary = topic.get("summary", f"{title} is a core topic in this curriculum.")
    words = _topic_words(topic)
    domain = _domain_for(topic)
    title_terms = words[:4]
    title_keyword_text = ", ".join(title_terms)
    tags = [tid, domain["name"], *title_terms[:3]]

    short = sa(
        tid,
        f"Explain {title} in your own words. What problem does it solve, what trade-off does it introduce, and when would you use it?",
        f"{title} matters because {summary} A strong answer names the problem it solves, the constraints it responds to, "
        f"and the trade-off it creates. In practice, use it when the system or learner goal needs {title_keyword_text}; "
        f"avoid applying it mechanically when a simpler approach already satisfies the constraints.",
        [
            {"concept": f"Names the core {title} idea", "keywords": title_terms + [title.lower()], "weight": 40},
            {"concept": "Explains the problem or constraint it solves", "keywords": ["problem", "constraint", "use", "solve", "need"], "weight": 30},
            {"concept": "Mentions a trade-off or practical consequence", "keywords": ["tradeoff", "trade-off", "cost", "risk", "complexity", "performance"], "weight": 30},
        ],
        f"{title} should be explained through the problem, the constraint, and the trade-off rather than as a memorized definition.",
        tags,
    )

    analyze = cc(
        f"Analyze how {title} changes a real {domain['artifact']}.",
        [
            cc_item(
                tid,
                f"Compare a naive approach with a {title}-aware approach for a {domain['artifact']}.",
                "compare",
                "Naive approach",
                domain["naive"],
                f"{title}-aware approach",
                domain["better"],
                domain["dimensions"],
                [
                    f"The {title}-aware approach is stronger when its constraints match the problem.",
                    "The naive approach may be simpler, but it hides risk once scale, correctness, or collaboration pressure increases.",
                    "A strong analysis should name the trade-off, not just declare one option better.",
                ],
                f"{title} is an Analyze-tier topic when you compare when it helps, when it adds cost, and which constraints justify it.",
                tags,
            )
        ],
    )

    evaluate = sj(
        f"Evaluate candidate decisions that use {title}.",
        [
            sj_item(
                tid,
                f"Which option is the better use of {title} for a realistic {domain['artifact']}?",
                [
                    {
                        "id": "a",
                        "label": "Naive option",
                        "content": domain["naive"],
                    },
                    {
                        "id": "b",
                        "label": f"{title}-aware option",
                        "content": domain["better"],
                    },
                ],
                domain["criteria"],
                "b",
                [
                    {"concept": f"Connects the choice to {title}", "keywords": title_terms + domain["correct_keywords"], "weight": 45},
                    {"concept": "Explains constraint or risk reduction", "keywords": ["constraint", "risk", "scale", "failure", "cost", "correct"], "weight": 35},
                    {"concept": "Acknowledges trade-offs", "keywords": ["tradeoff", "trade-off", "complexity", "cost", "overhead"], "weight": 20},
                ],
                f"The better choice applies {title} because it reasons from constraints and trade-offs instead of relying on a toy-case implementation.",
                tags,
            )
        ],
    )
    return short, analyze, evaluate


def _topic_paths():
    return sorted(TOPICS_DIR.glob("**/*.json"))


def _ensure_project_brief(topic):
    project = topic.get("project")
    if not isinstance(project, dict):
        return False
    brief = project.get("brief", "")
    if not isinstance(brief, str):
        return False
    lower = brief.lower()
    if any(word in lower for word in ("why", "tradeoff", "trade-off", "justify", "design")):
        return False
    project["brief"] = (
        brief.rstrip()
        + " Explain one design trade-off and justify why your approach fits the topic constraints."
    )
    return True


def _apply_to_topic(path):
    topic = json.loads(path.read_text(encoding="utf-8"))
    tid = topic.get("id")
    if not tid:
        return False

    short, analyze, evaluate = TOPICS.get(tid) or _generic_topic_addition(topic)
    changed = False

    questions = topic.setdefault("questions", [])
    if not any(q.get("type") == "shortAnswer" for q in questions):
        questions.append(short)
        changed = True

    if not topic.get("analyze", {}).get("items"):
        topic["analyze"] = analyze
        changed = True

    if not topic.get("evaluate", {}).get("items"):
        topic["evaluate"] = evaluate
        changed = True

    if _ensure_project_brief(topic):
        changed = True

    if changed:
        path.write_text(json.dumps(topic, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return changed


def audit_counts():
    files = _topic_paths()
    counts = {
        "topics": len(files),
        "shortAnswer": 0,
        "analyze": 0,
        "evaluate": 0,
    }
    for path in files:
        topic = json.loads(path.read_text(encoding="utf-8"))
        if any(q.get("type") == "shortAnswer" for q in topic.get("questions", []) or []):
            counts["shortAnswer"] += 1
        if topic.get("analyze", {}).get("items"):
            counts["analyze"] += 1
        if topic.get("evaluate", {}).get("items"):
            counts["evaluate"] += 1
    return counts


def main():
    changed = 0
    for path in _topic_paths():
        if _apply_to_topic(path):
            changed += 1

    counts = audit_counts()
    print(f"Changed topics: {changed}")
    print(f"Topics scanned: {counts['topics']}")
    print(f"Topics with shortAnswer: {counts['shortAnswer']} / {counts['topics']}")
    print(f"Topics with analyze:     {counts['analyze']} / {counts['topics']}")
    print(f"Topics with evaluate:    {counts['evaluate']} / {counts['topics']}")


if __name__ == "__main__":
    main()
