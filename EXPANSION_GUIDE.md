# DSA Topics Expansion Guide

## ✅ Completed (4 topics)
- dsa-java-arrays: 20q, 8fc 
- dsa-java-strings: 20q, 8fc 
- dsa-java-linked-lists: NEEDS 15 MORE QUESTIONS (currently 5)
- dsa-java-stacks: NEEDS 15 MORE QUESTIONS (currently 5, but has 8fc)

## 📝 Pattern to Follow

For each topic, you need to add **15 more questions** (from 5 to 20) and **3 more flashcards** (from 5 to 8).

### Example: How to Expand Linked-Lists

Current code in gen_dsa_topics.py (around line 218-224):
```python
[
    mcq("djll", 1, ...), 
    mcq("djll", 2, ...),
    code_output("djll", 3, ...),
    mcq("djll", 4, ...),
    multi("djll", 5, ...),
],
```

Should become:
```python
[
    mcq("djll", 1, "Head insertion in a singly linked list is:", ["O(1)", "O(log n)", "O(n)", "O(n^2)"], 0, "Only a few references change.", ["linked-list"]),
    mcq("djll", 2, "Floyd's cycle detection uses:", ["Sorting", "Slow and fast pointers", "A heap", "Binary search"], 1, "The fast pointer catches the slow pointer in a cycle.", ["cycle"]),
    mcq("djll", 3, "Random access by index in a linked list is:", ["O(1)", "O(log n)", "O(n)", "O(n log n)"], 2, "You must traverse node by node.", ["complexity"]),
    code_output("djll", 4, "After reversing 1->2->3, the new head value is:", "// reverse(1->2->3) returns the new head", ["1", "2", "3", "null"], 2, "The list becomes 3->2->1.", ["reversal"]),
    multi("djll", 5, "Which references are commonly tracked during iterative reversal?", ["prev", "cur", "next", "root"], [0, 1, 2], "prev/cur/next prevent losing the rest of the list.", ["reversal"]),
    # ADD 15 MORE LIKE THESE:
    mcq("djll", 6, "Singly linked list node has:", ["Only value", "Value and next", "Value, prev, next", "Array of values"], 1, "Single forward pointer.", [" structure"]),
    mcq("djll", 7, "Doubly linked list node has:", ["Only value", "Value and next", "Value, prev, next", "Two nexts"], 2, "Bidirectional pointers.", ["structure"]),
    mcq("djll", 8, "Find middle of list (fast/slow):", ["O(1)", "O(log n)", "O(n)", "O(n^2)"], 2, "Slow pointer reaches middle when fast reaches end.", ["two-pointers"]),
    # ... continue to djll-q20
],
```

### Question Types to Mix:
1. **mcq** - Multiple choice (1 answer)
2. **multi** - Multiple correct answers
3. **code_output** - What does code print?
4. **mcq** with different topics (complexity, Java API, patterns, algorithms)

### Flashcard Pattern:
From 5 cards to 8 cards. Example for linked-lists:

Current (5 cards):
```python
cards("djll", [("Singly node fields", "value and next."), ("Doubly node fields", "value, prev, next."), ...], "linked-list")
```

Expand to (8 cards):
```python
cards("djll", [
    ("Singly node fields", "value and next."), 
    ("Doubly node fields", "value, prev, next."), 
    ("Fast/slow use", "Middle or cycle detection."), 
    ("Reverse list space", "O(1) iterative."), 
    ("LinkedList in Java", "Implements List and Deque."), 
    ("Floyd cycle detect", "Fast moves 2, slow moves 1."), 
    ("Dummy node benefit", "Simplifies head insert/delete."), 
    ("K-th from end", "Two pointers k apart.")
], "linked-list")
```

## 🎯 Remaining Topics to Expand (14 topics)

Each needs +15 questions and +3 flashcards:

