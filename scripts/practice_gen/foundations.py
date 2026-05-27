"""Domain-specific practice generators for the `foundations/` folder.

Each topic gets a hand-crafted set of labs that reflects its subject
matter.  `linux-essentials` is intentionally NOT overwritten here — its
hand-written 10-lab / 87-challenge curriculum already lives in the topic
JSON and we never touch it.

Public API:
    TOPIC_GENERATORS: dict[str, Callable[[], PracticeJson]]

The driver (scripts/run_practice_phase.py) looks up the topic id and
calls the matching generator.  Topics without an entry here keep
whatever practice block they already have.
"""
from __future__ import annotations
from . import (
    cwd, file_exists, file_missing, dir_exists, file_content, file_perms,
    fs_and, env_has, env_missing,
    challenge, lab, practice,
)


# ---------------------------------------------------------------------------
# git-fundamentals  --  the real git workflow expressed as command-shape labs
# ---------------------------------------------------------------------------
def gen_git_fundamentals() -> dict:
    scratch = "/home/student/git-lab"
    files = {
        "README.md":   "# Practice repo\n\nA hands-on Git practice repo.\nTODO: add features.\n",
        ".gitignore":  "node_modules/\n*.log\n.env\n",
        "feature.txt": "draft feature notes\nTODO: split into commits\n",
    }
    return practice(
        intro=(
            "Walk through the everyday Git workflow: init a repo, stage changes, "
            "commit them, inspect history, and branch.  The terminal simulator does "
            "not run real Git, so each challenge grades the SHAPE of the command you "
            "type (we look for `git init`, `git add README.md`, etc.) — focus on "
            "muscle memory for the canonical commands."
        ),
        labs=[
            lab(
                "init-add-commit",
                "🌱 Lab 1 · init / status / add / commit",
                "## Goal\nStart a fresh repo, stage files, and ship your first commit.\n\n"
                "**Commands:** `git init`, `git status`, `git add`, `git commit -m`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("git-cd",     f"Move into the practice repo at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("git-init",   "Initialise a new Git repository (`git init`).", expect_command=r"^git\s+init"),
                    challenge("git-status", "Check what's untracked with `git status`.", expect_command=r"^git\s+status"),
                    challenge("git-add",    "Stage `README.md` for commit.", expect_command=r"^git\s+add\s+.*README\.md"),
                    challenge("git-add-all","Stage every change with `git add .`.", expect_command=r"^git\s+add\s+\."),
                    challenge("git-commit", "Commit with the message `\"first\"` (use `-m`).",
                              expect_command=r"^git\s+commit\s+.*-m\s+[\"']first[\"']"),
                    challenge("git-log",    "Inspect history with `git log` (one-line view is fine).",
                              expect_command=r"^git\s+log(\s+--oneline)?"),
                ],
            ),
            lab(
                "branching-merging",
                "🌿 Lab 2 · branches / checkout / merge",
                "## Goal\nWork on a feature branch and merge it back.\n\n"
                "**Commands:** `git branch`, `git checkout -b`, `git switch`, `git merge`, `git log --graph`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("br-list",     "List existing branches with `git branch`.", expect_command=r"^git\s+branch$"),
                    challenge("br-create",   "Create AND switch to a new branch `feature/login` (use `git checkout -b`).",
                              expect_command=r"^git\s+checkout\s+-b\s+feature/login"),
                    challenge("br-switch",   "Switch back to `main` with `git switch` (modern way).",
                              expect_command=r"^git\s+switch\s+main"),
                    challenge("br-merge",    "Merge `feature/login` into `main`.",
                              expect_command=r"^git\s+merge\s+feature/login"),
                    challenge("br-delete",   "Delete the merged branch `feature/login` (use `-d`).",
                              expect_command=r"^git\s+branch\s+-d\s+feature/login"),
                    challenge("br-graph",    "Show the commit history as a graph (`git log --graph --oneline`).",
                              expect_command=r"^git\s+log\s+.*--graph"),
                ],
            ),
            lab(
                "remotes-push-pull",
                "🌐 Lab 3 · remotes / clone / push / pull",
                "## Goal\nConnect to a remote, push commits, pull updates.\n\n"
                "**Commands:** `git remote add`, `git clone`, `git push`, `git pull`, `git fetch`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rm-add",   "Add a remote called `origin` at `https://github.com/me/repo.git`.",
                              expect_command=r"^git\s+remote\s+add\s+origin\s+https?://"),
                    challenge("rm-list",  "List the configured remotes (`git remote -v`).",
                              expect_command=r"^git\s+remote\s+-v"),
                    challenge("rm-push",  "Push `main` to `origin` and set upstream tracking (`-u`).",
                              expect_command=r"^git\s+push\s+-u\s+origin\s+main"),
                    challenge("rm-pull",  "Pull the latest changes from `origin/main`.",
                              expect_command=r"^git\s+pull\s+origin\s+main"),
                    challenge("rm-fetch", "Fetch without merging (`git fetch origin`).",
                              expect_command=r"^git\s+fetch\s+origin"),
                    challenge("rm-clone", "Clone `https://github.com/example/demo.git` into a fresh directory.",
                              expect_command=r"^git\s+clone\s+https?://[^\s]+\.git"),
                ],
            ),
            lab(
                "fix-and-rewind",
                "🛠 Lab 4 · diff / restore / reset / amend",
                "## Goal\nFix mistakes safely.\n\n"
                "**Commands:** `git diff`, `git restore`, `git reset`, `git commit --amend`, `git stash`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fx-diff",     "Show unstaged changes with `git diff`.", expect_command=r"^git\s+diff(\s+.*)?$"),
                    challenge("fx-restore",  "Discard changes in `feature.txt` (use `git restore`).",
                              expect_command=r"^git\s+restore\s+.*feature\.txt"),
                    challenge("fx-unstage",  "Unstage a file with `git restore --staged feature.txt`.",
                              expect_command=r"^git\s+restore\s+--staged\s+.*feature\.txt"),
                    challenge("fx-amend",    "Fix the LAST commit message with `git commit --amend`.",
                              expect_command=r"^git\s+commit\s+--amend"),
                    challenge("fx-reset",    "Soft-reset HEAD by one commit (`git reset --soft HEAD~1`).",
                              expect_command=r"^git\s+reset\s+--soft\s+HEAD~1"),
                    challenge("fx-stash",    "Stash uncommitted changes with `git stash`.", expect_command=r"^git\s+stash(\s+push)?(\s.*)?$"),
                    challenge("fx-stash-pop","Re-apply your stash (`git stash pop`).", expect_command=r"^git\s+stash\s+pop"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# relational-databases  +  relational-databases-sql
# Treat the scratch as a SQL workspace; grade query-shape commands and FS state.
# ---------------------------------------------------------------------------
def _sql_lab(topic_id: str, title: str) -> dict:
    scratch = "/home/student/sql-lab"
    files = {
        "schema.sql":  (
            "CREATE TABLE users (id INT PRIMARY KEY, name TEXT, email TEXT);\n"
            "CREATE TABLE orders (id INT PRIMARY KEY, user_id INT, total NUMERIC);\n"
            "-- TODO: add index on users(email) and FK on orders.user_id\n"
        ),
        "queries.sql": (
            "-- Sample queries\nSELECT * FROM users WHERE name LIKE 'A%';\n"
            "SELECT COUNT(*) FROM users;\n-- FIXME: add JOIN\n"
        ),
        "seed.sql":    "INSERT INTO users VALUES (1, 'Alice', 'a@x.com'), (2, 'Bob', 'b@x.com');\n",
    }
    return practice(
        intro=(
            f"Practise the {title} workflow against a tiny seeded SQL workspace. "
            "The browser terminal doesn't run a real database, so we grade the SHAPE "
            "of SQL you write into files (with `sed`, `tee`, or `echo`) and the inspection "
            "commands you run against the seed files."
        ),
        labs=[
            lab(
                "explore-schema",
                "🗄 Lab 1 · Explore the schema",
                "## Goal\nRead the seed SQL files; identify tables, columns, missing constraints.\n\n"
                "**Commands:** `cat`, `head`, `wc`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sql-cd",       f"Move into the SQL lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("sql-cat-schema","Print `schema.sql` to read every table definition.",
                              expect_command=r"^cat\s+.*schema\.sql"),
                    challenge("sql-find-tables","Use `grep` to list every `CREATE TABLE` line in `schema.sql`.",
                              expect_command=r"grep\s+.*CREATE\s+TABLE.*schema\.sql"),
                    challenge("sql-wc",       "Count the lines of `queries.sql` (`wc -l`).",
                              expect_command=r"wc\s+-l\s+.*queries\.sql"),
                    challenge("sql-grep-fk",  "Find any `FOREIGN KEY` clause in `schema.sql` (likely missing — that's the bug).",
                              expect_command=r"grep\s+.*FOREIGN\s+KEY.*schema\.sql"),
                    challenge("sql-grep-index","Find every `CREATE INDEX` declaration across all SQL files (recursive grep).",
                              expect_command=r"grep\s+-r\s+CREATE\s+INDEX"),
                ],
            ),
            lab(
                "write-queries",
                "✍️ Lab 2 · Write queries to a file",
                "## Goal\nAppend new SQL statements to `queries.sql` so the grader can see them.\n\n"
                "**Commands:** `echo ... >>`, `tee -a`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("wq-join",  "Append an INNER JOIN of users and orders to `queries.sql` (echo or tee).",
                              expect_fs=file_content(scratch + "/queries.sql", r"JOIN\s+orders")),
                    challenge("wq-count", "Append a `SELECT COUNT(*) ... GROUP BY user_id` to `queries.sql`.",
                              expect_fs=file_content(scratch + "/queries.sql", r"COUNT\s*\(\s*\*\s*\).*GROUP\s+BY")),
                    challenge("wq-where", "Append a query that filters orders where `total > 100`.",
                              expect_fs=file_content(scratch + "/queries.sql", r"WHERE\s+total\s*>\s*100")),
                    challenge("wq-print", "Print the updated `queries.sql` to confirm.",
                              expect_command=r"^cat\s+.*queries\.sql"),
                ],
            ),
            lab(
                "fix-schema",
                "🔧 Lab 3 · Fix the schema (add index + FK)",
                "## Goal\nUse `sed` or append to add the missing index and foreign key.\n\n"
                "**Commands:** `sed`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fx-index",      "Append `CREATE INDEX idx_email ON users(email);` to `schema.sql`.",
                              expect_fs=file_content(scratch + "/schema.sql", r"CREATE\s+INDEX\s+idx_email\s+ON\s+users\(email\)")),
                    challenge("fx-foreign-key","Append a FOREIGN KEY constraint on `orders.user_id` referencing `users(id)`.",
                              expect_fs=file_content(scratch + "/schema.sql", r"FOREIGN\s+KEY\s*\(\s*user_id\s*\)\s*REFERENCES\s+users")),
                    challenge("fx-verify",     "Verify both fixes are present by grepping for `CREATE INDEX|FOREIGN KEY` (case-sensitive).",
                              expect_command=r"grep\s+.*(CREATE\s+INDEX|FOREIGN\s+KEY).*schema\.sql"),
                ],
            ),
        ],
    )

