"""Domain-specific practice generators for the `java/` folder.

Two topics: java-multithreading, java-concurrency-advanced.
"""
from __future__ import annotations
from . import cwd, file_content, challenge, lab, practice


def gen_java_multithreading() -> dict:
    scratch = "/home/student/java-mt"
    files = {
        "Counter.java": (
            "public class Counter {\n"
            "    private int n = 0;\n"
            "    public synchronized void inc() { n++; }\n"
            "    public synchronized int get() { return n; }\n"
            "}\n"
        ),
        "RaceDemo.java": (
            "public class RaceDemo {\n"
            "    public static void main(String[] args) throws Exception {\n"
            "        Counter c = new Counter();\n"
            "        Runnable r = () -> { for (int i = 0; i < 1000; i++) c.inc(); };\n"
            "        Thread t1 = new Thread(r);\n"
            "        Thread t2 = new Thread(r);\n"
            "        t1.start(); t2.start();\n"
            "        t1.join();  t2.join();\n"
            "        System.out.println(c.get());\n"
            "    }\n"
            "}\n"
        ),
        "VolatileFlag.java": (
            "public class VolatileFlag {\n"
            "    private static volatile boolean stop = false;\n"
            "    public static void requestStop() { stop = true; }\n"
            "    public static boolean shouldStop() { return stop; }\n"
            "}\n"
        ),
    }
    return practice(
        intro=(
            "Multithreading in Java: threads, `synchronized`, `volatile`, and "
            "`join`.  Inspect a thread-safe counter, a race-demo runner, and a "
            "volatile flag used for safe inter-thread visibility."
        ),
        labs=[
            lab(
                "find-thread-primitives",
                "🧵 Lab 1 · Find thread primitives",
                "## Goal\nGrep `Thread`, `synchronized`, `volatile`, `join`.\n\n**Commands:** `grep`, `grep -r`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mt-cd",        f"Move into the multithreading lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("mt-thread",    "Find every `new Thread(` call.",
                              expect_command=r"grep\s+.*new\s+Thread\(.*RaceDemo\.java"),
                    challenge("mt-sync",      "Find every `synchronized` method or block (recursive).",
                              expect_command=r"grep\s+-r\s+.*\bsynchronized\b"),
                    challenge("mt-volatile",  "Find every `volatile` field.",
                              expect_command=r"grep\s+-r\s+.*\bvolatile\b"),
                    challenge("mt-join",      "Find every `.join()` call.",
                              expect_command=r"grep\s+.*\.join\(\).*RaceDemo\.java"),
                    challenge("mt-start",     "Find every `.start()` call.",
                              expect_command=r"grep\s+.*\.start\(\).*RaceDemo\.java"),
                ],
            ),
            lab(
                "make-counter-atomic",
                "⚛️ Lab 2 · Switch to AtomicInteger",
                "## Goal\nAppend a new `AtomicCounter` class using `AtomicInteger`.\n\n**Commands:** `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ac-import","Append `import java.util.concurrent.atomic.AtomicInteger;` to `Counter.java`.",
                              expect_fs=file_content(scratch + "/Counter.java", r"import\s+java\.util\.concurrent\.atomic\.AtomicInteger")),
                    challenge("ac-class", "Append a `class AtomicCounter { AtomicInteger n = new AtomicInteger(); }` block.",
                              expect_fs=file_content(scratch + "/Counter.java", r"class\s+AtomicCounter\s*\{[^}]*AtomicInteger", flags="s")),
                ],
            ),
        ],
    )


def gen_java_concurrency_advanced() -> dict:
    scratch = "/home/student/java-conc"
    files = {
        "Executor.java": (
            "import java.util.concurrent.*;\n\n"
            "public class Executor {\n"
            "    public static void main(String[] args) throws Exception {\n"
            "        ExecutorService pool = Executors.newFixedThreadPool(4);\n"
            "        Future<Integer> f = pool.submit(() -> 42);\n"
            "        System.out.println(f.get());\n"
            "        pool.shutdown();\n"
            "    }\n"
            "}\n"
        ),
        "LockUsage.java": (
            "import java.util.concurrent.locks.*;\n\n"
            "public class LockUsage {\n"
            "    private final ReentrantLock lock = new ReentrantLock();\n"
            "    private int n;\n"
            "    public void inc() {\n"
            "        lock.lock();\n"
            "        try { n++; } finally { lock.unlock(); }\n"
            "    }\n"
            "}\n"
        ),
        "CompletableDemo.java": (
            "import java.util.concurrent.CompletableFuture;\n\n"
            "public class CompletableDemo {\n"
            "    public static void main(String[] args) {\n"
            "        CompletableFuture.supplyAsync(() -> 1)\n"
            "            .thenApply(n -> n + 1)\n"
            "            .thenAccept(System.out::println);\n"
            "    }\n"
            "}\n"
            "// TODO: add a CountDownLatch demo\n"
        ),
    }
    return practice(
        intro=(
            "Advanced concurrency: `ExecutorService`, `ReentrantLock`, "
            "`CompletableFuture`, latches, barriers.  Inspect three small demos "
            "and add a `CountDownLatch` example."
        ),
        labs=[
            lab(
                "find-concurrency",
                "🧱 Lab 1 · Find concurrency utilities",
                "## Goal\nGrep executors, locks, futures.\n\n**Commands:** `grep`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("c-cd",        f"Move into the concurrency lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("c-executor", "Find every `ExecutorService` reference.",
                              expect_command=r"grep\s+-r\s+.*ExecutorService"),
                    challenge("c-pool",     "Find every `Executors.new` factory call.",
                              expect_command=r"grep\s+-r\s+.*Executors\.new"),
                    challenge("c-lock",     "Find every `ReentrantLock` reference.",
                              expect_command=r"grep\s+-r\s+.*ReentrantLock"),
                    challenge("c-future",   "Find every `CompletableFuture` reference.",
                              expect_command=r"grep\s+-r\s+.*CompletableFuture"),
                    challenge("c-submit",   "Find every `.submit(` task submission.",
                              expect_command=r"grep\s+-r\s+.*\.submit\("),
                ],
            ),
            lab(
                "add-latch",
                "⏱ Lab 2 · Add a CountDownLatch",
                "## Goal\nCreate a new file demonstrating a `CountDownLatch`.\n\n**Commands:** `echo >`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("la-create","Create `LatchDemo.java` that imports `java.util.concurrent.CountDownLatch`.",
                              expect_fs=file_content(scratch + "/LatchDemo.java", r"import\s+java\.util\.concurrent\.CountDownLatch")),
                    challenge("la-await", "Append a `.await()` call inside `LatchDemo.java`.",
                              expect_fs=file_content(scratch + "/LatchDemo.java", r"\.await\(\s*\)")),
                ],
            ),
        ],
    )


TOPIC_GENERATORS = {
    "java-multithreading":        gen_java_multithreading,
    "java-concurrency-advanced":  gen_java_concurrency_advanced,
}