1. **dsa-java-queues** - Add queue patterns, BFS questions, circular queue
2. **dsa-java-hashing** - HashMap/HashSet, collision handling, load factor
3. **dsa-java-recursion** - Base cases, stack overflow, memoization
4. **dsa-java-sorting** - Quicksort, mergesort, stability, complexity
5. **dsa-java-searching** - Binary search variations, rotated arrays
6. **dsa-java-binary-trees** - Traversals, BST properties, LCA
7. **dsa-java-heaps** - PriorityQueue, heapify, top-k problems
8. **dsa-java-graphs-basics** - Adjacency representations, BFS/DFS
9. **dsa-java-graphs-advanced** - Dijkstra, topological sort, MST
10. **dsa-java-dp-intro** - Memoization vs tabulation, Fibonacci
11. **dsa-java-dp-sequences** - LCS, LIS, edit distance
12. **dsa-java-tries** - Trie operations, prefix matching
13. **dsa-java-sliding-window** - Fixed/variable window patterns
14. **dsa-java-two-pointers** - Convergence, Dutch flag

## 🔧 How to Edit gen_dsa_topics.py

1. Open `scripts/gen_dsa_topics.py`
2. Find the topic (search for `"dsa-java-queues"` for example)
3. Find its questions list (starts with `[` after the guide)
4. Replace the 5 questions with 20 questions
5. Find its flashcards (search for `cards("djq"` or similar)
6. Replace 5 flashcards with 8 flashcards
7. Save and run: `python3 scripts/gen_dsa_topics.py --overwrite`

## ✅ Verify

After each edit, run:
```bash
python3 -c "
import json
from pathlib import Path
for p in sorted(Path('src/content/topics').glob('dsa-java-*.json')):
    data = json.loads(p.read_text())
    q = len(data['questions'])
    status = '✓' if q >= 20 else '✗'
    print(f'{status} {p.name}: {q} questions')
"
```

Target: All 18 topics showing ✓ with 20 questions each.


---

## 🖥️ Custom per-topic Practice (NEW architecture)

Practice is no longer "the same Linux terminal stuffed onto every topic". Each
topic now opens the practice mode that matches its subject:

| Kind | Component | Topics |
|---|---|---|
| `terminal` | `TerminalPractice` (legacy Linux sim) | linux, git, docker, k8s, ci-cd, pycharm, aws-* |
| `code-python` | `CodeRunnerPractice` (lang=python) | all python-* |
| `code-js` | `CodeRunnerPractice` (lang=javascript) | all ts-*, react-*, angular-* |
| `code-java` | `CodeRunnerPractice` (lang=java) | java-multithreading, java-concurrency-advanced |
| `sql-console` | `SqlConsolePractice` | relational-databases, relational-databases-sql, sql-advanced, embedded-databases, database-internals |
| `array-lab` | `ArrayLabPractice` | dsa-java-arrays, -strings, -sorting, -searching, -sliding-window, -two-pointers |
| `concept-drill` | `ConceptDrillPractice` | everything else (finance, security, system design, networking, AI, remaining DSA, foundations…) |

Specialty visualisers (`linked-list-lab`, `tree-lab`, `hash-map-lab`,
`recursion-tracer`, `prompt-playground`, `network-sim`, `system-design`) are
already wired in the registry. Their topics currently fall through to
`concept-drill` until the dedicated React components are written — adding one
is purely additive (drop in `src/components/practice/<Kind>Practice.tsx`,
add it to `renderKind()` in `Practice.tsx`).

### Files
```
src/lib/practiceRegistry.ts       ← kindForTopic(id) — single source of truth
src/content/practicePlans.ts      ← auto-generated content for ALL 105+ topics
src/components/practice/
    types.ts                      ← shared interfaces
    CodeRunnerPractice.tsx        ← Python / JS / Java editor + grader
    SqlConsolePractice.tsx        ← mini-SQL engine + tables
    ArrayLabPractice.tsx          ← live array visualiser + sandbox
    ConceptDrillPractice.tsx      ← MCQ / multi / fill / order drill
src/routes/Practice.tsx           ← lazy-loads the right component per kind
src/routes/practiceLinuxBridge.ts ← bridge to the legacy Linux labs
```

