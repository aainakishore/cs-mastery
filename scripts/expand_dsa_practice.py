#!/usr/bin/env python3
"""
expand_dsa_practice.py
======================

Replaces the SKINNY DSA section inside `scripts/write_practice_plans.py` with
a richer set of 6-8 challenges per DSA topic, then re-runs the generator so
`src/content/practicePlans.ts` is refreshed.

Why a separate script (and not inline edits)?
  - The plan generator is large and we want one focused, idempotent step we
    can re-run topic-by-topic without disturbing the rest.
  - The replacement block is anchored by a unique sentinel comment so we
    can find it reliably.

Usage:
    python3 scripts/expand_dsa_practice.py
"""
from pathlib import Path
import subprocess, sys

ROOT = Path(__file__).resolve().parent.parent
GEN = ROOT / 'scripts' / 'write_practice_plans.py'

OLD_SENTINEL = "# DSA topics not handled above"
NEW_SENTINEL = "# DSA topics not handled above (EXPANDED by expand_dsa_practice.py)"

# 6-8 challenges per DSA topic, all topic-specific MCQs.
DSA_BLOCK = '''# DSA topics not handled above (EXPANDED by expand_dsa_practice.py) --
# every topic gets 6-8 concept-drill questions covering complexity, operations,
# common pitfalls, and language API.  When the dedicated visualiser components
# ship for tree/linked-list/etc., these drills stay as a knowledge layer on top.
for t, label, items in [
  ('dsa-java-linked-lists', 'linked lists', [
    ('mcq', 'Head insertion in a singly linked list is:', ['O(1)','O(log n)','O(n)','O(n^2)'], 0, 'Only the head reference changes.', None),
    ('mcq', 'Random access by index in a linked list is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 2, 'You must walk node by node.', None),
    ('mcq', 'A singly linked list node holds:', ['value only','value and next','value, prev, next','an array'], 1, None, None),
    ('mcq', 'A doubly linked list node holds:', ['value only','value and next','value, prev, next','two nexts'], 2, None, None),
    ('mcq', "Floyd's cycle detection uses:", ['Sorting','Slow and fast pointers','A heap','Binary search'], 1, 'Tortoise/hare.', None),
    ('multi', 'Which references should you track during iterative reverse?', ['prev','cur','next','root'], [0,1,2], 'Save next BEFORE rewiring.', None),
    ('mcq', 'Find the middle with fast/slow pointers is:', ['O(1)','O(log n)','O(n)','O(n^2)'], 2, None, None),
    ('mcq', "Java's LinkedList implements:", ['List only','Deque only','List and Deque','Set'], 2, None, None),
  ]),
  ('dsa-java-stacks', 'stacks', [
    ('mcq', 'A stack is:', ['FIFO','LIFO','Random','Heap-ordered'], 1, 'Last in, first out.', None),
    ('mcq', 'Push/pop on a stack (amortised) is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 0, None, None),
    ('mcq', 'Balanced parentheses uses a stack to:', ['Sort','Track open brackets','Compress','Hash'], 1, None, None),
    ('mcq', 'Java class for a stack of ints, preferred today:', ['java.util.Stack','java.util.Vector','Deque/ArrayDeque','PriorityQueue'], 2, 'ArrayDeque is fastest.', None),
    ('mcq', 'Reverse a string with a stack is:', ['O(1)','O(log n)','O(n)','O(n^2)'], 2, None, None),
    ('mcq', 'A monotonic stack stores:', ['Random values','Values in increasing or decreasing order','Hashes','Pointers only'], 1, None, None),
    ('mcq', 'StackOverflowError in Java is caused by:', ['Memory leak in heap','Deep recursion','Too many threads','Network loop'], 1, None, None),
  ]),
  ('dsa-java-queues', 'queues', [
    ('mcq', 'A queue is:', ['LIFO','FIFO','Priority','Sorted'], 1, 'First in, first out.', None),
    ('mcq', 'enqueue/dequeue on ArrayDeque is:', ['O(1) amortised','O(log n)','O(n)','O(n log n)'], 0, None, None),
    ('mcq', 'A PriorityQueue in Java is backed by a:', ['Hashmap','Min-heap','Red-black tree','Array of linked lists'], 1, None, None),
    ('mcq', 'BFS on a graph uses a:', ['Stack','Queue','Heap','Trie'], 1, None, None),
    ('mcq', 'A circular buffer (ring buffer) is useful for:', ['Bounded FIFO with O(1) ops','Random access','Sorted output','Hashing'], 0, None, None),
    ('mcq', 'Deque means:', ['Double-ended queue','Decreasing queue','Detached queue','Deduplicating queue'], 0, None, None),
    ('mcq', "Java's BlockingQueue is used for:", ['Single-threaded code','Producer-consumer threading','GC','Logging'], 1, None, None),
  ]),
  ('dsa-java-binary-trees', 'binary trees', [
    ('mcq', 'BST in-order traversal yields:', ['Reverse order','Sorted ascending','Random','Pre-order'], 1, 'Left, root, right.', None),
    ('mcq', 'Pre-order traversal visits:', ['Left, root, right','Root, left, right','Left, right, root','Right, root, left'], 1, None, None),
    ('mcq', 'Post-order traversal is:', ['Left, root, right','Root, left, right','Left, right, root','Right, root, left'], 2, None, None),
    ('mcq', 'A complete binary tree:', ['Has all levels full except possibly the last (filled left)','Has random shape','Is always balanced','Has no leaves'], 0, None, None),
    ('mcq', 'BST search on a BALANCED tree is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 1, None, None),
    ('mcq', 'BST search on a DEGENERATE (linked-list-shaped) tree is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 2, None, None),
    ('mcq', 'LCA (Lowest Common Ancestor) in a BST uses:', ['Random walk','BST property (compare values)','BFS only','DFS only'], 1, None, None),
    ('mcq', 'Tree height of a single-node tree is:', ['-1','0','1','2'], 1, None, None),
  ]),
  ('dsa-java-trees', 'trees (general)', [
    ('mcq', 'A balanced BST has height:', ['O(1)','O(log n)','O(n)','O(n^2)'], 1, None, None),
    ('mcq', 'Red-black trees guarantee:', ['O(1) insert','O(log n) all ops','O(n) insert','Unbalanced shape'], 1, None, None),
    ('mcq', 'AVL trees are:', ['Self-balancing BSTs (strict)','Hashmaps','Tries','Heaps'], 0, None, None),
    ('mcq', 'A segment tree supports:', ['O(1) updates','O(log n) range queries and updates','O(n) only','O(n log n) only'], 1, None, None),
    ('mcq', 'A Fenwick (BIT) tree is best for:', ['Prefix sums with updates','Sorting','Hashing','Graph BFS'], 0, None, None),
    ('multi', 'Common balanced-BST implementations:', ['Red-black','AVL','Treap','Linked list'], [0,1,2], None, None),
    ('mcq', "TreeMap in Java is backed by:", ['Hashmap','Red-black tree','Trie','Heap'], 1, None, None),
  ]),
  ('dsa-java-graphs-basics', 'graph basics', [
    ('mcq', 'BFS uses a:', ['Stack','Queue','Heap','Tree'], 1, None, None),
    ('mcq', 'DFS uses a:', ['Queue','Stack (or recursion)','Heap','Set'], 1, None, None),
    ('mcq', 'BFS finds shortest path on:', ['Unweighted graph','Negative-weight graph','Weighted graph','DAG only'], 0, None, None),
    ('mcq', 'Adjacency LIST uses memory:', ['O(V^2)','O(V+E)','O(E^2)','O(1)'], 1, None, None),
    ('mcq', 'Adjacency MATRIX uses memory:', ['O(V^2)','O(V+E)','O(E)','O(log V)'], 0, None, None),
    ('mcq', 'Detecting a cycle in an undirected graph uses:', ['Union-Find or DFS','Sorting','Hashing only','Binary search'], 0, None, None),
    ('multi', 'Which traversals visit every node once?', ['BFS','DFS','Heapify','Dijkstra'], [0,1,3], None, None),
  ]),
  ('dsa-java-graphs-advanced', 'graphs (advanced)', [
    ('mcq', "Dijkstra with binary heap is:", ['O(V+E)','O((V+E) log V)','O(V^2)','Negative-edge safe'], 1, None, None),
    ('mcq', 'Bellman-Ford handles:', ['Only positive edges','Negative edges, detects negative cycles','Only DAGs','Trees only'], 1, None, None),
    ('mcq', 'Topological sort is defined on:', ['Any graph','DAGs','Trees','Cyclic graphs'], 1, None, None),
    ('mcq', 'Floyd-Warshall solves:', ['Single-source shortest paths','All-pairs shortest paths','Max flow','MST'], 1, None, None),
    ('mcq', 'Floyd-Warshall is:', ['O(V+E)','O(V log V)','O(V^2)','O(V^3)'], 3, None, None),
    ('mcq', "Kruskal's MST uses:", ['Union-Find + sort edges','BFS','DFS only','Heap of nodes'], 0, None, None),
    ('mcq', "Prim's MST uses:", ['Union-Find','Priority queue of edges','DFS','Topo sort'], 1, None, None),
  ]),
  ('dsa-java-tries', 'tries', [
    ('mcq', 'Trie lookup is:', ['O(1)','O(L) where L is key length','O(n) where n is number of keys','O(log n)'], 1, None, None),
    ('mcq', 'A trie shines for:', ['Numeric range queries','Prefix search / autocomplete','Sorting','Hash maps'], 1, None, None),
    ('mcq', 'Memory for a trie can be reduced via:', ['Compression (radix/Patricia trie)','Sorting','Hashing keys','Heapify'], 0, None, None),
    ('mcq', 'A trie node typically stores:', ['One pointer','A map/array of children + isEnd','Just isEnd','A hash'], 1, None, None),
    ('mcq', 'Inserting N keys of total length M is:', ['O(N)','O(M)','O(M log N)','O(NM)'], 1, None, None),
    ('mcq', 'Find all words starting with prefix P (length p) on a trie with K matches is roughly:', ['O(p)','O(p + K)','O(N)','O(N log N)'], 1, None, None),
  ]),
  ('dsa-java-heaps', 'heaps', [
    ('mcq', 'Min-heap peek is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 0, None, None),
    ('mcq', 'Insert into a binary heap is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 1, None, None),
    ('mcq', 'Extract-min is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 1, None, None),
    ('mcq', 'Build-heap from an array is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 2, 'Sift-down from middle works in linear time.', None),
    ('mcq', 'Top-K largest in a stream uses:', ['Max-heap of size K','Min-heap of size K','Sort','Stack'], 1, 'Keep K smallest seen-so-far in a MIN heap; pop when bigger arrives.', None),
    ('mcq', "Java's PriorityQueue is by default a:", ['Max-heap','Min-heap','Fibonacci heap','Pairing heap'], 1, None, None),
    ('mcq', 'Heap sort is:', ['O(n)','O(n log n)','O(n^2)','O(log n)'], 1, None, None),
  ]),
  ('dsa-java-hashing', 'hashing', [
    ('mcq', 'Hashmap average get is:', ['O(1)','O(log n)','O(n)','O(n log n)'], 0, None, None),
    ('mcq', 'Hashmap WORST-CASE get (lots of collisions) is:', ['O(1)','O(log n)','O(n)','O(n^2)'], 2, None, None),
    ('mcq', 'Load factor too HIGH causes:', ['Faster lookups','More collisions','Less memory','None'], 1, None, None),
    ('mcq', 'Open addressing resolves collisions by:', ['Chaining','Probing other slots','Rehashing the key','Throwing'], 1, None, None),
    ('mcq', 'Separate chaining stores collisions in:', ['Linked list / tree per bucket','A second hash function','Disk','Thread-local'], 0, None, None),
    ('mcq', "Java 8+ HashMap upgrades long collision chains to a:", ['Trie','Balanced tree','Heap','Set'], 1, None, None),
    ('mcq', 'A bad hash function causes:', ['Speed-up','Hot buckets and slow ops','Encryption','Better entropy'], 1, None, None),
    ('multi', 'Properties of a good hash function:', ['Uniform distribution','Fast to compute','Deterministic','Cryptographic'], [0,1,2], None, None),
  ]),
  ('dsa-java-recursion', 'recursion', [
    ('mcq', 'Every recursive function MUST have:', ['A loop','A base case','A class','A return type'], 1, 'Without it, infinite recursion.', None),
    ('mcq', 'Naive fib(n) = fib(n-1)+fib(n-2) is:', ['O(n)','O(log n)','O(2^n)','O(n^2)'], 2, 'Tree branches twice each level.', None),
    ('mcq', 'Tail recursion is:', ['Recurse before doing work','Recurse as the last action','Always iterative','Always stack-less'], 1, None, None),
    ('mcq', 'A recursion-stack overflow in Java throws:', ['OutOfMemoryError','StackOverflowError','IllegalStateException','RuntimeException'], 1, None, None),
    ('mcq', 'Memoising fib(n) makes it:', ['O(2^n)','O(n)','O(log n)','O(n log n)'], 1, None, None),
    ('mcq', 'Tower of Hanoi for n disks needs:', ['n moves','2n moves','2^n - 1 moves','n!'], 2, None, None),
    ('multi', 'Common base-case mistakes:', ['Forgetting base case','Recursing without progress','Base case unreachable','Setting return type'], [0,1,2], None, None),
  ]),
  ('dsa-java-dp-intro', 'DP intro', [
    ('mcq', 'Memoisation = ', ['Top-down DP','Bottom-up DP','Iteration','Greedy'], 0, None, None),
    ('mcq', 'Tabulation = ', ['Top-down DP','Bottom-up DP','Greedy','Backtracking'], 1, None, None),
    ('mcq', 'DP applies when a problem has:', ['No structure','Optimal substructure + overlapping subproblems','Random recursion','No subproblems'], 1, None, None),
    ('mcq', 'Climbing stairs (1 or 2 at a time) for n=5 has solutions:', ['3','5','8','13'], 2, None, None),
    ('mcq', 'Memoising fib(n) reduces it from O(2^n) to:', ['O(1)','O(log n)','O(n)','O(n log n)'], 2, None, None),
    ('mcq', '0/1 Knapsack with capacity W and n items is:', ['O(nW)','O(n)','O(n log n)','O(n^2)'], 0, None, None),
    ('mcq', "Coin-change min coins for amount A and k denominations is:", ['O(A)','O(kA)','O(A log A)','O(2^A)'], 1, None, None),
  ]),
  ('dsa-java-dp-sequences', 'DP on sequences', [
    ('mcq', 'LCS (longest common subsequence) of strings of length n,m is:', ['O(nm)','O(n)','O(n log n)','O(n^2 log n)'], 0, None, None),
    ('mcq', 'LIS (longest increasing subsequence) with patience/BS is:', ['O(n)','O(n log n)','O(n^2)','O(n!)'], 1, None, None),
    ('mcq', 'Edit distance (Levenshtein) is:', ['O(n+m)','O(nm)','O(n log m)','O((n+m)^2)'], 1, None, None),
    ('mcq', 'Space optimisation of LCS/edit-distance brings memory to:', ['O(1)','O(min(n,m))','O(n+m)','O(nm)'], 1, 'Roll two rows only.', None),
    ('mcq', 'LPS (longest palindromic subsequence) reduces to:', ['LCS of s and reverse(s)','LIS','BFS','Greedy'], 0, None, None),
    ('mcq', 'Matrix chain multiplication is:', ['O(n)','O(n log n)','O(n^3)','O(2^n)'], 2, None, None),
  ]),
]:
    concept_default(t, label, items)
'''

text = GEN.read_text()

if NEW_SENTINEL in text:
    print('Already expanded — nothing to do.')
    sys.exit(0)

# Find the existing DSA block: from "# DSA topics not handled above" through
# the next "]:\n    concept_default(t, label, items)\n" that closes it.
start = text.find(OLD_SENTINEL)
if start == -1:
    raise SystemExit('Could not find DSA sentinel in write_practice_plans.py')

# Walk forward to find the closing "]:" + "    concept_default(t, label, items)"
# pattern after the start.
end_marker = ']:\n    concept_default(t, label, items)\n'
end = text.find(end_marker, start)
if end == -1:
    raise SystemExit('Could not find end of DSA block')
end += len(end_marker)

new_text = text[:start] + DSA_BLOCK + text[end:]
GEN.write_text(new_text)
print(f'patched write_practice_plans.py  (added DSA expansion)')

# Re-run the generator so practicePlans.ts is refreshed.
print('regenerating practicePlans.ts...')
res = subprocess.run([sys.executable, str(GEN)], capture_output=True, text=True)
print(res.stdout.strip())
if res.returncode != 0:
    print(res.stderr)
    sys.exit(res.returncode)

