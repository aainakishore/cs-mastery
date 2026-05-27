"""Domain-specific practice generators for the `dsa-java/` folder.

19 DSA topics, each pinned to a tiny `Solution.java` showcasing the
algorithm/data-structure plus an `input.txt` for IO drills.  Labs walk
the learner through:

  Lab 1 - inspect Solution.java + input.txt, count lines, grep keywords
  Lab 2 - locate the algorithmic pattern (sort/swap/dp/bfs/etc.) and the
          base / recursive cases / loop invariants

A single `_make()` helper builds the lab block from a topic spec; each
topic's generator is just a tiny dictionary describing its seeded source
and keywords.  This stays hand-written (no shared "5 generic labs"
template) but avoids 19 near-duplicate copy-pastes.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


# ---------------------------------------------------------------------------
# Core builder
# ---------------------------------------------------------------------------
def _make(
    topic_id: str,
    title: str,
    intro_focus: str,
    solution_java: str,
    input_txt: str,
    grep_pattern_label: str,   # human label for Lab 2 prompt
    grep_pattern_regex: str,   # the regex string the grader checks
    extra_keyword: str,        # a second concept to grep
    extra_regex: str,
    add_snippet_label: str,    # what we append
    add_snippet_regex: str,    # what to check after append
) -> dict:
    scratch = f"/home/student/dsa-{topic_id.replace('dsa-java-', '')}"
    files = {
        "Solution.java": solution_java,
        "input.txt": input_txt,
        "README.md": f"# {title}\nTODO: explore.\n",
    }
    return practice(
        intro=(
            f"Practise {title} on a tiny seeded `Solution.java`.  {intro_focus} "
            "We grade `expectCommand` for the unix tools you use (grep/sed/cat/wc) "
            "and `expectFs` content checks for the edits you make."
        ),
        labs=[
            lab(
                "inspect",
                f"📂 Lab 1 · Inspect the {title} solution",
                "## Goal\nRead the seeded source and the input file.\n\n**Commands:** `ls`, `cat`, `head`, `wc`, `find`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("d-cd",     f"Move into the lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("d-ls",     "List every seeded file (`ls`).", expect_command=r"^ls(\s.*)?$"),
                    challenge("d-cat",    "Print `Solution.java`.", expect_command=r"^cat\s+.*Solution\.java"),
                    challenge("d-wc",     "Count lines of `Solution.java` (`wc -l`).",
                              expect_command=r"wc\s+-l\s+.*Solution\.java"),
                    challenge("d-input",  "Print the input file `input.txt`.", expect_command=r"^cat\s+.*input\.txt"),
                    challenge("d-find",   "Find every `.java` file (`find -name`).",
                              expect_command=r"find\s+.*-name\s+[\"']?\*\.java"),
                ],
            ),
            lab(
                "find-pattern",
                f"🔍 Lab 2 · Find the {grep_pattern_label} pattern",
                f"## Goal\nUse grep to locate the {grep_pattern_label} in the solution and the {extra_keyword} site.\n\n"
                "**Commands:** `grep`, `grep -n`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("p-grep-main",  f"Find every line matching the {grep_pattern_label} pattern in `Solution.java`.",
                              expect_command=grep_pattern_regex),
                    challenge("p-line-nos",   f"Show line numbers for the {grep_pattern_label} pattern (`grep -n`).",
                              expect_command=r"grep\s+-n\s+.*Solution\.java"),
                    challenge("p-grep-extra", f"Find every `{extra_keyword}` in `Solution.java`.",
                              expect_command=extra_regex),
                    challenge("p-count",      "COUNT all `for` or `while` loops in `Solution.java` (`grep -Ec`).",
                              expect_command=r"grep\s+-Ec?\s+.*(for|while).*Solution\.java"),
                ],
            ),
            lab(
                "extend",
                f"➕ Lab 3 · Extend the {title} solution",
                f"## Goal\nAppend a {add_snippet_label}.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("e-append", f"Append the {add_snippet_label} to `Solution.java`.",
                              expect_fs=file_content(scratch + "/Solution.java", add_snippet_regex)),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# 19 topic generators (each ~6 lines: just the topic-specific data)
# ---------------------------------------------------------------------------
def gen_arrays() -> dict:
    return _make(
        "dsa-java-arrays", "Arrays in Java",
        "Focus: indexing, traversal, prefix sums, in-place mutation.",
        "class Solution {\n    public int sum(int[] nums) {\n        int total = 0;\n        for (int n : nums) total += n;\n        return total;\n    }\n    public int[] prefix(int[] nums) {\n        int[] p = new int[nums.length + 1];\n        for (int i = 0; i < nums.length; i++) p[i + 1] = p[i] + nums[i];\n        return p;\n    }\n}\n",
        "1 2 3 4 5\n",
        "for-each loop", r"grep\s+.*for\s*\(\s*int\s+\w+\s*:.*Solution\.java",
        "prefix array", r"grep\s+.*\bprefix\b.*Solution\.java",
        "`// TODO: implement reverse()` comment", r"//\s*TODO:\s*implement\s+reverse",
    )


def gen_strings() -> dict:
    return _make(
        "dsa-java-strings", "Strings in Java",
        "Focus: char arrays, StringBuilder, palindromes, anagrams.",
        "class Solution {\n    public boolean isPalindrome(String s) {\n        int l = 0, r = s.length() - 1;\n        while (l < r) {\n            if (s.charAt(l++) != s.charAt(r--)) return false;\n        }\n        return true;\n    }\n    public String reverse(String s) {\n        return new StringBuilder(s).reverse().toString();\n    }\n}\n",
        "racecar\nhello\nlevel\n",
        "two-pointer", r"grep\s+.*\b(l|r|left|right)\b.*Solution\.java",
        "StringBuilder", r"grep\s+.*StringBuilder.*Solution\.java",
        "`// TODO: anagram check` comment", r"//\s*TODO:\s*anagram",
    )


def gen_linked_lists() -> dict:
    return _make(
        "dsa-java-linked-lists", "Linked Lists in Java",
        "Focus: ListNode, next pointers, reverse, cycle detection.",
        "class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }\n\n"
        "class Solution {\n    public ListNode reverse(ListNode head) {\n        ListNode prev = null, cur = head;\n        while (cur != null) {\n            ListNode nxt = cur.next;\n            cur.next = prev;\n            prev = cur;\n            cur = nxt;\n        }\n        return prev;\n    }\n}\n",
        "1 2 3 4 5\n",
        "next pointer", r"grep\s+.*\.next.*Solution\.java",
        "ListNode", r"grep\s+.*ListNode.*Solution\.java",
        "`// TODO: detect cycle` comment", r"//\s*TODO:\s*detect\s+cycle",
    )


def gen_stacks() -> dict:
    return _make(
        "dsa-java-stacks", "Stacks in Java",
        "Focus: Deque<Integer>, LIFO, valid-parentheses pattern.",
        "import java.util.*;\nclass Solution {\n    public boolean isValid(String s) {\n        Deque<Character> st = new ArrayDeque<>();\n        for (char c : s.toCharArray()) {\n            if (c == '(' || c == '[' || c == '{') st.push(c);\n            else if (st.isEmpty() || !matches(st.pop(), c)) return false;\n        }\n        return st.isEmpty();\n    }\n    private boolean matches(char o, char c) {\n        return o == '(' && c == ')' || o == '[' && c == ']' || o == '{' && c == '}';\n    }\n}\n",
        "({[]})\n([)]\n\n",
        "stack push/pop", r"grep\s+.*\.(push|pop)\(.*Solution\.java",
        "Deque", r"grep\s+.*Deque.*Solution\.java",
        "`// TODO: min stack` comment", r"//\s*TODO:\s*min\s+stack",
    )


def gen_queues() -> dict:
    return _make(
        "dsa-java-queues", "Queues and Deques in Java",
        "Focus: Queue / Deque APIs, FIFO, sliding-max with Deque.",
        "import java.util.*;\nclass Solution {\n    public int[] firstNegatives(int[] nums, int k) {\n        Deque<Integer> dq = new ArrayDeque<>();\n        int[] out = new int[nums.length - k + 1];\n        for (int i = 0; i < nums.length; i++) {\n            if (nums[i] < 0) dq.offer(i);\n            if (i >= k - 1) {\n                while (!dq.isEmpty() && dq.peek() <= i - k) dq.poll();\n                out[i - k + 1] = dq.isEmpty() ? 0 : nums[dq.peek()];\n            }\n        }\n        return out;\n    }\n}\n",
        "12 -1 -7 8 -15 30 16 28\n",
        "offer/poll", r"grep\s+.*\.(offer|poll)\(.*Solution\.java",
        "Deque", r"grep\s+.*Deque.*Solution\.java",
        "`// TODO: monotonic queue` comment", r"//\s*TODO:\s*monotonic\s+queue",
    )


def gen_hashing() -> dict:
    return _make(
        "dsa-java-hashing", "Hashing in Java",
        "Focus: HashMap/HashSet, frequency counts, two-sum.",
        "import java.util.*;\nclass Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> seen = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int need = target - nums[i];\n            if (seen.containsKey(need)) return new int[]{seen.get(need), i};\n            seen.put(nums[i], i);\n        }\n        return new int[0];\n    }\n}\n",
        "2 7 11 15\ntarget=9\n",
        "HashMap usage", r"grep\s+.*HashMap.*Solution\.java",
        "containsKey", r"grep\s+.*containsKey.*Solution\.java",
        "`// TODO: subarray sum equals k` comment", r"//\s*TODO:\s*subarray\s+sum",
    )


def gen_sorting() -> dict:
    return _make(
        "dsa-java-sorting", "Sorting Algorithms in Java",
        "Focus: Arrays.sort, comparator, merge / quick sort.",
        "import java.util.*;\nclass Solution {\n    public int[] sorted(int[] nums) {\n        int[] copy = nums.clone();\n        Arrays.sort(copy);\n        return copy;\n    }\n    public List<int[]> sortByFirst(List<int[]> rows) {\n        rows.sort(Comparator.comparingInt(a -> a[0]));\n        return rows;\n    }\n}\n",
        "5 2 8 1 9 3\n",
        "Arrays.sort", r"grep\s+.*Arrays\.sort.*Solution\.java",
        "Comparator", r"grep\s+.*Comparator.*Solution\.java",
        "`// TODO: implement merge sort` comment", r"//\s*TODO:\s*merge\s+sort",
    )


def gen_searching() -> dict:
    return _make(
        "dsa-java-searching", "Searching Algorithms in Java",
        "Focus: linear vs binary search, lower_bound semantics.",
        "class Solution {\n    public int binarySearch(int[] a, int target) {\n        int lo = 0, hi = a.length - 1;\n        while (lo <= hi) {\n            int mid = lo + (hi - lo) / 2;\n            if (a[mid] == target) return mid;\n            if (a[mid] < target) lo = mid + 1;\n            else hi = mid - 1;\n        }\n        return -1;\n    }\n}\n",
        "1 3 5 7 9 11\ntarget=7\n",
        "mid calc (lo + (hi-lo)/2)", r"grep\s+.*lo\s*\+\s*\(hi.*Solution\.java",
        "binary search loop", r"grep\s+.*while\s*\(\s*lo\s*<=?\s*hi.*Solution\.java",
        "`// TODO: lower_bound` comment", r"//\s*TODO:\s*lower_bound",
    )


def gen_recursion() -> dict:
    return _make(
        "dsa-java-recursion", "Recursion in Java",
        "Focus: base case, recursive case, stack growth.",
        "class Solution {\n    public int fact(int n) {\n        if (n <= 1) return 1;        // base case\n        return n * fact(n - 1);       // recursive case\n    }\n    public int fib(int n) {\n        if (n < 2) return n;\n        return fib(n - 1) + fib(n - 2);\n    }\n}\n",
        "5\n10\n\n",
        "recursive call", r"grep\s+.*\bfact\(.*Solution\.java",
        "base case comment", r"grep\s+.*base\s+case.*Solution\.java",
        "`// TODO: memoise fib` comment", r"//\s*TODO:\s*memoise",
    )


def gen_two_pointers() -> dict:
    return _make(
        "dsa-java-two-pointers", "Two Pointers in Java",
        "Focus: l/r pointers, sorted arrays, container with most water.",
        "class Solution {\n    public int maxArea(int[] h) {\n        int l = 0, r = h.length - 1, best = 0;\n        while (l < r) {\n            int area = Math.min(h[l], h[r]) * (r - l);\n            best = Math.max(best, area);\n            if (h[l] < h[r]) l++; else r--;\n        }\n        return best;\n    }\n}\n",
        "1 8 6 2 5 4 8 3 7\n",
        "two-pointer init `int l = 0, r =`", r"grep\s+.*int\s+l\s*=\s*0\s*,\s*r\s*=.*Solution\.java",
        "Math.min/max", r"grep\s+.*Math\.(min|max).*Solution\.java",
        "`// TODO: two-sum sorted` comment", r"//\s*TODO:\s*two-sum",
    )


def gen_sliding_window() -> dict:
    return _make(
        "dsa-java-sliding-window", "Sliding Window in Java",
        "Focus: variable / fixed window, longest-substring patterns.",
        "import java.util.*;\nclass Solution {\n    public int lengthOfLongest(String s) {\n        Set<Character> win = new HashSet<>();\n        int l = 0, best = 0;\n        for (int r = 0; r < s.length(); r++) {\n            while (win.contains(s.charAt(r))) win.remove(s.charAt(l++));\n            win.add(s.charAt(r));\n            best = Math.max(best, r - l + 1);\n        }\n        return best;\n    }\n}\n",
        "abcabcbb\n\n",
        "window expansion `for (int r =`", r"grep\s+.*for\s*\(\s*int\s+r\s*=.*Solution\.java",
        "HashSet window", r"grep\s+.*HashSet.*Solution\.java",
        "`// TODO: min window substring` comment", r"//\s*TODO:\s*min\s+window",
    )


def gen_trees() -> dict:
    return _make(
        "dsa-java-trees", "Tree Data Structures in Java",
        "Focus: TreeNode struct, recursion on subtrees, height.",
        "class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }\n\n"
        "class Solution {\n    public int height(TreeNode r) {\n        if (r == null) return 0;\n        return 1 + Math.max(height(r.left), height(r.right));\n    }\n}\n",
        "[1, 2, 3, null, 4, 5]\n",
        "left/right recursion", r"grep\s+.*\.(left|right).*Solution\.java",
        "TreeNode", r"grep\s+.*TreeNode.*Solution\.java",
        "`// TODO: invertTree` comment", r"//\s*TODO:\s*invertTree",
    )


def gen_binary_trees() -> dict:
    return _make(
        "dsa-java-binary-trees", "Binary Trees in Java",
        "Focus: in-order/pre-order/level-order traversals.",
        "import java.util.*;\nclass TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }\n\n"
        "class Solution {\n    public List<Integer> inorder(TreeNode r) {\n        List<Integer> out = new ArrayList<>();\n        dfs(r, out);\n        return out;\n    }\n    private void dfs(TreeNode r, List<Integer> out) {\n        if (r == null) return;\n        dfs(r.left, out);\n        out.add(r.val);\n        dfs(r.right, out);\n    }\n}\n",
        "[1, null, 2, 3]\n",
        "DFS recursion `dfs(`", r"grep\s+.*\bdfs\(.*Solution\.java",
        "List<Integer> out", r"grep\s+.*List<Integer>.*Solution\.java",
        "`// TODO: level-order BFS` comment", r"//\s*TODO:\s*level-order",
    )


def gen_tries() -> dict:
    return _make(
        "dsa-java-tries", "Tries in Java",
        "Focus: trie nodes, insert, search, prefix match.",
        "class Trie {\n    private Trie[] kids = new Trie[26];\n    private boolean end;\n    public void insert(String w) {\n        Trie node = this;\n        for (char c : w.toCharArray()) {\n            int i = c - 'a';\n            if (node.kids[i] == null) node.kids[i] = new Trie();\n            node = node.kids[i];\n        }\n        node.end = true;\n    }\n}\n",
        "apple app ape\n",
        "trie children array `kids[`", r"grep\s+.*\bkids\[.*Trie\.java|grep\s+.*\bkids\[.*Solution\.java",
        "insert(", r"grep\s+.*\binsert\(.*Trie\.java|grep\s+.*\binsert\(.*Solution\.java",
        "`// TODO: startsWith` comment", r"//\s*TODO:\s*startsWith",
    )


def gen_heaps() -> dict:
    return _make(
        "dsa-java-heaps", "Heaps and PriorityQueue in Java",
        "Focus: PriorityQueue, comparator for max-heap, k-largest.",
        "import java.util.*;\nclass Solution {\n    public int kthLargest(int[] nums, int k) {\n        PriorityQueue<Integer> pq = new PriorityQueue<>();\n        for (int n : nums) {\n            pq.offer(n);\n            if (pq.size() > k) pq.poll();\n        }\n        return pq.peek();\n    }\n}\n",
        "3 2 1 5 6 4\nk=2\n",
        "PriorityQueue usage", r"grep\s+.*PriorityQueue.*Solution\.java",
        "pq.offer/poll/peek", r"grep\s+.*pq\.(offer|poll|peek).*Solution\.java",
        "`// TODO: max-heap via comparator` comment", r"//\s*TODO:\s*max-heap",
    )


def gen_graphs_basics() -> dict:
    return _make(
        "dsa-java-graphs-basics", "Graph Basics in Java",
        "Focus: adjacency list, BFS, DFS.",
        "import java.util.*;\nclass Solution {\n    public List<Integer> bfs(int start, Map<Integer, List<Integer>> adj) {\n        List<Integer> order = new ArrayList<>();\n        Set<Integer> seen = new HashSet<>();\n        Deque<Integer> q = new ArrayDeque<>();\n        q.offer(start); seen.add(start);\n        while (!q.isEmpty()) {\n            int u = q.poll();\n            order.add(u);\n            for (int v : adj.getOrDefault(u, List.of())) {\n                if (seen.add(v)) q.offer(v);\n            }\n        }\n        return order;\n    }\n}\n",
        "0->1 0->2 1->3 2->3\n",
        "BFS queue", r"grep\s+.*\bq\.(offer|poll).*Solution\.java",
        "adjacency map", r"grep\s+.*Map<Integer,\s*List<Integer>>.*Solution\.java",
        "`// TODO: dfs recursion` comment", r"//\s*TODO:\s*dfs",
    )


def gen_graphs_advanced() -> dict:
    return _make(
        "dsa-java-graphs-advanced", "Advanced Graph Algorithms in Java",
        "Focus: Dijkstra, topological sort, Union-Find.",
        "import java.util.*;\nclass Solution {\n    public int[] dijkstra(int n, int[][] edges, int src) {\n        List<int[]>[] g = new List[n];\n        for (int i = 0; i < n; i++) g[i] = new ArrayList<>();\n        for (int[] e : edges) g[e[0]].add(new int[]{e[1], e[2]});\n        int[] dist = new int[n];\n        Arrays.fill(dist, Integer.MAX_VALUE);\n        dist[src] = 0;\n        PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);\n        pq.offer(new int[]{src, 0});\n        while (!pq.isEmpty()) {\n            int[] cur = pq.poll();\n            if (cur[1] > dist[cur[0]]) continue;\n            for (int[] nb : g[cur[0]]) {\n                int nd = cur[1] + nb[1];\n                if (nd < dist[nb[0]]) { dist[nb[0]] = nd; pq.offer(new int[]{nb[0], nd}); }\n            }\n        }\n        return dist;\n    }\n}\n",
        "edges:[[0,1,4],[0,2,1],[1,2,2]] src=0\n",
        "PriorityQueue (heap)", r"grep\s+.*PriorityQueue.*Solution\.java",
        "Integer.MAX_VALUE relaxation", r"grep\s+.*Integer\.MAX_VALUE.*Solution\.java",
        "`// TODO: topo sort Kahn's algo` comment", r"//\s*TODO:\s*topo\s+sort",
    )


def gen_dp_intro() -> dict:
    return _make(
        "dsa-java-dp-intro", "Dynamic Programming Intro in Java",
        "Focus: memoisation vs tabulation, climbing stairs.",
        "import java.util.*;\nclass Solution {\n    public int climb(int n) {\n        int[] dp = new int[Math.max(2, n + 1)];\n        dp[0] = 1; dp[1] = 1;\n        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];\n        return dp[n];\n    }\n}\n",
        "n=5\nn=10\n",
        "`dp[i] = dp[i-1] + dp[i-2]` recurrence", r"grep\s+.*dp\[i\s*-\s*1\].*Solution\.java",
        "for-loop tabulation", r"grep\s+.*for\s*\(\s*int\s+i\s*=\s*2.*Solution\.java",
        "`// TODO: memoised version` comment", r"//\s*TODO:\s*memoised",
    )


def gen_dp_sequences() -> dict:
    return _make(
        "dsa-java-dp-sequences", "DP on Sequences in Java",
        "Focus: LIS, edit distance, longest common subseq.",
        "class Solution {\n    public int lis(int[] nums) {\n        int n = nums.length;\n        int[] dp = new int[n];\n        java.util.Arrays.fill(dp, 1);\n        int best = 0;\n        for (int i = 0; i < n; i++) {\n            for (int j = 0; j < i; j++) {\n                if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);\n            }\n            best = Math.max(best, dp[i]);\n        }\n        return best;\n    }\n}\n",
        "10 9 2 5 3 7 101 18\n",
        "nested loop `for (int j = 0; j < i`", r"grep\s+.*for\s*\(\s*int\s+j\s*=\s*0\s*;\s*j\s*<\s*i.*Solution\.java",
        "dp[i] update", r"grep\s+.*dp\[i\]\s*=\s*Math\.max.*Solution\.java",
        "`// TODO: edit distance` comment", r"//\s*TODO:\s*edit\s+distance",
    )


# ---------------------------------------------------------------------------
# REGISTRY
# ---------------------------------------------------------------------------
TOPIC_GENERATORS = {
    "dsa-java-arrays":           gen_arrays,
    "dsa-java-strings":          gen_strings,
    "dsa-java-linked-lists":     gen_linked_lists,
    "dsa-java-stacks":           gen_stacks,
    "dsa-java-queues":           gen_queues,
    "dsa-java-hashing":          gen_hashing,
    "dsa-java-sorting":          gen_sorting,
    "dsa-java-searching":        gen_searching,
    "dsa-java-recursion":        gen_recursion,
    "dsa-java-two-pointers":     gen_two_pointers,
    "dsa-java-sliding-window":   gen_sliding_window,
    "dsa-java-trees":            gen_trees,
    "dsa-java-binary-trees":     gen_binary_trees,
    "dsa-java-tries":            gen_tries,
    "dsa-java-heaps":            gen_heaps,
    "dsa-java-graphs-basics":    gen_graphs_basics,
    "dsa-java-graphs-advanced":  gen_graphs_advanced,
    "dsa-java-dp-intro":         gen_dp_intro,
    "dsa-java-dp-sequences":     gen_dp_sequences,
}