### Editing or adding a topic's challenges
1. Open `scripts/write_practice_plans.py`.
2. Either reuse `concept_default(...)` or write a richer `plan(...)` block with
   `cc()` (code), `sqlc()` (SQL), `arr()` (array lab), or `mcq/multi/fill/order`
   helpers for drills.
3. Run `python3 scripts/write_practice_plans.py` — it regenerates the TS file.
4. To change a topic's kind, edit `kindForTopic()` in `src/lib/practiceRegistry.ts`.

### Architecture installer
The TSX components themselves are kept as plain-text payloads in
`scripts/_payloads/architecture/*.txt` and installed by
`python3 scripts/gen_practice_architecture.py`. This avoids the heredoc-
corruption that earlier broke the terminal session.

```
python3 scripts/write_practice_payloads.py     # writes payloads to _payloads/architecture/
python3 scripts/gen_practice_architecture.py   # copies payloads into src/
python3 scripts/write_practice_plans.py        # regenerates src/content/practicePlans.ts
npm run build                                  # verify TypeScript compiles
```

### Terminal labs now live INSIDE each topic JSON

Previously the Linux Essentials curriculum was hand-written inline in
`src/content/practice.ts` (10 labs, 87 challenges).  That data has been
moved into `src/content/topics/foundations/linux-essentials.json` under a
new top-level `practice` field, so **every topic carries its own lab data
next to its quiz, flashcards, and guide** — exactly the same place all the
other content lives.

The runtime grader / FS simulator in `practice.ts` is unchanged.  At
startup it compiles each topic's JSON `practice` block into the same
`TopicPractice` shape that `TerminalPractice` consumes:

* `expectCommand: "^pwd$"` → `new RegExp("^pwd$")`
* `expectFs: { "kind": "cwd", "path": "/etc" }` → `(fs) => fs.cwd === '/etc'`
* `expectFs: { "kind": "fileContent", "path": "/home/student/notes.txt", "matches": "Hello" }` → `fileAt + regex.test`
* `setup: { "scratchDir": "...", "files": { "name": "content" } }` → uses the existing universal `applyTheme(fs, ...)` seeder

#### `FsCheck` DSL (see `src/content/schema.ts`)

```ts
type FsCheck =
  | { kind: 'cwd';          path: string }
  | { kind: 'fileExists';   path: string }
  | { kind: 'fileMissing';  path: string }
  | { kind: 'dirExists';    path: string }
  | { kind: 'dirMissing';   path: string }
  | { kind: 'fileContent';  path: string; matches: string; flags?: string }
  | { kind: 'filePerms';    path: string; perms: string }
  | { kind: 'fileOwner';    path: string; owner: string }
  | { kind: 'envHas';       name: string }
  | { kind: 'envMissing';   name: string }
  | { kind: 'and';          checks: FsCheck[] }
  | { kind: 'or';           checks: FsCheck[] }
  | { kind: 'not';          check:  FsCheck }
```

#### Auto-generator: `scripts/gen_topic_practice.py`

Run after adding any new topic JSON:

```bash
python3 scripts/gen_topic_practice.py
```

It picks a **theme** per topic (python / typescript / react / angular /
java / aws / devops / sql / git / ai / network / security / finance /
scratch) by inspecting the topic id, title, and unit number — the same
selector `themeForTopic()` uses inside `practice.ts`.  Each theme gets:

* **Lab A** — Find your way (`pwd`, `ls`, `cd`, `tree`, `stat`, `file`)
* **Lab B** — Create / copy / move / delete (`mkdir`, `touch`, `cp`,
  `mv`, `rm`, `mkdir -p`)
* **Lab C** — Read & search topic notes (`cat`, `head`, `tail`, `wc`,
  `grep -i/-n/-c/-r`) — prompts reference the topic's keyword.
* **Lab D** — Pipe & transform topic files (`|`, `>`, `>>`, `sort`,
  `uniq`, `cut`, `tr`, `sed`, `awk`, `tee`)
