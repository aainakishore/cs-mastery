"""Domain-specific practice generators for the `advanced/` folder.

2 topics: git-advanced, sql-advanced.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


def gen_git_advanced() -> dict:
    scratch = "/home/student/git-adv"
    files = {
        "history.log": (
            "* abc1234 (HEAD -> feature/login) add login form\n"
            "* def5678 wip - half done\n"
            "* fed4321 (origin/main, main) merge prepayment\n"
            "* 9876fed fix typo in README\n"
            "* 5432abc add deploy script\n"
            "* 1234567 initial commit\n"
        ),
        "rebase-notes.md": (
            "# Git rebase\n"
            "- git rebase -i HEAD~5  -> interactive rebase last 5 commits\n"
            "- pick / reword / squash / fixup / drop / edit\n"
            "- git rebase main             -> replay current branch on tip of main\n"
            "- git rebase --abort | --continue\n"
            "- never rebase shared/public branches\n"
        ),
        "bisect.md": (
            "# Git bisect\n"
            "1. git bisect start\n"
            "2. git bisect bad  HEAD            # this commit is broken\n"
            "3. git bisect good v1.0            # this one was fine\n"
            "4. test each suggested commit\n"
            "5. git bisect good | bad\n"
            "6. git bisect reset                # done\n"
            "TODO: scripted via `git bisect run ./test.sh`\n"
        ),
        "cherry-pick.md": (
            "# Cherry-pick & worktrees\n"
            "- git cherry-pick abc1234        -> apply that single commit here\n"
            "- git cherry-pick -x abc1234     -> include 'cherry picked from' note\n"
            "- git worktree add ../hotfix main -> second working dir\n"
            "- git reflog                     -> recover lost commits\n"
        ),
    }
    return practice(
        intro=(
            "Advanced Git: interactive rebase, bisect, cherry-pick, worktrees, "
            "reflog.  Inspect four reference cards and a sample log."
        ),
        labs=[
            lab(
                "history",
                "📜 Lab 1 · Inspect git history",
                "## Goal\nGrep commits + branches.\n\n**Commands:** `cat`, `grep`, `head`, `tail`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ga-cd",       f"Move into the git-advanced lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("ga-cat",      "Print `history.log`.", expect_command=r"^cat\s+.*history\.log"),
                    challenge("ga-head",    "Find the HEAD commit.",
                              expect_command=r"grep\s+.*HEAD.*history\.log"),
                    challenge("ga-origin",  "Find the `origin/main` line.",
                              expect_command=r"grep\s+.*origin/main.*history\.log"),
                    challenge("ga-wip",     "Find the WIP commit (`grep -i wip`).",
                              expect_command=r"grep\s+-i\s+.*wip.*history\.log"),
                ],
            ),
            lab(
                "rebase",
                "🔁 Lab 2 · Interactive rebase",
                "## Goal\nGrep rebase verbs.\n\n**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rb-cat",      "Print `rebase-notes.md`.", expect_command=r"^cat\s+.*rebase-notes\.md"),
                    challenge("rb-interactive","Find the `rebase -i` line.",
                              expect_command=r"grep\s+.*rebase\s+-i.*rebase-notes\.md"),
                    challenge("rb-squash",  "Find the squash verb.",
                              expect_command=r"grep\s+.*squash.*rebase-notes\.md"),
                    challenge("rb-abort",   "Find the `--abort` line.",
                              expect_command=r"grep\s+.*--abort.*rebase-notes\.md"),
                    challenge("rb-add-note","Append `- autosquash: rewrite via 'fixup!' commits` to `rebase-notes.md`.",
                              expect_fs=file_content(scratch + "/rebase-notes.md", r"autosquash")),
                ],
            ),
            lab(
                "bisect",
                "🔎 Lab 3 · Bisect",
                "## Goal\nGrep bisect steps.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("bi-cat",      "Print `bisect.md`.", expect_command=r"^cat\s+.*bisect\.md"),
                    challenge("bi-start",   "Find `bisect start`.",
                              expect_command=r"grep\s+.*bisect\s+start.*bisect\.md"),
                    challenge("bi-bad",     "Find `bisect bad`.",
                              expect_command=r"grep\s+.*bisect\s+bad.*bisect\.md"),
                    challenge("bi-good",    "Find `bisect good`.",
                              expect_command=r"grep\s+.*bisect\s+good.*bisect\.md"),
                    challenge("bi-reset",   "Find `bisect reset`.",
                              expect_command=r"grep\s+.*bisect\s+reset.*bisect\.md"),
                ],
            ),
            lab(
                "cherry-pick",
                "🍒 Lab 4 · Cherry-pick & friends",
                "## Goal\nGrep cherry-pick + worktree + reflog.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cp-cat",      "Print `cherry-pick.md`.", expect_command=r"^cat\s+.*cherry-pick\.md"),
                    challenge("cp-pick",    "Find `cherry-pick`.",
                              expect_command=r"grep\s+.*cherry-pick.*cherry-pick\.md"),
                    challenge("cp-x",       "Find the `-x` flag.",
                              expect_command=r"grep\s+.*cherry-pick\s+-x.*cherry-pick\.md"),
                    challenge("cp-worktree","Find `worktree`.",
                              expect_command=r"grep\s+.*worktree.*cherry-pick\.md"),
                    challenge("cp-reflog",  "Find `reflog`.",
                              expect_command=r"grep\s+.*reflog.*cherry-pick\.md"),
                ],
            ),
        ],
    )


def gen_sql_advanced() -> dict:
    scratch = "/home/student/sql-adv"
    files = {
        "window-fns.sql": (
            "-- Top 3 buyers per region using window functions\n"
            "SELECT region, customer_id, total_spent\n"
            "FROM (\n"
            "    SELECT\n"
            "        region,\n"
            "        customer_id,\n"
            "        SUM(total) AS total_spent,\n"
            "        ROW_NUMBER() OVER (PARTITION BY region ORDER BY SUM(total) DESC) AS rn\n"
            "    FROM orders\n"
            "    GROUP BY region, customer_id\n"
            ") t\n"
            "WHERE rn <= 3;\n\n"
            "-- Running total via SUM() OVER\n"
            "SELECT day, revenue,\n"
            "    SUM(revenue) OVER (ORDER BY day) AS running_total\n"
            "FROM daily_revenue;\n\n"
            "-- LAG / LEAD\n"
            "SELECT day, revenue,\n"
            "    LAG(revenue) OVER (ORDER BY day)  AS prev_day,\n"
            "    LEAD(revenue) OVER (ORDER BY day) AS next_day\n"
            "FROM daily_revenue;\n"
        ),
        "ctes.sql": (
            "-- Recursive CTE: org chart hierarchy\n"
            "WITH RECURSIVE org AS (\n"
            "    SELECT id, name, manager_id, 1 AS depth\n"
            "    FROM employees\n"
            "    WHERE manager_id IS NULL\n"
            "    UNION ALL\n"
            "    SELECT e.id, e.name, e.manager_id, o.depth + 1\n"
            "    FROM employees e JOIN org o ON e.manager_id = o.id\n"
            ")\n"
            "SELECT * FROM org ORDER BY depth, id;\n\n"
            "-- Materialised vs inlined CTE\n"
            "WITH active_users AS MATERIALIZED (\n"
            "    SELECT id FROM users WHERE last_seen > NOW() - INTERVAL '30 days'\n"
            ")\n"
            "SELECT COUNT(*) FROM active_users;\n"
        ),
        "explain.txt": (
            "Sort  (cost=2014.30..2014.55 rows=100 width=24)\n"
            "  Sort Key: total DESC\n"
            "  ->  HashAggregate  (cost=2010.00..2011.00 rows=100 width=24)\n"
            "        Group Key: customer_id\n"
            "        ->  Seq Scan on orders  (cost=0.00..1500.00 rows=50000 width=20)\n"
            "              Filter: (created_at > '2026-01-01')\n"
            "              Rows Removed by Filter: 950000\n"
            "Planning Time: 0.234 ms\n"
            "Execution Time: 2480.123 ms   -- TODO: add index on created_at\n"
        ),
    }
    return practice(
        intro=(
            "Advanced SQL: window functions (ROW_NUMBER, LAG/LEAD, running "
            "totals), CTEs (recursive + materialised), reading EXPLAIN plans.  "
            "Inspect three real SQL artifacts."
        ),
        labs=[
            lab(
                "window-fns",
                "🪟 Lab 1 · Window functions",
                "## Goal\nGrep OVER / PARTITION / LAG / LEAD.\n\n**Commands:** `cat`, `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("wf-cd",       f"Move into the SQL-advanced lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("wf-cat",      "Print `window-fns.sql`.", expect_command=r"^cat\s+.*window-fns\.sql"),
                    challenge("wf-over",    "Find every `OVER (` window call.",
                              expect_command=r"grep\s+.*\bOVER\s*\(.*window-fns\.sql"),
                    challenge("wf-partition","Find `PARTITION BY`.",
                              expect_command=r"grep\s+.*PARTITION\s+BY.*window-fns\.sql"),
                    challenge("wf-rownum",  "Find `ROW_NUMBER`.",
                              expect_command=r"grep\s+.*ROW_NUMBER.*window-fns\.sql"),
                    challenge("wf-lag",     "Find `LAG(`.",
                              expect_command=r"grep\s+.*\bLAG\(.*window-fns\.sql"),
                    challenge("wf-lead",    "Find `LEAD(`.",
                              expect_command=r"grep\s+.*\bLEAD\(.*window-fns\.sql"),
                    challenge("wf-count",   "COUNT total OVER clauses.",
                              expect_command=r"grep\s+-c\s+OVER.*window-fns\.sql"),
                ],
            ),
            lab(
                "ctes",
                "🪜 Lab 2 · CTEs (incl. recursive)",
                "## Goal\nGrep WITH / RECURSIVE / MATERIALIZED.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("cs-cat",      "Print `ctes.sql`.", expect_command=r"^cat\s+.*ctes\.sql"),
                    challenge("cs-with",    "Find every `WITH` clause.",
                              expect_command=r"grep\s+.*\bWITH\b.*ctes\.sql"),
                    challenge("cs-recurse", "Find `RECURSIVE`.",
                              expect_command=r"grep\s+.*RECURSIVE.*ctes\.sql"),
                    challenge("cs-union",   "Find `UNION ALL`.",
                              expect_command=r"grep\s+.*UNION\s+ALL.*ctes\.sql"),
                    challenge("cs-mat",     "Find `MATERIALIZED`.",
                              expect_command=r"grep\s+.*MATERIALIZED.*ctes\.sql"),
                ],
            ),
            lab(
                "explain",
                "🔬 Lab 3 · EXPLAIN plan",
                "## Goal\nFind scans + planning notes.\n\n**Commands:** `cat`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ex-cat",      "Print `explain.txt`.", expect_command=r"^cat\s+.*explain\.txt"),
                    challenge("ex-seq",     "Find the Seq Scan.",
                              expect_command=r"grep\s+.*Seq\s+Scan.*explain\.txt"),
                    challenge("ex-cost",    "Find every `cost=` line.",
                              expect_command=r"grep\s+.*cost=.*explain\.txt"),
                    challenge("ex-removed", "Find the `Rows Removed by Filter`.",
                              expect_command=r"grep\s+.*Rows\s+Removed.*explain\.txt"),
                    challenge("ex-exec",    "Find the Execution Time.",
                              expect_command=r"grep\s+.*Execution\s+Time.*explain\.txt"),
                    challenge("ex-todo",    "Find the TODO suggesting an index.",
                              expect_command=r"grep\s+.*TODO.*explain\.txt"),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "git-advanced": gen_git_advanced,
    "sql-advanced": gen_sql_advanced,
}

