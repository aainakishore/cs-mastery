#!/usr/bin/env python3
"""
write_practice_plans.py
=======================

Generates `src/content/practicePlans.ts` — a single file that exports a
dictionary mapping every topic id to its custom practice plan.  The plan
shape varies by "kind": code-python topics have CodeChallenge arrays,
SQL topics have SqlChallenge arrays, etc.

This script writes hand-curated plans for the most common topics and falls
back to topic-aware Concept-Drill plans for everything else.  Every plan
is TOPIC SPECIFIC — no Linux commands are foisted on Python or SQL topics.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT  = ROOT / 'src' / 'content' / 'practicePlans.ts'

# ---------------------------------------------------------------------------
# Helper: emit a CodeChallenge JS object.  Regex patterns are JS literals.
# ---------------------------------------------------------------------------
def cc(cid, prompt, starter, expect_source=None, expect_stdout=None, hint=None):
    out = "{\n"
    out += f"      id: {cid!r},\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      starter: {starter!r},\n"
    if expect_source: out += f"      expectSource: {expect_source},\n"
    if expect_stdout: out += f"      expectStdout: {expect_stdout},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

# ---------------------------------------------------------------------------
# Helper: emit a DrillChallenge.
# ---------------------------------------------------------------------------
def mcq(cid, prompt, choices, correct_idx, explanation=None, hint=None):
    out = "{\n"
    out += f"      id: {cid!r}, kind: 'mcq',\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      choices: {choices!r},\n"
    out += f"      correctIndices: [{correct_idx}],\n"
    if explanation: out += f"      explanation: {explanation!r},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

def multi(cid, prompt, choices, correct_indices, explanation=None, hint=None):
    out = "{\n"
    out += f"      id: {cid!r}, kind: 'multi',\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      choices: {choices!r},\n"
    out += f"      correctIndices: {list(correct_indices)!r},\n"
    if explanation: out += f"      explanation: {explanation!r},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

def fill(cid, prompt, blanks, explanation=None, hint=None):
    out = "{\n"
    out += f"      id: {cid!r}, kind: 'fill',\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      blanks: {blanks!r},\n"
    if explanation: out += f"      explanation: {explanation!r},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

def order(cid, prompt, ordered_items, explanation=None, hint=None):
    out = "{\n"
    out += f"      id: {cid!r}, kind: 'order',\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      ordered: {ordered_items!r},\n"
    if explanation: out += f"      explanation: {explanation!r},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

def sqlc(cid, prompt, expect_query=None, expect_rows=None, starter='', hint=None):
    out = "{\n"
    out += f"      id: {cid!r},\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      starter: {starter!r},\n"
    if expect_query: out += f"      expectQuery: {expect_query},\n"
    if expect_rows is not None: out += f"      expectRows: {expect_rows!r},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

def arr(cid, prompt, starter_array, starter_code='', expect_array=None, expect_source=None, hint=None):
    out = "{\n"
    out += f"      id: {cid!r},\n"
    out += f"      prompt: {prompt!r},\n"
    out += f"      starterArray: {starter_array!r},\n"
    out += f"      starterCode: {starter_code!r},\n"
    if expect_array: out += f"      expectArray: {expect_array},\n"
    if expect_source: out += f"      expectSource: {expect_source},\n"
    if hint: out += f"      hint: {hint!r},\n"
    out += "    }"
    return out

# ===========================================================================
# Per-topic plan builders.  Each returns a (topicId, body) tuple where body
# is the JS object literal for the plan (intro + challenges array).
# ===========================================================================
PLANS = {}        # topic_id -> JS object literal (body string)
PLAN_META = {}    # topic_id -> {'intro': str, 'count': int}  for the auto-expander
# Topics that should NOT be auto-expanded (their plans run a different
# component than ConceptDrill — running quiz questions through a code editor
# would make no sense).  Filled in below as we register each non-drill plan.
NON_DRILL_TOPICS = set()

def plan(topic_id, intro, challenges):
    body = "{\n"
    body += f"  topicId: {topic_id!r},\n"
    body += f"  intro: {intro!r},\n"
    body += f"  challenges: [\n    " + ",\n    ".join(challenges) + "\n  ],\n}"
    PLANS[topic_id] = body
    PLAN_META[topic_id] = {'intro': intro, 'count': len(challenges)}

# ───────────────────────────────────────────────────────────────────────────
# PYTHON topics
# ───────────────────────────────────────────────────────────────────────────
plan('python-fundamentals',
     'Type real Python.  We grade by checking the SOURCE you wrote (the browser does not run Python).',
     [
       cc('py-fund-1', 'Print "hello world".', 'print("hello world")\n',
          expect_source='/print\\(["\\\']hello world["\\\']\\)/i',
          hint='Use the built-in print() function.'),
       cc('py-fund-2', 'Define a variable name = "Ada" and print it.', 'name = "Ada"\nprint(name)\n',
          expect_source='[/name\\s*=\\s*["\\\']Ada["\\\']/, /print\\(name\\)/]'),
       cc('py-fund-3', 'Use an f-string to greet the name.', 'name = "Ada"\nprint(f"hello {name}")\n',
          expect_source='/f["\\\'][^"\\\']*\\{name\\}/'),
       cc('py-fund-4', 'Loop from 0 to 4 inclusive printing each number.', 'for i in range(5):\n    print(i)\n',
          expect_source='/for\\s+\\w+\\s+in\\s+range\\(\\s*5\\s*\\)/'),
       cc('py-fund-5', 'Write a function add(a, b) that returns a+b.  Call it with 2 and 3.', 'def add(a, b):\n    return a + b\n\nprint(add(2, 3))\n',
          expect_source='[/def\\s+add\\s*\\(\\s*a\\s*,\\s*b\\s*\\)/, /return\\s+a\\s*\\+\\s*b/]'),
       cc('py-fund-6', 'Build a list squares = [0,1,4,9,16] using a list comprehension over range(5).',
          'squares = [n*n for n in range(5)]\nprint(squares)\n',
          expect_source='/\\[\\s*\\w+\\s*\\*\\s*\\w+\\s+for\\s+\\w+\\s+in\\s+range\\(\\s*5\\s*\\)\\s*\\]/'),
     ])

plan('python-oop',
     'Practise classes, __init__, methods, inheritance.',
     [
       cc('py-oop-1', 'Define a class Dog with __init__(self, name) and a bark() method that prints "{name}: woof".',
          'class Dog:\n    def __init__(self, name):\n        self.name = name\n    def bark(self):\n        print(f"{self.name}: woof")\n\nDog("Rex").bark()\n',
          expect_source='[/class\\s+Dog\\s*:/, /def\\s+__init__\\s*\\(\\s*self/, /def\\s+bark\\s*\\(\\s*self/]'),
       cc('py-oop-2', 'Add a class attribute species = "Canis familiaris" on Dog.',
          'class Dog:\n    species = "Canis familiaris"\n    def __init__(self, name):\n        self.name = name\n',
          expect_source='/species\\s*=\\s*["\\\']Canis familiaris["\\\']/'),
       cc('py-oop-3', 'Create class Animal with eat(); have Dog(Animal) inherit and override eat to print "crunch".',
          'class Animal:\n    def eat(self): print("munch")\nclass Dog(Animal):\n    def eat(self): print("crunch")\nDog().eat()\n',
          expect_source='[/class\\s+Animal\\s*:/, /class\\s+Dog\\s*\\(\\s*Animal\\s*\\)/]'),
       cc('py-oop-4', 'Use super().__init__ in Dog to set name from Animal.',
          'class Animal:\n    def __init__(self, name): self.name = name\nclass Dog(Animal):\n    def __init__(self, name, breed):\n        super().__init__(name)\n        self.breed = breed\n',
          expect_source='/super\\(\\s*\\)\\.__init__/'),
       cc('py-oop-5', 'Make Dog hashable: define __repr__ returning f"Dog({self.name!r})".',
          'class Dog:\n    def __init__(self, n): self.name = n\n    def __repr__(self): return f"Dog({self.name!r})"\n',
          expect_source='/def\\s+__repr__\\s*\\(\\s*self/'),
     ])

plan('python-error-handling',
     'try / except / finally / raise.',
     [
       cc('py-err-1', 'Wrap int("x") in try/except ValueError, print "bad".',
          'try:\n    int("x")\nexcept ValueError:\n    print("bad")\n',
          expect_source='[/try\\s*:/, /except\\s+ValueError/]'),
       cc('py-err-2', 'Add a finally block that prints "cleanup".',
          'try:\n    pass\nfinally:\n    print("cleanup")\n',
          expect_source='/finally\\s*:/'),
       cc('py-err-3', 'Define a function divide(a,b) that raises ValueError when b==0.',
          'def divide(a, b):\n    if b == 0:\n        raise ValueError("zero")\n    return a / b\n',
          expect_source='/raise\\s+ValueError/'),
       cc('py-err-4', 'Catch multiple exceptions in one except (ValueError, TypeError).',
          'try:\n    pass\nexcept (ValueError, TypeError):\n    pass\n',
          expect_source='/except\\s+\\(\\s*ValueError\\s*,\\s*TypeError\\s*\\)/'),
       cc('py-err-5', 'Create a custom exception class MyError(Exception).',
          'class MyError(Exception):\n    pass\n',
          expect_source='/class\\s+\\w+\\s*\\(\\s*Exception\\s*\\)/'),
     ])

plan('python-functional',
     'map / filter / reduce / lambdas / list comprehensions.',
     [
       cc('py-fn-1', 'Use map and a lambda to double each number in [1,2,3].',
          'print(list(map(lambda x: x*2, [1,2,3])))\n',
          expect_source='/map\\(\\s*lambda\\s+\\w+\\s*:\\s*\\w+\\s*\\*\\s*2/'),
       cc('py-fn-2', 'Use filter and a lambda to keep evens from [1..10].',
          'print(list(filter(lambda x: x % 2 == 0, range(1,11))))\n',
          expect_source='/filter\\(\\s*lambda\\s+\\w+\\s*:\\s*\\w+\\s*%\\s*2\\s*==\\s*0/'),
       cc('py-fn-3', 'reduce sums [1,2,3,4] to 10.',
          'from functools import reduce\nprint(reduce(lambda a,b: a+b, [1,2,3,4]))\n',
          expect_source='/from\\s+functools\\s+import\\s+reduce/'),
       cc('py-fn-4', 'Use a list comprehension for squares of 0..4 conditional on n%2==0.',
          'print([n*n for n in range(5) if n % 2 == 0])\n',
          expect_source='/\\[.*for\\s+\\w+\\s+in\\s+range.*if\\s+\\w+\\s*%\\s*2\\s*==\\s*0\\s*\\]/'),
       cc('py-fn-5', 'Use a dict comprehension to map char->index for "abc".',
          'print({c: i for i, c in enumerate("abc")})\n',
          expect_source='/\\{\\s*\\w+\\s*:\\s*\\w+\\s+for\\s+\\w+\\s*,\\s*\\w+\\s+in\\s+enumerate/'),
     ])

plan('python-type-hints',
     'Static typing in Python with the typing module.',
     [
       cc('py-th-1', 'Annotate def add(a: int, b: int) -> int.',
          'def add(a: int, b: int) -> int:\n    return a + b\n',
          expect_source='/def\\s+add\\(\\s*a\\s*:\\s*int\\s*,\\s*b\\s*:\\s*int\\s*\\)\\s*->\\s*int/'),
       cc('py-th-2', 'Type a variable names: list[str] = [].',
          'names: list[str] = []\n',
          expect_source='/names\\s*:\\s*list\\[\\s*str\\s*\\]/'),
       cc('py-th-3', 'Use Optional[int] for a function parameter that may be None.',
          'from typing import Optional\ndef f(x: Optional[int] = None) -> None:\n    pass\n',
          expect_source='/Optional\\[\\s*int\\s*\\]/'),
       cc('py-th-4', 'Use a TypedDict to model {"name": str, "age": int}.',
          'from typing import TypedDict\nclass User(TypedDict):\n    name: str\n    age: int\n',
          expect_source='/class\\s+\\w+\\s*\\(\\s*TypedDict\\s*\\)/'),
       cc('py-th-5', 'Add a Literal["paid","pending"] type alias.',
          'from typing import Literal\nStatus = Literal["paid", "pending"]\n',
          expect_source='/Literal\\[\\s*["\\\']paid["\\\']/'),
     ])

# ───────────────────────────────────────────────────────────────────────────
# JAVA topics
# ───────────────────────────────────────────────────────────────────────────
plan('java-multithreading',
     'Threads, runnables, synchronized blocks.  Source-only grading.',
     [
       cc('jm-1', 'Create a Thread from a Runnable lambda that prints "hi".',
          'new Thread(() -> System.out.println("hi")).start();\n',
          expect_source='/new\\s+Thread\\s*\\(\\s*\\(\\s*\\)\\s*->/'),
       cc('jm-2', 'Implement Runnable in a class Task with run() printing "work".',
          'class Task implements Runnable {\n  public void run() { System.out.println("work"); }\n}\n',
          expect_source='/class\\s+Task\\s+implements\\s+Runnable/'),
       cc('jm-3', 'Mark a method synchronized.', 'public synchronized void inc() { count++; }\n',
          expect_source='/public\\s+synchronized\\s+\\w+/'),
       cc('jm-4', 'Use an ExecutorService with 4 threads.',
          'ExecutorService pool = Executors.newFixedThreadPool(4);\n',
          expect_source='/Executors\\.newFixedThreadPool\\s*\\(\\s*4\\s*\\)/'),
       cc('jm-5', 'Wait for a CountDownLatch of 3.',
          'CountDownLatch latch = new CountDownLatch(3);\nlatch.await();\n',
          expect_source='/new\\s+CountDownLatch\\s*\\(\\s*3\\s*\\)/'),
     ])

plan('java-concurrency-advanced',
     'AtomicInteger, ReentrantLock, ConcurrentHashMap, CompletableFuture.',
     [
       cc('jca-1', 'Use AtomicInteger to increment safely.',
          'AtomicInteger n = new AtomicInteger(0);\nn.incrementAndGet();\n',
          expect_source='/new\\s+AtomicInteger/'),
       cc('jca-2', 'Acquire a ReentrantLock and release it in finally.',
          'ReentrantLock lock = new ReentrantLock();\nlock.lock();\ntry { } finally { lock.unlock(); }\n',
          expect_source='[/new\\s+ReentrantLock/, /lock\\.lock\\s*\\(/, /lock\\.unlock\\s*\\(/]'),
       cc('jca-3', 'Use ConcurrentHashMap putIfAbsent.',
          'Map<String,Integer> m = new ConcurrentHashMap<>();\nm.putIfAbsent("k", 1);\n',
          expect_source='/ConcurrentHashMap/'),
       cc('jca-4', 'Use CompletableFuture.supplyAsync.',
          'CompletableFuture<Integer> f = CompletableFuture.supplyAsync(() -> 42);\n',
          expect_source='/CompletableFuture\\.supplyAsync/'),
       cc('jca-5', 'Compose two futures with thenApply.',
          'f.thenApply(x -> x * 2);\n',
          expect_source='/\\.thenApply\\s*\\(/'),
     ])

# ───────────────────────────────────────────────────────────────────────────
# SQL topics
# ───────────────────────────────────────────────────────────────────────────
plan('relational-databases-sql',
     'A small `users` and `orders` table is preloaded.  Type real SQL and we run it.',
     [
       sqlc('sql-1', 'Select all rows from users.',
            expect_query='/^select\\s+\\*\\s+from\\s+users/i',
            hint='SELECT * FROM users;'),
       sqlc('sql-2', 'Select only the name column from users.',
            expect_query='/^select\\s+name\\s+from\\s+users/i'),
       sqlc('sql-3', 'Find users older than 25.',
            expect_query='/where\\s+age\\s*>\\s*25/i',
            expect_rows=[[1,'Alice','alice@example.com',30],[3,'Carol','carol@example.com',35],[4,'Dave','dave@example.com',28]]),
       sqlc('sql-4', 'Count how many orders are paid.',
            expect_query='/^select\\s+count\\(\\*\\)\\s+from\\s+orders\\s+where\\s+status\\s*=\\s*["\\\']paid["\\\']/i',
            expect_rows=[[3]]),
       sqlc('sql-5', 'Order users by age descending.',
            expect_query='/order\\s+by\\s+age\\s+desc/i'),
       sqlc('sql-6', 'Find users whose name starts with A.',
            expect_query="/where\\s+name\\s+like\\s+['\"]A%['\"]/i"),
       sqlc('sql-7', 'Limit to first 2 users.',
            expect_query='/limit\\s+2/i'),
     ])

plan('relational-databases',
     'Same SQL sandbox — relational basics.',
     [
       sqlc('rd-1', 'Select all users.', expect_query='/^select\\s+\\*\\s+from\\s+users/i'),
       sqlc('rd-2', 'Get the row with id = 3.', expect_query='/where\\s+id\\s*=\\s*3/i', expect_rows=[[3,'Carol','carol@example.com',35]]),
       sqlc('rd-3', 'Show paid orders.', expect_query="/where\\s+status\\s*=\\s*['\"]paid['\"]/i"),
       sqlc('rd-4', 'List user emails only.', expect_query='/^select\\s+email\\s+from\\s+users/i'),
     ])

plan('sql-advanced',
     'Practise more complex queries on the same dataset.',
     [
       sqlc('sa-1', 'Count refunded orders.', expect_query="/count\\(\\*\\).*where\\s+status\\s*=\\s*['\"]refunded['\"]/i", expect_rows=[[1]]),
       sqlc('sa-2', 'Top user by id desc, limit 1.', expect_query='/order\\s+by\\s+id\\s+desc.*limit\\s+1/i', expect_rows=[[5,'Eve','eve@example.com',22]]),
       sqlc('sa-3', 'Users aged 22 or 30.', expect_query='/(age\\s*=\\s*22|age\\s*=\\s*30)/i'),
     ])

plan('embedded-databases',
     'Same SQL feel works for SQLite/LiteDB-style embedded databases.',
     [
       sqlc('ed-1', 'Show all orders.', expect_query='/^select\\s+\\*\\s+from\\s+orders/i'),
       sqlc('ed-2', 'Find pending orders.', expect_query="/where\\s+status\\s*=\\s*['\"]pending['\"]/i"),
     ])

plan('database-internals',
     'Concept drill — query planning and storage engines.',
     [
       mcq('di-1', 'B-trees give us:', ['O(log n) lookup','O(1) lookup','O(n) lookup','O(n^2) lookup'], 0,
           explanation='Balanced trees give logarithmic search depth.'),
       mcq('di-2', 'An LSM-tree is optimised for:', ['Reads','Writes','In-place updates','Joins'], 1,
           explanation='LSMs buffer writes in memory and flush sorted runs to disk.'),
       multi('di-3', 'Which are real index structures?', ['B-tree','Hash index','LSM','Bloom filter (auxiliary)'], [0,1,2,3]),
       mcq('di-4', 'WAL stands for:', ['Write-Ahead Log','Wait-All Lock','Web-Async Latch','Window-Aware Logic'], 0),
     ])

# ───────────────────────────────────────────────────────────────────────────
# DSA — ARRAYS  (array-lab)
# ───────────────────────────────────────────────────────────────────────────
plan('dsa-java-arrays',
     'You get a live array and a small code editor.  Mutate `arr` directly; we read the final state.',
     [
       arr('arr-1', 'Set arr[0] to 99.', [1,2,3,4,5], 'arr[0] = 99;\n',
           expect_array='(a) => a[0] === 99'),
       arr('arr-2', 'Push the number 6 onto the end.', [1,2,3,4,5], 'arr.push(6);\n',
           expect_array='(a) => a.length === 6 && a[5] === 6'),
       arr('arr-3', 'Reverse the array in place (without using arr.reverse()).', [1,2,3,4,5],
           '// hint: swap arr[i] and arr[arr.length-1-i]\n',
           expect_array='(a) => a.join(",") === "5,4,3,2,1"'),
       arr('arr-4', 'Replace every element with its square.', [1,2,3,4,5],
           'for (let i = 0; i < arr.length; i++) arr[i] = arr[i] * arr[i];\n',
           expect_array='(a) => a.join(",") === "1,4,9,16,25"'),
       arr('arr-5', 'Remove the first occurrence of the value 3.', [1,2,3,4,5],
           '// hint: use indexOf + splice\n',
           expect_array='(a) => a.join(",") === "1,2,4,5"'),
       arr('arr-6', 'Print the sum using print(...).', [1,2,3,4,5],
           'let s = 0; for (const x of arr) s += x; print(s);\n',
           expect_source='/print\\(/'),
     ])

plan('dsa-java-strings',
     'Strings as arrays — use the array editor to manipulate character codes.',
     [
       arr('str-1', 'Convert each ASCII code to upper-case (sub 32 if it is lower-case a-z = 97..122).',
           [104,101,108,108,111], 'for (let i = 0; i < arr.length; i++) if (arr[i] >= 97 && arr[i] <= 122) arr[i] -= 32;\n',
           expect_array='(a) => a.join(",") === "72,69,76,76,79"'),
       arr('str-2', 'Reverse the array (palindrome check style).', [1,2,3,4,5],
           '', expect_array='(a) => a.join(",") === "5,4,3,2,1"'),
     ])

plan('dsa-java-sorting',
     'Practise sort algorithms on a real array.',
     [
       arr('sort-1', 'Sort the array ascending.', [5,3,8,1,4],
           'arr.sort((a,b) => a - b);\n',
           expect_array='(a) => a.join(",") === "1,3,4,5,8"'),
       arr('sort-2', 'Sort descending.', [5,3,8,1,4],
           '', expect_array='(a) => a.join(",") === "8,5,4,3,1"'),
       arr('sort-3', 'Implement BUBBLE sort (regex-checked).', [3,1,2],
           '',
           expect_source='/for\\s*\\([^)]*\\)\\s*\\{[\\s\\S]*for\\s*\\([^)]*\\)[\\s\\S]*\\}/'),
     ])

plan('dsa-java-searching',
     'Linear and binary search.',
     [
       arr('sr-1', 'Print the index of value 7 using linear search.', [1,3,5,7,9],
           'for (let i = 0; i < arr.length; i++) if (arr[i] === 7) { print(i); break; }\n',
           expect_source='/print\\(/'),
       arr('sr-2', 'Implement binary search; print 1 if value 5 is found, else 0.', [1,3,5,7,9,11,13],
           '',
           expect_source='/(while|for)[\\s\\S]*mid[\\s\\S]*print\\(/'),
     ])

plan('dsa-java-sliding-window',
     'Practise the sliding-window pattern.',
     [
       arr('sw-1', 'Print the max sum of any window of size 3.', [2,1,5,1,3,2],
           '',
           expect_source='/print\\(/'),
     ])

plan('dsa-java-two-pointers',
     'Two-pointer techniques.',
     [
       arr('tp-1', 'Use two pointers to reverse the array in place.', [10,20,30,40,50],
           '',
           expect_array='(a) => a.join(",") === "50,40,30,20,10"'),
     ])

# ───────────────────────────────────────────────────────────────────────────
# TypeScript / React / Angular  (code-js)
# ───────────────────────────────────────────────────────────────────────────
plan('ts-fundamentals',
     'Real JS runs in the browser.  TypeScript syntax (`: number`) is grade-only.',
     [
       cc('ts-1', 'Declare let n: number = 5 and console.log(n).', 'let n = 5\nconsole.log(n)\n',
          expect_stdout='/^5\\s*$/'),
       cc('ts-2', 'Write a function add(a, b) returning a+b; log add(2,3).',
          'function add(a, b) { return a + b }\nconsole.log(add(2, 3))\n',
          expect_stdout='/^5\\s*$/'),
       cc('ts-3', 'Use template literals to print "hello, world".',
          'const name = "world"\nconsole.log(`hello, ${name}`)\n',
          expect_stdout='/hello,\\s+world/'),
       cc('ts-4', 'Use arr.map to double [1,2,3] and log it.',
          'console.log([1,2,3].map(x => x*2))\n',
          expect_stdout='/2,4,6/'),
       cc('ts-5', 'Use destructuring to pull a,b out of {a:1,b:2} and log a+b.',
          'const { a, b } = { a: 1, b: 2 }\nconsole.log(a + b)\n',
          expect_stdout='/^3\\s*$/'),
     ])

# Build code-runner plans for every other ts-* / react-* / angular-* topic
# with a generic source-check pattern so the practice button works everywhere.
def js_topic_default(topic_id, label):
    plan(topic_id,
         f'Practise {label} concepts — type real JS, we evaluate it.',
         [
           cc(f'{topic_id}-1', 'Use console.log to print 42.', 'console.log(42)\n', expect_stdout='/^42\\s*$/'),
           cc(f'{topic_id}-2', 'Define a const x = 10 and log x + 5.', 'const x = 10\nconsole.log(x + 5)\n', expect_stdout='/^15\\s*$/'),
           cc(f'{topic_id}-3', 'Map [1,2,3] to squares and log.', 'console.log([1,2,3].map(n => n*n))\n', expect_stdout='/1,4,9/'),
         ])

for t in ['ts-interfaces-types','ts-generics','ts-advanced-types','ts-utility-types','ts-decorators','ts-modules','ts-tsconfig']:
    js_topic_default(t, 'TypeScript')
for t in ['react-fundamentals','react-hooks','react-state-effects','react-context','react-router','react-forms','react-rendering','react-performance','react-server-components']:
    js_topic_default(t, 'React')
for t in ['angular-fundamentals','angular-data-binding','angular-directives','angular-services-di','angular-routing','angular-forms','angular-rxjs','angular-signals','angular-standalone']:
    js_topic_default(t, 'Angular')

# ───────────────────────────────────────────────────────────────────────────
# Concept-drill default for every other topic
# ───────────────────────────────────────────────────────────────────────────
def concept_default(topic_id, label, items):
    """items: list of (kind, prompt, choices/None, correct/None, expl[, hint]) tuples.
    The 6th element (hint) is optional; if missing we default to None."""
    chs = []
    for i, item in enumerate(items, 1):
        # Pad item to length 6 so the unpack always succeeds.
        item = tuple(item) + (None,) * (6 - len(item))
        kind, prompt, choices, correct, expl, hint = item
        cid = f'{topic_id}-c{i}'
        if kind == 'mcq':
            chs.append(mcq(cid, prompt, choices, correct, expl, hint))
        elif kind == 'multi':
            chs.append(multi(cid, prompt, choices, correct, expl, hint))
        elif kind == 'fill':
            chs.append(fill(cid, prompt, choices, expl, hint))
        elif kind == 'order':
            chs.append(order(cid, prompt, choices, expl, hint))
    plan(topic_id, f'Topic-specific drill for {label}.', chs)

# Foundations
concept_default('time-space-complexity', 'Big-O complexity', [
  ('mcq', 'What is the time complexity of binary search?', ['O(1)','O(log n)','O(n)','O(n log n)'], 1, 'Each step halves the input.', None),
  ('mcq', 'Best-case insertion sort?', ['O(1)','O(n)','O(n log n)','O(n^2)'], 1, 'When already sorted: just n comparisons.', None),
  ('mcq', 'Quicksort average?', ['O(log n)','O(n)','O(n log n)','O(n^2)'], 2, None, None),
  ('multi', 'Which are O(n) operations?', ['Hashmap get (avg)','Array linear scan','Sum of array','Binary search'], [1,2], None, None),
  ('fill', 'O(__) is the time complexity of bubble sort worst case.', ['n^2','n*n','n²','O(n^2)','O(n*n)'], None, None),
])

concept_default('recursion-mental-model', 'Recursion fundamentals', [
  ('mcq', 'Every recursive function MUST have:', ['A loop','A base case','A class','A return type'], 1, 'Without a base case it never stops.', None),
  ('mcq', 'fib(n) = fib(n-1)+fib(n-2) without memo is:', ['O(n)','O(log n)','O(2^n)','O(n^2)'], 2, 'Each call branches twice.', None),
  ('order', 'Order the steps of a recursive call:', ['Push frame','Check base case','Recurse','Pop frame'], 'A stack frame for each call until base case unwinds them.', None),
])

concept_default('memory-stack-heap', 'Stack vs heap', [
  ('mcq', 'Local variables in Java/C live in:', ['Heap','Stack','Static','Code segment'], 1, None, None),
  ('mcq', 'Objects in Java live in:', ['Heap','Stack','CPU registers','BIOS'], 0, None, None),
  ('multi', 'Stack characteristics:', ['LIFO','Fast allocation','Limited size','Auto-cleared on return'], [0,1,2,3], None, None),
])

concept_default('pointers-references', 'Pointers and references', [
  ('mcq', 'A pointer holds:', ['The value','The address of the value','A name','A function'], 1, None, None),
  ('mcq', 'Java references are conceptually like:', ['Pointers you cannot do arithmetic on','Pointers with arithmetic','Values copied','Static data'], 0, None, None),
])

# Finance (concept drill)
for t, label, items in [
  ('fin-stock-market-basics', 'stock market basics', [
    ('mcq', 'A "bull market" means:', ['Falling prices','Rising prices','Stable prices','Closed exchange'], 1, None, None),
    ('mcq', 'A market-cap is:', ['Daily volume','Price × shares outstanding','Revenue','Earnings'], 1, None, None),
    ('mcq', 'P/E ratio measures:', ['Price per earnings $1','Earnings vs sales','Cash vs debt','Beta'], 0, None, None),
  ]),
  ('fin-fundamental-analysis', 'fundamental analysis', [
    ('mcq', 'EPS stands for:', ['Earnings per Share','Equity per Share','Earnings per Sale','Equity per Sale'], 0, None, None),
    ('mcq', 'A low debt-to-equity ratio usually signals:', ['More leverage','Less leverage','More risk','No assets'], 1, None, None),
  ]),
  ('fin-technical-analysis', 'technical analysis', [
    ('mcq', 'RSI > 70 typically suggests:', ['Oversold','Overbought','Trend reversal','No signal'], 1, None, None),
    ('mcq', 'A "death cross" is:', ['50-day SMA crossing ABOVE 200-day','50-day SMA crossing BELOW 200-day','Volume spike','Earnings miss'], 1, None, None),
  ]),
  ('fin-options-basics', 'options basics', [
    ('mcq', 'A call option gives you the right to:', ['Sell at strike','Buy at strike','Borrow','Hedge currency'], 1, None, None),
    ('mcq', 'Theta represents:', ['Volatility','Time decay','Interest rate','Dividends'], 1, None, None),
  ]),
  ('fin-mutual-funds', 'mutual funds', [
    ('mcq', 'An expense ratio of 0.05% means:', ['Very high fees','Very low fees','Performance fee','Load fee'], 1, None, None),
  ]),
  ('fin-personal-finance', 'personal finance', [
    ('mcq', 'Emergency fund is typically:', ['1 month','3-6 months expenses','12 months','24 months'], 1, None, None),
  ]),
  ('fin-macroeconomics', 'macroeconomics', [
    ('mcq', 'When the Fed RAISES rates, growth stocks typically:', ['Outperform','Underperform','Are unaffected','Pay dividends'], 1, None, None),
  ]),
]:
    concept_default(t, label, items)

# Security
concept_default('security-fundamentals', 'security fundamentals', [
  ('mcq', 'CIA triad is:', ['Confidentiality, Integrity, Availability','Coordination, Identity, Access','Cipher, Identity, Audit','Cookie, Identity, Authentication'], 0, None, None),
  ('mcq', 'Salting passwords protects against:', ['Brute force','Rainbow tables','MITM','SQL injection'], 1, None, None),
  ('multi', 'OWASP Top 10 includes:', ['Injection','Broken access control','XSS','Frequent reboots'], [0,1,2], None, None),
])

# Networking topics — currently use concept-drill (network-sim is registry-only
# for now; component scaffolding is future work).
for t, label, items in [
  ('firewalls', 'firewalls', [
    ('mcq', 'A stateful firewall tracks:', ['Layer 7 only','Connection state','MAC addresses only','BGP routes'], 1, None, None),
  ]),
  ('ftp', 'FTP', [
    ('mcq', 'FTP active mode opens a port on the:', ['Server','Client','Router','DNS server'], 1, None, None),
  ]),
  ('proxies', 'proxies', [
    ('mcq', 'A reverse proxy sits in front of:', ['Clients','Servers','DNS','Firewalls'], 1, None, None),
  ]),
  ('rpc', 'RPC', [
    ('mcq', 'gRPC uses:', ['REST + JSON','HTTP/2 + Protobuf','XML-RPC','SMTP'], 1, None, None),
  ]),
  ('websockets', 'WebSockets', [
    ('mcq', 'WebSockets upgrade FROM:', ['HTTP/1.1','TCP','UDP','MQTT'], 0, None, None),
  ]),
  ('long-polling', 'long polling', [
    ('mcq', 'Long polling differs from regular polling because:', ['Client keeps the connection open until server has data','It uses UDP','It always uses HTTP/2','It is push-based'], 0, None, None),
  ]),
  ('rate-limiting', 'rate limiting', [
    ('mcq', 'Token bucket allows:', ['Strict pacing only','Bursts up to bucket capacity','Exact 1 RPS only','Random drops'], 1, None, None),
  ]),
  ('qps-capacity', 'QPS & capacity', [
    ('mcq', 'If 100 RPS and 50ms avg latency, concurrency ≈:', ['1','5','50','500'], 1, 'Little''s Law: L = λW = 100 * 0.05 = 5.', None),
  ]),
  ('load-balancing', 'load balancing', [
    ('mcq', 'Round-robin is best when:', ['Servers vary in capacity','Servers are identical','Sticky sessions are required','Backend is single'], 1, None, None),
  ]),
]:
    concept_default(t, label, items)

# AI topics — concept drill (prompt-playground component is future work)
for t, label, items in [
  ('ml-basics', 'ML basics', [
    ('mcq', 'Overfitting means:', ['Model performs poorly on train AND test','Great on train, poor on test','Great on test, poor on train','Random'], 1, None, None),
    ('mcq', 'Cross-validation helps with:', ['Speed','Variance estimation','Memory','Tokenisation'], 1, None, None),
  ]),
  ('neural-nets', 'neural networks', [
    ('mcq', 'ReLU is:', ['max(0, x)','sigmoid','tanh','softmax'], 0, None, None),
    ('mcq', 'Dropout prevents:', ['Overfitting','Underfitting','Vanishing gradients','Slow training'], 0, None, None),
  ]),
  ('transformers', 'transformers', [
    ('mcq', 'Self-attention is:', ['O(n)','O(n log n)','O(n^2)','O(n^3)'], 2, None, None),
    ('mcq', 'Key innovation of "Attention is All You Need":', ['Convolutional encoder','Removing recurrence','Adding LSTM','Bigger embeddings'], 1, None, None),
  ]),
  ('llms', 'LLMs', [
    ('mcq', 'Tokenisation typically uses:', ['Words only','Characters only','Sub-words (BPE)','Bytes only'], 2, None, None),
  ]),
  ('prompting-fundamentals', 'prompting', [
    ('mcq', 'Few-shot prompting means:', ['Show K examples','No examples','Train the model','Use embeddings'], 0, None, None),
  ]),
  ('prompt-engineering-advanced', 'advanced prompting', [
    ('mcq', 'Chain-of-thought helps with:', ['Math/reasoning','Search','Storage','Tokenisation'], 0, None, None),
  ]),
  ('agents', 'AI agents', [
    ('mcq', 'A ReAct agent alternates:', ['Read + Act','Reason + Act','Recurse + Act','Replay + Act'], 1, None, None),
  ]),
  ('rag', 'RAG', [
    ('mcq', 'RAG retrieves chunks from:', ['Model weights','A vector store','The browser cache','HTTP'], 1, None, None),
  ]),
  ('fine-tuning', 'fine-tuning', [
    ('mcq', 'LoRA stands for:', ['Low-Rank Adaptation','Long Recurrent Attention','Lazy Reservation Algorithm','Low Resource Augmentation'], 0, None, None),
  ]),
  ('llm-ops', 'LLM ops', [
    ('mcq', 'Eval harnesses help with:', ['Cost','Quality regressions','Training','Inference latency'], 1, None, None),
  ]),
  ('ai-image-generation', 'image gen', [
    ('mcq', 'Diffusion models work by:', ['Generative adversarial nets','Iterative denoising','Tree search','Backprop only'], 1, None, None),
  ]),
  ('leverage-strategies', 'AI leverage', [
    ('mcq', 'Caching prompts saves on:', ['Disk','Tokens billed','Memory','Bandwidth'], 1, None, None),
  ]),
  ('vector-databases', 'vector databases', [
    ('mcq', 'ANN stands for:', ['Artificial Neural Net','Approximate Nearest Neighbour','Async Network Node','Anchored Numeric Norm'], 1, None, None),
    ('mcq', 'Cosine vs dot product on L2-normalised vectors:', ['Different rankings','Equivalent','Cosine is slower','Dot is unsupported'], 1, None, None),
    ('mcq', 'Hybrid search combines:', ['Two LLMs','BM25 + dense vectors via RRF','Two indexes of the same kind','SQL + NoSQL'], 1, None, None),
    ('mcq', 'After upgrading the embedding model you must:', ['Nothing','Re-embed the whole corpus','Resize the index','Switch to dot product'], 1, None, None),
    ('multi', 'Valid ANN index types:', ['HNSW','IVF+PQ','DiskANN','B-tree'], [0,1,2], None, None),
  ]),
  ('multimodal-models', 'multimodal models', [
    ('mcq', 'CLIP enables:', ['Faster training','Cross-modal retrieval in a shared embedding space','Less data','Image compression'], 1, None, None),
    ('mcq', 'A LLaVA-style model uses a projection layer to:', ['Render images','Map image features into the LLM token space','Compress audio','Quantise weights'], 1, None, None),
    ('mcq', 'Native multimodal beats Whisper→GPT→TTS mainly on:', ['Cost','Latency + joint reasoning','Throughput','Storage'], 1, None, None),
    ('multi', 'Pitfalls of vision models:', ['Hallucinated objects','Token-cost explosion with high resolution','Privacy of user images','They cannot tokenise text'], [0,1,2], None, None),
    ('mcq', 'Image grounding refers to:', ['Network ground wire','Returning bounding boxes / masks for the answer','Lower temperature','Smaller resolution'], 1, None, None),
  ]),
  ('ai-safety-alignment', 'AI safety & alignment', [
    ('mcq', 'Outer alignment is about:', ['Hardware','The training objective itself matching intent','Latency','Recall'], 1, None, None),
    ('mcq', 'Reward hacking is:', ['A jailbreak','Optimising the proxy metric while missing the goal','A bug fix','Token compression'], 1, None, None),
    ('mcq', 'KL penalty in RLHF prevents:', ['Slow training','Policy drift into reward-hacking gibberish','Overfitting only','Tokenizer churn'], 1, None, None),
    ('mcq', 'DPO replaces:', ['Tokenizer','The explicit reward model in RLHF','Pre-training','SFT'], 1, None, None),
    ('mcq', 'Prompt injection enters via:', ['User prompt only','Untrusted DATA the model reads (web pages, PDFs)','Model weights','GPU drivers'], 1, None, None),
    ('multi', 'Defences against prompt injection:', ['Trust-separated context','Output filtering','Tool gating with user confirmation','Trusting all retrieved content'], [0,1,2], None, None),
  ]),
]:
    concept_default(t, label, items)

# System design / scaling / observability (concept-drill for now)
for t, label, items in [
  ('system-design-fundamentals', 'system design fundamentals', [
    ('mcq', 'The "single point of failure" anti-pattern is solved by:', ['Caching','Replication','Sharding','Indexing'], 1, None, None),
    ('mcq', 'Vertical scaling means:', ['Add machines','Bigger machine','Add cache','Add DB'], 1, None, None),
  ]),
  ('distributed-systems', 'distributed systems', [
    ('mcq', 'CAP says you can pick:', ['1 of 3','2 of 3 (in partition)','All 3','None'], 1, None, None),
  ]),
  ('microservices-patterns', 'microservices', [
    ('mcq', 'Circuit breaker prevents:', ['DB locks','Cascading failures','Memory leaks','Auth bugs'], 1, None, None),
  ]),
  ('event-driven-architecture', 'event-driven architecture', [
    ('mcq', 'CQRS separates:', ['Reads from writes','Cache from DB','HTTP from gRPC','Auth from authz'], 0, None, None),
  ]),
  ('api-design-patterns', 'API design', [
    ('mcq', 'Idempotent HTTP method:', ['POST','PUT','PATCH','CONNECT'], 1, None, None),
  ]),
  ('caching', 'caching', [
    ('mcq', 'Cache stampede is mitigated by:', ['Locks/single-flight','Bigger keys','TTL=∞','No cache'], 0, None, None),
  ]),
  ('caching-advanced', 'caching advanced', [
    ('mcq', 'A write-through cache:', ['Writes to cache only','Writes to cache AND store','Drops writes','Writes to store only'], 1, None, None),
  ]),
  ('sharding', 'sharding', [
    ('mcq', 'Hash sharding gives:', ['Range queries','Even load','Hot spots','Joins'], 1, None, None),
  ]),
  ('partitioning', 'partitioning', [
    ('mcq', 'Range partitioning helps:', ['Random access','Sequential scans','Hot writes','Joins on hash'], 1, None, None),
  ]),
  ('kafka', 'Kafka', [
    ('mcq', 'Within a partition, order is:', ['Random','Guaranteed','Best effort','Reversed'], 1, None, None),
  ]),
  ('rabbitmq', 'RabbitMQ', [
    ('mcq', 'A direct exchange routes by:', ['Topic','Routing key exact match','Headers','Fanout'], 1, None, None),
  ]),
  ('observability', 'observability', [
    ('mcq', 'The three pillars of observability are:', ['Logs/Metrics/Traces','Logs/Tickets/Alerts','CPU/Mem/Disk','GET/POST/PUT'], 0, None, None),
  ]),
  ('data-structures-advanced', 'advanced data structures', [
    ('mcq', 'A skip list provides:', ['O(1) get','O(log n) expected ops','O(n) insert','O(n^2) sort'], 1, None, None),
  ]),
  ('error-logging', 'error logging', [
    ('mcq', 'Structured logs are better than plain text because:', ['They look nicer','They are machine-queryable','They compress better','They are encrypted'], 1, None, None),
  ]),
  ('cloud-fundamentals', 'cloud fundamentals', [
    ('mcq', 'IaaS, PaaS, SaaS in order of LEAST to MOST managed:', ['SaaS, PaaS, IaaS','IaaS, PaaS, SaaS','PaaS, IaaS, SaaS','All the same'], 1, 'IaaS = raw VMs; SaaS = full app.', None),
    ('mcq', 'A region contains:', ['One AZ','Multiple availability zones (AZs)','One data centre','One server rack'], 1, None, None),
    ('mcq', 'Spot instances offer:', ['Highest price, guaranteed','Big discount, can be reclaimed','Same price as on-demand','Free forever'], 1, None, None),
    ('multi', 'Shared-responsibility model: which does the CLOUD provider handle?', ['Physical security','OS patches inside VM','App code','Network hardware'], [0,3], 'Customer owns OS+app; cloud owns hardware.', None),
    ('mcq', 'Object storage (S3/GCS/Azure Blob) is best for:', ['Random-access files','Immutable blobs/large media','Relational rows','Hot OLTP'], 1, None, None),
  ]),
  ('serverless-patterns', 'serverless patterns', [
    ('mcq', 'A cold start happens when:', ['Function runs back-to-back','First invocation after idle','Memory pressure','Auth fails'], 1, None, None),
    ('mcq', 'A fan-out pattern uses:', ['One queue, one consumer','One topic with many subscribers','A single Lambda','HTTP polling'], 1, None, None),
    ('mcq', 'API Gateway in front of Lambda gives you:', ['Persistent TCP','Auth, throttling, routing','Free storage','Reverse SSH'], 1, None, None),
    ('multi', 'Common serverless triggers include:', ['HTTP request','S3 upload','SQS message','Manual cron'], [0,1,2,3], None, None),
    ('mcq', 'Idempotency in serverless matters because:', ['Lambdas always run once','At-least-once delivery may retry','Cold starts dedupe','Disks are durable'], 1, None, None),
  ]),
]:
    concept_default(t, label, items)

# DSA topics not handled above (EXPANDED by expand_dsa_practice.py) --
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

# Foundations
concept_default('linux-essentials-fallback', 'Linux (concept extras)', [
  ('mcq', 'chmod 755 means:', ['rwxr-xr-x','rw-r--r--','rwxrwxrwx','---rwxrwx'], 0, None, None),
])
del PLANS['linux-essentials-fallback']  # only Linux uses the real terminal

# Git topics use the real terminal; AWS, Docker, K8s, CI/CD, PyCharm too —
# all wired in the registry.  We do NOT generate concept-drill plans for them
# here because the registry returns 'terminal' kind and the Practice route
# uses the legacy linux/git/docker labs.

# ===========================================================================
# AUTO-EXPANSION PASS — mine each topic's quiz questions to bulk up its
# practice plan to >=15 challenges, so the practice section feels as rich
# as the quiz and learners gain real confidence before the quiz.
#
# We only expand topics whose practice runs through the ConceptDrill UI.
# Topics that use a code editor (python-*, ts-*, react-*, angular-*, java-*),
# the SQL console, the array lab, or the legacy Linux terminal are left
# alone — adding multiple-choice text into a code editor would be silly.
# ===========================================================================
import json
import re

TOPIC_JSON_DIRS = [
    ROOT / 'src' / 'content' / 'topics',
]

def _is_drill_topic(topic_id: str) -> bool:
    """Return True iff the topic uses the ConceptDrill UI."""
    # Anything whose id matches one of these prefixes uses a non-drill UI.
    non_drill_prefixes = (
        'python-', 'ts-', 'react-', 'angular-', 'java-',
    )
    if topic_id.startswith(non_drill_prefixes):
        return False
    # SQL-console topics
    if topic_id in {
        'relational-databases', 'relational-databases-sql', 'sql-advanced',
        'embedded-databases', 'database-internals',
    }:
        return False
    # Array-lab topics
    if topic_id in {
        'dsa-java-arrays', 'dsa-java-strings', 'dsa-java-sorting',
        'dsa-java-searching', 'dsa-java-sliding-window', 'dsa-java-two-pointers',
    }:
        return False
    # Linux/Git/Docker/K8s/CI-CD/PyCharm/AWS use the real terminal
    if topic_id == 'linux-essentials' or topic_id.startswith('git-') \
            or topic_id == 'git-fundamentals' \
            or topic_id == 'docker' or topic_id == 'kubernetes' \
            or topic_id == 'cicd-pipelines' or topic_id == 'pycharm' \
            or topic_id.startswith('aws-'):
        return False
    return True


def _topic_json_path(topic_id: str):
    for base in TOPIC_JSON_DIRS:
        for p in base.rglob(f'{topic_id}.json'):
            return p
    return None


def _question_to_drill(q: dict, cid: str):
    """Convert a quiz question (from a topic JSON) into a DrillChallenge JS
    literal.  Returns None if the question type cannot be mapped."""
    qtype = q.get('type')
    prompt = q.get('prompt', '').strip()
    if not prompt:
        return None
    expl = q.get('explanation') or None
    if qtype == 'mcq':
        choices = q.get('choices', [])
        idx     = q.get('answerIndex')
        if idx is None or not choices:
            return None
        return mcq(cid, prompt, choices, idx, expl, None)
    if qtype == 'multi':
        choices = q.get('choices', [])
        idxs    = q.get('answerIndexes') or []
        if not idxs or not choices:
            return None
        return multi(cid, prompt, choices, idxs, expl, None)
    if qtype == 'fillBlank':
        accepted = q.get('accepted', [])
        if not accepted:
            return None
        return fill(cid, prompt, accepted, expl, None)
    if qtype == 'order':
        items = q.get('items', [])
        co    = q.get('correctOrder', [])
        if not items or not co:
            return None
        # Re-order items by the correct order so the drill knows the answer.
        ordered_items = [items[i] for i in co]
        return order(cid, prompt, ordered_items, expl, None)
    if qtype == 'codeOutput':
        choices = q.get('choices', [])
        idx     = q.get('answerIndex')
        code    = q.get('code', '')
        if idx is None or not choices:
            return None
        # Inline the code snippet into the prompt so ConceptDrill can render it.
        full_prompt = f"{prompt}\n\n```\n{code}\n```"
        return mcq(cid, full_prompt, choices, idx, expl, None)
    # 'match' isn't supported by ConceptDrill — skip.
    return None


def _expand_plan_with_quiz_questions(topic_id: str, body: str, target_count: int = 15) -> str:
    """If the existing plan has fewer than `target_count` challenges, append
    additional DrillChallenges mined from the topic's quiz JSON until we
    hit the target.  Returns the new body string."""
    meta = PLAN_META.get(topic_id) or {'count': 0}
    have = meta['count']
    if have >= target_count:
        return body  # already rich enough
    p = _topic_json_path(topic_id)
    if p is None:
        return body  # no JSON to mine
    try:
        data = json.loads(p.read_text())
    except Exception:
        return body
    questions = data.get('questions') or []
    needed = target_count - have
    # Build new DrillChallenge literals.
    extras = []
    used = 0
    for q in questions:
        if used >= needed:
            break
        # Stable id: q.id with a safe suffix so it doesn't clash with the
        # existing challenge ids in the hand-written plan.
        raw_id = (q.get('id') or '').strip() or f'auto-{used+1}'
        cid    = f'{topic_id}-mq-{re.sub(r"[^A-Za-z0-9_-]", "-", raw_id)}'
        d = _question_to_drill(q, cid)
        if d is None:
            continue
        extras.append(d)
        used += 1
    if not extras:
        return body
    # Splice extras into the existing body — the body always ends with
    # "\n  ],\n}".  Insert the extras just before the closing bracket.
    needle = "\n  ],\n}"
    if not body.endswith(needle):
        return body
    head = body[: -len(needle)]
    new_body = head + ",\n    " + ",\n    ".join(extras) + needle
    PLAN_META[topic_id]['count'] = have + len(extras)
    return new_body


# Pass 1: expand drill plans we already have.
for tid in list(PLANS.keys()):
    if not _is_drill_topic(tid):
        continue
    # Target 20 challenges per drill topic (was 15) so every learner gets
    # plenty of repetition before the quiz.
    PLANS[tid] = _expand_plan_with_quiz_questions(tid, PLANS[tid], target_count=20)

# Pass 2: cover any topic that has NO plan at all (e.g. a brand-new topic
# JSON shipped before its hand-written drill was added) by building a
# plan purely from the topic's quiz questions.
for base in TOPIC_JSON_DIRS:
    for jp in base.rglob('*.json'):
        try:
            data = json.loads(jp.read_text())
        except Exception:
            continue
        tid = data.get('id')
        if not tid or tid in PLANS:
            continue
        if not _is_drill_topic(tid):
            continue
        # Synthesise a drill plan from the topic's own questions.
        chs = []
        for q in (data.get('questions') or []):
            if len(chs) >= 20:
                break
            raw_id = (q.get('id') or '').strip() or f'auto-{len(chs)+1}'
            cid    = f'{tid}-mq-{re.sub(r"[^A-Za-z0-9_-]", "-", raw_id)}'
            d = _question_to_drill(q, cid)
            if d is not None:
                chs.append(d)
        if chs:
            intro = f"Topic-specific drill mined from {data.get('title', tid)} — answer to build quiz confidence."
            plan(tid, intro, chs)

# ===========================================================================
# DRILL SUPPLEMENT — every topic (including code/SQL/array/terminal labs)
# also gets a 15-challenge ConceptDrill mined from its quiz, rendered as
# an extra "Review drill" section *below* the native lab.  This guarantees
# RICH practice for every topic, not just drill-eligible ones.
# ===========================================================================
# ===========================================================================
# DRILL SUPPLEMENT — every DRILL-ELIGIBLE topic also gets a 15-challenge
# ConceptDrill mined from its quiz, rendered as an extra "Review drill"
# section *below* the native lab.  Terminal topics (Linux/Git/Docker/K8s/
# CI-CD/PyCharm/AWS) and code/SQL/array-lab topics are EXCLUDED — they
# already have hands-on labs and adding MCQs underneath would mean
# "drill AND quiz on the same page" which clutters the UI (the quiz lives
# at /quiz/:id anyway).
# ===========================================================================
SUPPLEMENT = {}  # topic_id -> body string


def _is_terminal_topic(topic_id: str) -> bool:
    """True iff Practice.tsx renders the legacy Linux/Git/Docker terminal."""
    if topic_id == 'linux-essentials':
        return True
    if topic_id.startswith('git-') or topic_id == 'git-fundamentals':
        return True
    if topic_id in {'docker', 'kubernetes', 'cicd-pipelines', 'pycharm'}:
        return True
    if topic_id.startswith('aws-'):
        return True
    return False


def _is_code_or_sql_topic(topic_id: str) -> bool:
    """True iff the topic uses a code editor / SQL console / array lab —
    those already have an integrated grader, no supplement drill needed."""
    if topic_id.startswith(('python-', 'ts-', 'react-', 'angular-', 'java-')):
        return True
    if topic_id in {
        'relational-databases', 'relational-databases-sql', 'sql-advanced',
        'embedded-databases', 'database-internals',
        'dsa-java-arrays', 'dsa-java-strings', 'dsa-java-sorting',
        'dsa-java-searching', 'dsa-java-sliding-window', 'dsa-java-two-pointers',
    }:
        return True
    return False


def _build_supplement(tid: str, data: dict, target_count: int = 15):
    title = data.get('title', tid)
    chs = []
    seen = set()
    for q in (data.get('questions') or []):
        if len(chs) >= target_count:
            break
        raw_id = (q.get('id') or '').strip() or f'auto-{len(chs)+1}'
        cid    = f'{tid}-sup-{re.sub(r"[^A-Za-z0-9_-]", "-", raw_id)}'
        if cid in seen:
            continue
        d = _question_to_drill(q, cid)
        if d is not None:
            chs.append(d); seen.add(cid)
    if not chs:
        return None
    body = "{\n"
    body += f"  topicId: {tid!r},\n"
    intro = f"Review drill — quick MCQ refresher for {title}.  Reinforces the same concepts you'll see in the quiz."
    body += f"  intro: {intro!r},\n"
    body += f"  challenges: [\n    " + ",\n    ".join(chs) + "\n  ],\n}"
    return body

for base in TOPIC_JSON_DIRS:
    for jp in base.rglob('*.json'):
        try:
            data = json.loads(jp.read_text())
        except Exception:
            continue
        tid = data.get('id')
        if not tid:
            continue
        # Skip terminal topics — they show the hands-on Linux/Git/Docker
        # labs and we don't want a duplicate MCQ drill underneath (that
        # was the bug the user hit: "we have drill AND quiz for linux").
        if _is_terminal_topic(tid):
            continue
        # Skip topics whose PLAN is already a ConceptDrill — the plan IS
        # the drill, no second copy needed.
        if _is_drill_topic(tid):
            continue
        sup = _build_supplement(tid, data, target_count=15)
        if sup:
            SUPPLEMENT[tid] = sup

# ===========================================================================
# Emit the final TS file.
# ===========================================================================
HEADER = '''// ============================================================================
//  practicePlans.ts  —  AUTO-GENERATED by scripts/write_practice_plans.py
//  Maps every topic id to a plan object whose shape matches its kind:
//    code-python  -> { challenges: CodeChallenge[] }
//    code-js      -> { challenges: CodeChallenge[] }
//    code-java    -> { challenges: CodeChallenge[] }
//    sql-console  -> { challenges: SqlChallenge[] }
//    array-lab    -> { challenges: ArrayChallenge[] }
//    concept-drill (default) -> { challenges: DrillChallenge[] }
//  The registry (`lib/practiceRegistry.ts`) decides which kind a topic uses.
// ============================================================================
import type { CodeChallenge, SqlChallenge, ArrayChallenge, DrillChallenge, PracticePlan } from '../components/practice/types'
import type { PracticeKind } from '../lib/practiceRegistry'

// The plan we return from getPracticePlan is intentionally permissive: each
// concrete practice component re-types it internally to the right shape.
export type AnyPlan =
  | PracticePlan<CodeChallenge>
  | PracticePlan<SqlChallenge>
  | PracticePlan<ArrayChallenge>
  | PracticePlan<DrillChallenge>

const PLANS: Record<string, AnyPlan> = {
'''

parts = []
for tid, body in sorted(PLANS.items()):
    parts.append(f"  {tid!r}: {body},")

sup_parts = []
for tid, body in sorted(SUPPLEMENT.items()):
    sup_parts.append(f"  {tid!r}: {body},")

FOOTER_TMPL = '''}}

// Drill supplements — a 15-MCQ review drill for EVERY topic (including
// terminal/code/SQL/array labs).  Rendered below the native practice so
// every topic gets rich, quiz-aligned practice.
const SUPPLEMENT: Record<string, PracticePlan<DrillChallenge>> = {{
{sup_body}
}}

export function getPracticePlan(topicId: string, _kind: PracticeKind): AnyPlan | null {{
  return PLANS[topicId] ?? null
}}

export function getDrillSupplement(topicId: string): PracticePlan<DrillChallenge> | null {{
  return SUPPLEMENT[topicId] ?? null
}}
'''

FOOTER = FOOTER_TMPL.format(sup_body="\n".join(sup_parts))

OUT.write_text(HEADER + "\n".join(parts) + "\n" + FOOTER)
print(f'wrote {OUT}  ({OUT.stat().st_size:,} bytes, {len(PLANS)} plans, {len(SUPPLEMENT)} supplements)')