* **Lab E** — System & tooling tour (`ps`, `df`, `du`, `free`,
  `uptime`, `chmod`, `tar`, `curl`, `ssh`, `find`, `history`, `which`,
  `man`, `export`)

The script is idempotent: if a topic already has a `practice` block
(hand-written or previously generated) it's skipped, so you can safely
re-run after editing.

#### How to add a hand-written lab curriculum for any topic

1. Open the topic's JSON (e.g. `src/content/topics/foundations/git-fundamentals.json`).
2. Add a `practice` object next to `questions` / `flashcards`:

```jsonc
{
  // ...existing topic fields...
  "practice": {
    "intro": "Practise the core Git workflow in your browser.",
    "labs": [
      {
        "id": "git-basics",
        "title": "🔧 Lab 1 · init / add / commit",
        "description": "## Goal\nCreate your first repo.",
        "setup": {
          "scratchDir": "/home/student/git-lab",
          "files": { "README.md": "# Hello git\n" }
        },
        "challenges": [
          { "id": "g-init",   "prompt": "Initialise a new git repo.",
            "expectCommand": "^git\\s+init" },
          { "id": "g-add",    "prompt": "Stage README.md.",
            "expectCommand": "^git\\s+add\\s+.*README\\.md" },
          { "id": "g-commit", "prompt": "Commit with message \"first\".",
            "expectCommand": "^git\\s+commit\\s+.*-m\\s+[\"']first[\"']" }
        ]
      }
    ]
  }
}
```

3. Done — no code changes needed.  `getPractice(topicId)` automatically picks
   up the JSON block on next reload.  If a topic has no `practice` field,
   the universal `defaultPracticeFor(...)` fallback still produces 5 themed
   labs auto-seeded for the topic's language (Python/SQL/Docker/…).

### Legacy fallback ("universal" auto-generated labs)
The original Linux simulator (~1300 lines, ~80 commands) and the universal
auto-themed labs in `defaultPracticeFor(...)` are unchanged.  Topics that
don't ship a custom `practice` block STILL get a full 5-lab terminal
practice with files relevant to their subject area.

---

## 🆕 Automatic practice expansion — quiz-equivalent practice for every topic

Every drill-eligible topic now gets **≥15 practice challenges** mined straight
from its quiz questions, so practice and quiz reinforce each other. This is
fully automatic — you do **not** need to hand-author 15 challenges per topic.

### Two automatic passes in `scripts/write_practice_plans.py`

* **Pass 1 — Expand existing plans.** For each topic that already has a
  hand-written `plan(...)` block but fewer than 15 challenges, the script reads
  `src/content/topics/<unit>/<topic>.json`, converts its `questions[]` entries
  into `DrillChallenge` literals (`mcq`, `multi`, `fillBlank`, `order`,
  `codeOutput` → drill kinds; `match` is skipped — unsupported by ConceptDrill),
  and splices them in before the closing `\n  ],\n}` needle of the plan body.
* **Pass 2 — Synthesise plans from scratch.** For each topic that has **no**
  hand-written plan and is drill-eligible (not python/ts/react/angular/java
  code, not sql, not array-lab, not a terminal lab), the script generates a
  brand-new plan filled entirely with mined questions.

### Topics excluded from auto-expansion (by design)

* `code-python` / `code-js` / `code-java` → use `CodeRunnerPractice` (editor + grader)
* `sql-console` → use `SqlConsolePractice` (mini-SQL engine)
* `array-lab` → use `ArrayLabPractice` (live visualiser)
* `terminal` → use the legacy Linux/Git/Docker/K8s/CI-CD/PyCharm/AWS sim, and they additionally **opt out of the MCQ supplement** so the Practice page shows ONLY the section-wise hands-on labs (Filesystem Navigation, Permissions, Pipes, Processes, …) — exactly like the original Linux Essentials experience. The 15-MCQ review-drill that other non-drill topics get rendered underneath is **suppressed** for these topics in both `Practice.tsx` and `scripts/write_practice_plans.py`.
* These are tracked in `NON_DRILL_TOPICS` / `_is_drill_topic()` / `_is_terminal_topic()` inside `write_practice_plans.py`.