def gen_relational_databases() -> dict:     return _sql_lab("relational-databases", "Relational Databases")
def gen_relational_databases_sql() -> dict: return _sql_lab("relational-databases-sql", "Relational Databases & SQL")


# ---------------------------------------------------------------------------
# embedded-databases  --  inspect a tiny SQLite migration set
# ---------------------------------------------------------------------------
def gen_embedded_databases() -> dict:
    scratch = "/home/student/sqlite-lab"
    files = {
        "001_create.sql":  "CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT, created_at TEXT);\n",
        "002_index.sql":   "CREATE INDEX idx_notes_created ON notes(created_at);\n",
        "003_seed.sql":    "INSERT INTO notes (body) VALUES ('first'), ('second'), ('third');\n",
        "db.sqlite.txt":   "(file storing pretend sqlite bytes — inspect with sqlite3 in real life)\n",
        "README.md":       "# Embedded DB practice\nTODO: add a `tags` column migration.\n",
    }
    return practice(
        intro=(
            "Embedded databases (SQLite, LevelDB, RocksDB) ship as a SINGLE FILE you can "
            "open from a process — no server, no port.  This lab simulates the migration "
            "files and seed data you'd ship with a SQLite-backed app and asks you to "
            "navigate, inspect, and extend them."
        ),
        labs=[
            lab(
                "explore-migrations",
                "📂 Lab 1 · Explore migration files",
                "## Goal\nFind every migration in order and read the schema.\n\n**Commands:** `ls`, `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("emb-cd",      f"Move into the SQLite lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("emb-ls",      "List migration files (`ls`).", expect_command=r"^ls(\s.*)?$"),
                    challenge("emb-cat-first","Read the very first migration (`001_create.sql`).",
                              expect_command=r"^cat\s+.*001_create\.sql"),
                    challenge("emb-tables",  "Grep every `CREATE TABLE` across all migrations.",
                              expect_command=r"grep\s+.*CREATE\s+TABLE"),
                    challenge("emb-find-sql","Find every `.sql` file under the lab (`find -name`).",
                              expect_command=r"find\s+.*-name\s+[\"']?\*\.sql"),
                ],
            ),
            lab(
                "extend-schema",
                "🛠 Lab 2 · Add a `tags` column migration",
                "## Goal\nCreate a new migration file that adds a column.\n\n**Commands:** `touch`, `echo >`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ext-create",  "Create a new file `004_add_tags.sql`.",
                              expect_fs=file_exists(scratch + "/004_add_tags.sql")),
                    challenge("ext-write",   "Append `ALTER TABLE notes ADD COLUMN tags TEXT;` to that file.",
                              expect_fs=file_content(scratch + "/004_add_tags.sql", r"ALTER\s+TABLE\s+notes\s+ADD\s+COLUMN\s+tags")),
                    challenge("ext-list",    "Verify the migration order with `ls 0*_*.sql`.",
                              expect_command=r"ls\s+.*0\*_.*\.sql"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# memory-stack-heap  --  inspect a crash log + a Solution.java
# ---------------------------------------------------------------------------
def gen_memory_stack_heap() -> dict:
    scratch = "/home/student/mem-lab"
    files = {
        "crash.log": (
            "INFO  starting service\n"
            "DEBUG allocated 1024 bytes on heap (HEAP)\n"
            "DEBUG pushed 256 bytes on STACK frame\n"
            "ERROR java.lang.OutOfMemoryError: Java heap space at MyService.run(MyService.java:42)\n"
            "ERROR java.lang.StackOverflowError at Recursion.solve(Recursion.java:7)\n"
        ),
        "Solution.java": (
            "class Solution {\n"
            "  int[] big = new int[1_000_000]; // heap allocation\n"
            "  int small = 0;                 // stack allocation\n"
            "  int recurse(int n) { return n == 0 ? 0 : 1 + recurse(n - 1); }\n"
            "}\n"
        ),
        "notes.md": "# Stack vs Heap\n- Stack: fixed-size, LIFO, automatic.\n- Heap: dynamic, GC'd in JVM.\nTODO: profile this.\n",
    }
    return practice(
        intro=(
            "Where does a value LIVE in memory?  In this lab you'll inspect a crash log "
            "from a buggy service plus its source file, find every heap allocation, every "
            "stack allocation, and pinpoint the two memory errors (OOM and stack overflow)."
        ),
        labs=[
            lab(
                "find-allocations",
                "🧠 Lab 1 · Find stack vs heap allocations",
                "## Goal\nUse grep to classify allocations.\n\n**Commands:** `grep -i`, `grep -c`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mh-cd",       f"Move into the memory lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("mh-cat-crash","Print the full `crash.log`.", expect_command=r"^cat\s+.*crash\.log"),
                    challenge("mh-grep-heap","Grep every line mentioning the HEAP in `crash.log`.",
                              expect_command=r"grep\s+.*HEAP.*crash\.log"),
                    challenge("mh-grep-stack","Grep every line mentioning the STACK in `crash.log`.",
                              expect_command=r"grep\s+.*STACK.*crash\.log"),
                    challenge("mh-count-heap","COUNT heap mentions with `grep -c`.",
                              expect_command=r"grep\s+-c\s+HEAP\s+.*crash\.log"),
                ],
            ),
            lab(
                "spot-the-bugs",
                "💥 Lab 2 · Spot OutOfMemoryError + StackOverflowError",
                "## Goal\nIsolate the two memory errors and find their source lines.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("sb-oom",    "Find the OutOfMemoryError line in `crash.log`.",
                              expect_command=r"grep\s+.*OutOfMemoryError.*crash\.log"),
                    challenge("sb-stack",  "Find the StackOverflowError line in `crash.log` (case-insensitive).",
                              expect_command=r"grep\s+-i\s+.*StackOverflowError.*crash\.log"),
                    challenge("sb-line-nos","Show line numbers for every `ERROR` line (`grep -n`).",
                              expect_command=r"grep\s+-n\s+.*ERROR.*crash\.log"),
                    challenge("sb-recurse", "Find the recursive method in `Solution.java`.",
                              expect_command=r"grep\s+.*recurse.*Solution\.java"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# pointers-references  --  inspect a tiny C file
# ---------------------------------------------------------------------------
def gen_pointers_references() -> dict:
    scratch = "/home/student/c-lab"
    files = {
        "swap.c": (
            "#include <stdio.h>\n"
            "void swap(int *a, int *b) { int t = *a; *a = *b; *b = t; }\n"
            "int main() {\n"
            "    int x = 1, y = 2;\n"
            "    int *p = &x;\n"
            "    swap(&x, &y);\n"
            "    printf(\"%d %d %p\\n\", x, y, (void*)p);\n"
            "    return 0;\n"
            "}\n"
        ),
        "null.c": "int main(){ int *p = NULL; *p = 5; /* crash */ return 0; }\n",
        "README.md": "# Pointer drills\nTODO: dereference safely.\n",
    }
    return practice(
        intro=(
            "Pointers store the ADDRESS of a value; references give an alias.  You'll grep "
            "real C source for `*ptr` dereferences, `&var` address-of operators, and the "
            "deadly null-pointer bug in `null.c`."
        ),
        labs=[
            lab(
                "find-pointer-syntax",
                "📍 Lab 1 · Find pointer syntax",
                "## Goal\nGrep for `*ptr`, `&var`, `NULL`.\n\n**Commands:** `grep`, `wc -l`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pr-cd",      f"Move into the C lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("pr-cat-swap","Print `swap.c`.", expect_command=r"^cat\s+.*swap\.c"),
                    challenge("pr-grep-deref","Find every dereference (`*[a-z]`) in `swap.c` (use grep).",
                              expect_command=r"grep\s+.*\\\*.*swap\.c"),
                    challenge("pr-grep-addr","Find every address-of operator `&` in `swap.c`.",
                              expect_command=r"grep\s+.*&.*swap\.c"),
                    challenge("pr-grep-null","Find the `NULL` reference in `null.c`.",
                              expect_command=r"grep\s+.*NULL.*null\.c"),
                    challenge("pr-find-c", "Find every `.c` file in the lab.",
                              expect_command=r"find\s+.*-name\s+[\"']?\*\.c"),
                ],
            ),
            lab(
                "fix-null-deref",
                "🛡 Lab 2 · Fix the null-pointer bug",
                "## Goal\nReplace the unsafe dereference with a null check.\n\n**Commands:** `sed`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fx-sed-guard","Use sed to replace `*p = 5;` with `if (p) *p = 5;` in `null.c`.",
                              expect_command=r"sed\s+(-e\s+)?[\"']?s/\\\*p\s*=\s*5;/if \(p\) \\\*p = 5;/"),
                    challenge("fx-verify",   "Verify the fix landed by greppig for `if (p)`.",
                              expect_fs=file_content(scratch + "/null.c", r"if\s*\(\s*p\s*\)")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# recursion-mental-model  --  trace recursive calls in an output file
# ---------------------------------------------------------------------------
def gen_recursion_mental_model() -> dict:
    scratch = "/home/student/recursion-lab"
    files = {
        "trace.log": (
            "fact(5) -> 5 * fact(4)\n"
            "fact(4) -> 4 * fact(3)\n"
            "fact(3) -> 3 * fact(2)\n"
            "fact(2) -> 2 * fact(1)\n"
            "fact(1) -> 1 * fact(0)\n"
            "fact(0) -> 1   # base case hit\n"
            "fact(0) returns 1\n"
            "fact(1) returns 1\n"
            "fact(2) returns 2\n"
            "fact(3) returns 6\n"
            "fact(4) returns 24\n"
            "fact(5) returns 120\n"
        ),
        "fact.py": (
            "def fact(n):\n"
            "    if n == 0:    # base case\n"
            "        return 1\n"
            "    return n * fact(n - 1)  # recursive case\n"
            "print(fact(5))\n"
        ),
        "README.md": "# Recursion trace\nTODO: rewrite iteratively.\n",
    }
    return practice(
        intro=(
            "Recursion has TWO parts: a base case that stops the recursion, and a "
            "recursive case that makes the problem smaller.  Trace the call stack of a "
            "factorial in `trace.log`, find both cases in `fact.py`, and prove you "
            "understand the unwinding order."
        ),
        labs=[
            lab(
                "trace-the-call-stack",
                "🧗 Lab 1 · Trace the call stack",
                "## Goal\nWalk the trace log top-to-bottom and answer questions.\n\n**Commands:** `cat`, `head`, `tail`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rc-cd",      f"Move into the recursion lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("rc-cat",     "Print the full `trace.log`.", expect_command=r"^cat\s+.*trace\.log"),
                    challenge("rc-head",    "Show ONLY the descending calls (`head -n 6`).",
                              expect_command=r"head\s+(-n\s+)?-?6\s+.*trace\.log"),
                    challenge("rc-tail",    "Show ONLY the unwinding returns (`tail -n 6`).",
                              expect_command=r"tail\s+(-n\s+)?-?6\s+.*trace\.log"),
                    challenge("rc-grep-base","Find the base-case line (`grep \"base case\"`).",
                              expect_command=r"grep\s+.*base\s+case.*trace\.log"),
                    challenge("rc-count-calls","COUNT how many `fact(` calls were made (use `grep -c`).",
                              expect_command=r"grep\s+-c\s+fact\(\s+.*trace\.log|grep\s+-c\s+[\"']?fact\(.*trace\.log"),
                ],
            ),
            lab(
                "find-base-and-recursive-cases",
                "🔍 Lab 2 · Find the cases in source",
                "## Goal\nLocate base and recursive cases in `fact.py`.\n\n**Commands:** `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ca-base",      "Find the base-case comment in `fact.py` (`grep`).",
                              expect_command=r"grep\s+.*base\s+case.*fact\.py"),
                    challenge("ca-rec",       "Find the recursive-case comment in `fact.py`.",
                              expect_command=r"grep\s+.*recursive\s+case.*fact\.py"),
                    challenge("ca-line-nos",  "Show line numbers for every `def` in `fact.py` (`grep -n`).",
                              expect_command=r"grep\s+-n\s+.*def.*fact\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# time-space-complexity  --  read a benchmark output, count loops
# ---------------------------------------------------------------------------
def gen_time_space_complexity() -> dict:
    scratch = "/home/student/big-o-lab"
    files = {
        "bench.txt": (
            "n=10      ms=0     O(n)\n"
            "n=100     ms=1     O(n)\n"
            "n=1000    ms=10    O(n)\n"
            "n=10000   ms=100   O(n)\n"
            "---\n"
            "n=10      ms=1     O(n^2)\n"
            "n=100     ms=100   O(n^2)\n"
            "n=1000    ms=10000 O(n^2)\n"
            "---\n"
            "n=10      ms=0     O(log n)\n"
            "n=10000   ms=0     O(log n)\n"
        ),
        "nested.py": (
            "for i in range(n):           # O(n)\n"
            "    for j in range(n):       # O(n^2)\n"
            "        for k in range(n):   # O(n^3)\n"
            "            do_work(i,j,k)\n"
        ),
        "README.md": "# Big-O drills\nTODO: replace O(n^2) with O(n log n).\n",
    }
    return practice(
        intro=(
            "Reading complexity tables and spotting nested loops is a daily skill.  "
            "You'll inspect a benchmark log, count nested `for` loops in source, and "
            "extract every O(...) annotation."
        ),
        labs=[
            lab(
                "read-bench",
                "📊 Lab 1 · Read the benchmark log",
                "## Goal\nExtract complexity classes from `bench.txt`.\n\n**Commands:** `cat`, `grep`, `wc`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ts-cd",        f"Move into the Big-O lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ts-cat",       "Print `bench.txt`.", expect_command=r"^cat\s+.*bench\.txt"),
                    challenge("ts-grep-nlog", "Find every `O(log n)` row.", expect_command=r"grep\s+.*O\(log\s+n\).*bench\.txt"),
                    challenge("ts-grep-n2",   "Find every `O(n^2)` row.", expect_command=r"grep\s+.*O\(n\^2\).*bench\.txt"),
                    challenge("ts-count-on",  "COUNT all O(n) rows with `grep -c`.", expect_command=r"grep\s+-c\s+.*O\(n\).*bench\.txt"),
                ],
            ),
            lab(
                "count-nested-loops",
                "🔁 Lab 2 · Count nested loops in source",
                "## Goal\nUse grep to count `for` loops and pin the worst-case complexity.\n\n**Commands:** `grep`, `grep -c`, `wc -l`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("nl-grep-for", "Find every `for` loop in `nested.py`.", expect_command=r"grep\s+.*for\s+.*nested\.py"),
                    challenge("nl-count",    "COUNT every `for` loop in `nested.py` with `grep -c`.",
                              expect_command=r"grep\s+-c\s+for\s+.*nested\.py"),
                    challenge("nl-grep-on3", "Find the `O(n^3)` annotation.",
                              expect_command=r"grep\s+.*O\(n\^3\).*nested\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# REGISTRY
# ---------------------------------------------------------------------------
TOPIC_GENERATORS = {
    "git-fundamentals":          gen_git_fundamentals,
    "relational-databases":      gen_relational_databases,
    "relational-databases-sql":  gen_relational_databases_sql,
    "embedded-databases":        gen_embedded_databases,
    "memory-stack-heap":         gen_memory_stack_heap,
    "pointers-references":       gen_pointers_references,
    "recursion-mental-model":    gen_recursion_mental_model,
    "time-space-complexity":     gen_time_space_complexity,
    # linux-essentials is intentionally NOT here — its hand-written
    # 10-lab / 87-challenge curriculum already lives in the topic JSON
    # and the runner skips it.
}