### Terminal topic UX (Linux / Git / Docker / K8s / CI-CD / PyCharm / AWS)

`LinuxTerminalAdapter` in `src/routes/Practice.tsx` mounts the legacy `<TerminalPractice>` with **all** section-wise labs of the topic — not just lab #1.  It adds:

* A horizontal **lab picker** (pill row) at the top — tap any pill to switch labs, completed labs go green with ✓.
* **Prev lab / Next unfinished lab** pager buttons under the terminal.
* A **← Back to topic** button that takes you back to the topic page.
* A **🎉 All labs complete** panel with a single Back-to-topic CTA when every lab is done.
* Per-lab progress is persisted under `csm:practice:<topicId>:labs` via `src/lib/practiceStore.ts` (single source of truth for ALL practice persistence). Completing one lab merges into the existing map — it can never wipe other labs.

### Persistence (across refresh, new tab, lab switch)

`src/lib/practiceStore.ts` owns everything:

* `csm:practice:<topicId>` — flat `{ completed: string[] }` for any topic (used by Concept-Drill / Code / SQL / Array).
* `csm:practice:<topicId>:labs` — `{ [labId]: string[] }` for terminal topics; the per-topic flat set is auto-derived as the union.
* Every write uses `addCompleted()` which **MERGES** (set-union) — never overwrites. This eliminates the bug where finishing challenge N wiped challenges 1..N-1.
* Every read fires through `loadCompleted()` / `loadLabFlatCompleted()` and is wired to the practice components via an `initialDone` prop, so the `done` set is hydrated **at mount time** — refresh or open-new-tab keeps the green ticks.
* `subscribePracticeChanges(topicId, cb)` listens for the `storage` event (cross-tab) and a custom `csm:practice-changed` event (same-tab), so multiple `<Practice>` views stay in sync automatically.

### Workflow when you add or edit a topic

```bash
# 1. Write or edit src/content/topics/<unit>/<topic>.json
#    (must have at least 15 questions for full expansion — 20 is the standard)
# 2. Regenerate practice plans (auto-mines new questions):
python3 scripts/write_practice_plans.py
# 3. Verify every topic has ≥15 challenges (drill topics) or a terminal lab:
python3 scripts/audit_practice.py
# 4. Verify TypeScript still compiles:
npm run build
```

### `scripts/audit_practice.py`

CI-friendly verifier — exits non-zero if any drill-eligible topic has fewer
than 15 challenges. Treats `terminal`-kind topics as healthy (they use the
legacy Linux sim, not `practicePlans.ts`). Current state: **123/123 topics
healthy**.

### `scripts/audit_untaught_topics.py`

Companion coverage audit for guide quality. It scans topic JSONs and reports
potential mismatches where lab commands or quiz tags are not taught in the
guide text.

```bash
python3 scripts/audit_untaught_topics.py > docs_untaught_audit.txt
```

Use alongside `audit_practice.py`: one checks practice volume/shape, this one
checks whether practiced/quizzed concepts are actually taught.

See `CONTENT_ALIGNMENT_AUDIT.md` for the latest triage snapshot.

### Navigation UX (mobile-friendly)

All four practice components (`ConceptDrillPractice`, `CodeRunnerPractice`,
`SqlConsolePractice`, `ArrayLabPractice`) mount a shared
`<PracticeNav />` footer that provides:

* **Prev / Next-unsolved / Next** pager buttons (always visible on iPhone)
* **Auto-advance** to the next unsolved challenge ~900–1100 ms after a pass
* **🎉 All-done panel** with a single "Back to topic" CTA when every challenge
  is solved
* The top bar now uses `sm:` breakpoints + a card-style back button + a
  vertical divider so the `←`, title, and XP/Streak/Hearts cluster never
  overlap on small screens.

