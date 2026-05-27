"""Domain-specific practice generators for the `python/` folder.

Five topics, each with hand-written labs that exercise the topic's actual
Python idioms via the in-browser unix-simulator (grep/sed/awk/cat/find on
seeded .py files, plus FS predicates that check file contents).

Public API:
    TOPIC_GENERATORS: dict[str, () -> PracticeJson]
"""
from __future__ import annotations
from . import (
    cwd, file_exists, file_content,
    challenge, lab, practice,
)


# ---------------------------------------------------------------------------
# python-fundamentals
# ---------------------------------------------------------------------------
def gen_python_fundamentals() -> dict:
    scratch = "/home/student/py-fund"
    files = {
        "app.py": (
            "# Sample app exercising the Python basics.\n"
            "import sys\n\n"
            "def greet(name):\n"
            "    return f\"hello {name}\"\n\n"
            "def main():\n"
            "    nums = [1, 2, 3, 4, 5]\n"
            "    squares = [n * n for n in nums]\n"
            "    table = {n: n * n for n in nums}\n"
            "    text = \"the quick brown fox\"\n"
            "    print(greet(sys.argv[1] if len(sys.argv) > 1 else \"world\"))\n"
            "    print(squares, table, text.upper())\n\n"
            "if __name__ == \"__main__\":\n"
            "    main()\n"
            "# TODO: add a slice example\n"
        ),
        "utils.py": (
            "def add(a, b):\n    return a + b\n\n"
            "def sub(a, b):\n    return a - b\n\n"
            "def joiner(parts):\n    return \", \".join(parts)\n"
        ),
        "tests.py": (
            "from utils import add, sub\n"
            "assert add(2, 3) == 5\n"
            "assert sub(5, 1) == 4\n"
            "print(\"ok\")\n"
            "# FIXME: add more tests\n"
        ),
        "requirements.txt": "requests==2.31.0\npytest==7.4.0\n",
    }
    return practice(
        intro=(
            "Drill the Python basics on a tiny seeded codebase: lists, dicts, "
            "comprehensions, f-strings, slicing, modules.  We grade the SHAPE of "
            "the unix commands you use to inspect / modify the .py files (grep, "
            "sed, wc, cat, find), so every challenge mirrors a real day-of-coding "
            "workflow."
        ),
        labs=[
            lab(
                "explore-codebase",
                "🐍 Lab 1 · Explore the Python codebase",
                "## Goal\nNavigate, inspect, and count Python source.\n\n"
                "**Commands:** `ls`, `cat`, `wc -l`, `find`, `grep`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pf-cd",      f"Move into the Python scratch dir at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("pf-ls",      "List every file (`ls`).", expect_command=r"^ls(\s.*)?$"),
                    challenge("pf-find-py", "Find every `.py` file recursively (`find -name`).",
                              expect_command=r"find\s+.*-name\s+[\"']?\*\.py"),
                    challenge("pf-wc-app",  "Count the lines of `app.py` (`wc -l`).",
                              expect_command=r"wc\s+-l\s+.*app\.py"),
                    challenge("pf-cat-app", "Print `app.py`.", expect_command=r"^cat\s+.*app\.py"),
                    challenge("pf-head-utils","Show the first 5 lines of `utils.py` (`head -n 5`).",
                              expect_command=r"head\s+(-n\s+)?-?5\s+.*utils\.py"),
                ],
            ),
            lab(
                "find-python-idioms",
                "🔍 Lab 2 · Find core Python idioms",
                "## Goal\nUse grep to locate `def`, comprehensions, dicts, f-strings.\n\n"
                "**Commands:** `grep`, `grep -n`, `grep -c`, `grep -r`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("id-grep-def",      "Find every function definition (`grep ^def`) in `app.py`.",
                              expect_command=r"grep\s+.*[\"']?\^def.*app\.py|grep\s+.*\bdef\b.*app\.py"),
                    challenge("id-count-def",    "COUNT every `def` across ALL Python files (`grep -rc def`).",
                              expect_command=r"grep\s+-rc?\s+.*def|grep\s+-c\s+def"),
                    challenge("id-grep-comp",    "Find list / dict comprehensions in `app.py` (grep for `for .* in`).",
                              expect_command=r"grep\s+.*for\s+.*in.*app\.py"),
                    challenge("id-grep-fstr",    "Find every f-string in `app.py` (`grep f\"`).",
                              expect_command=r"grep\s+.*f[\"'].*app\.py"),
                    challenge("id-grep-import",  "Recursively grep every `import` statement (`grep -r import`).",
                              expect_command=r"grep\s+-r\s+.*import"),
                    challenge("id-line-nos",     "Show line numbers for every `def` in `utils.py` (`grep -n`).",
                              expect_command=r"grep\s+-n\s+.*def.*utils\.py"),
                ],
            ),
            lab(
                "edit-source",
                "✏️ Lab 3 · Edit the source",
                "## Goal\nAppend a new function and a TODO with shell tools.\n\n"
                "**Commands:** `echo >>`, `sed`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ed-add-mul",   "Append a new function `def mul(a, b): return a * b` to `utils.py`.",
                              expect_fs=file_content(scratch + "/utils.py", r"def\s+mul\s*\(\s*a\s*,\s*b\s*\)\s*:\s*return\s+a\s*\*\s*b")),
                    challenge("ed-todo",      "Append a `# TODO: more tests` line to `tests.py`.",
                              expect_fs=file_content(scratch + "/tests.py", r"#\s*TODO:\s*more\s+tests")),
                    challenge("ed-sed-rename","Use `sed` to rename `greet` to `say_hello` in `app.py`.",
                              expect_command=r"sed\s+(-e\s+)?[\"']?s/greet/say_hello"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# python-oop
# ---------------------------------------------------------------------------
def gen_python_oop() -> dict:
    scratch = "/home/student/py-oop"
    files = {
        "models.py": (
            "from dataclasses import dataclass\n\n"
            "class Animal:\n"
            "    def __init__(self, name):\n"
            "        self.name = name\n"
            "    def speak(self):\n"
            "        raise NotImplementedError\n\n"
            "class Dog(Animal):\n"
            "    def speak(self):\n"
            "        return f\"{self.name} says woof\"\n\n"
            "class Cat(Animal):\n"
            "    def speak(self):\n"
            "        return f\"{self.name} says meow\"\n\n"
            "@dataclass\n"
            "class Point:\n"
            "    x: int\n"
            "    y: int\n"
            "    @property\n"
            "    def magnitude(self):\n"
            "        return (self.x ** 2 + self.y ** 2) ** 0.5\n"
            "# TODO: add a Bird subclass\n"
        ),
        "shapes.py": (
            "class Shape:\n"
            "    def area(self):\n"
            "        raise NotImplementedError\n\n"
            "class Square(Shape):\n"
            "    def __init__(self, side):\n"
            "        self.side = side\n"
            "    def area(self):\n"
            "        return self.side * self.side\n"
            "# FIXME: add Circle\n"
        ),
        "tests.py": "from models import Dog, Cat\nassert Dog('rex').speak() == 'rex says woof'\n",
    }
    return practice(
        intro=(
            "Practise reading and extending an object-oriented Python codebase: "
            "inheritance, dataclasses, properties, dunder methods.  Use the "
            "terminal to count classes, locate `__init__`, and add a missing "
            "subclass."
        ),
        labs=[
            lab(
                "count-classes",
                "🏛 Lab 1 · Inventory the classes",
                "## Goal\nList every class & its methods.\n\n**Commands:** `grep`, `grep -c`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("oop-cd",      f"Move into the OOP scratch dir at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("oop-grep-class","Find every `class` declaration in `models.py`.",
                              expect_command=r"grep\s+.*\bclass\b.*models\.py"),
                    challenge("oop-count-class","COUNT classes across all `.py` files (`grep -rc class`).",
                              expect_command=r"grep\s+-rc?\s+.*\bclass\b"),
                    challenge("oop-grep-init","Find every `__init__` method in `models.py` with line numbers.",
                              expect_command=r"grep\s+-n\s+.*__init__.*models\.py"),
                    challenge("oop-grep-prop","Find every `@property` decorator in `models.py`.",
                              expect_command=r"grep\s+.*@property.*models\.py"),
                    challenge("oop-grep-data","Find every `@dataclass` usage (recursive grep).",
                              expect_command=r"grep\s+-r\s+@dataclass"),
                ],
            ),
            lab(
                "extend-hierarchy",
                "🐦 Lab 2 · Extend the class hierarchy",
                "## Goal\nAdd a `Bird` subclass and a missing `Circle` shape.\n\n**Commands:** `echo >>`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ex-bird",  "Append a `class Bird(Animal):` (with a `speak` returning `\"{name} says tweet\"`) to `models.py`.",
                              expect_fs=file_content(scratch + "/models.py", r"class\s+Bird\s*\(\s*Animal\s*\)\s*:")),
                    challenge("ex-tweet", "Confirm the new Bird `speak` returns a `tweet` string in `models.py`.",
                              expect_fs=file_content(scratch + "/models.py", r"tweet")),
                    challenge("ex-circle","Append a `class Circle(Shape):` with `__init__(self, r)` and `area = π*r*r` to `shapes.py`.",
                              expect_fs=file_content(scratch + "/shapes.py", r"class\s+Circle\s*\(\s*Shape\s*\)\s*:")),
                    challenge("ex-pi",    "Append a `radius` or `r` attribute to the new Circle.",
                              expect_fs=file_content(scratch + "/shapes.py", r"self\.r")),
                ],
            ),
            lab(
                "find-magic-methods",
                "✨ Lab 3 · Find magic / dunder methods",
                "## Goal\nLocate dunder methods (`__init__`, `__str__`, `__repr__`).\n\n**Commands:** `grep`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mm-init",   "Recursively find every `__init__` (`grep -r`).",
                              expect_command=r"grep\s+-r\s+.*__init__"),
                    challenge("mm-count",  "COUNT all dunder occurrences (`__.*__`) in `models.py`.",
                              expect_command=r"grep\s+-c\s+.*__.*__.*models\.py"),
                    challenge("mm-grep-inh","Find every subclass relation (parens after `class`) — `class X(Y)`.",
                              expect_command=r"grep\s+.*class\s+.*\(.*\).*models\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# python-functional
# ---------------------------------------------------------------------------
def gen_python_functional() -> dict:
    scratch = "/home/student/py-functional"
    files = {
        "pipeline.py": (
            "from functools import reduce\n"
            "from operator import add\n\n"
            "nums = [1, 2, 3, 4, 5]\n"
            "squares = list(map(lambda n: n * n, nums))\n"
            "evens   = list(filter(lambda n: n % 2 == 0, nums))\n"
            "total   = reduce(add, nums, 0)\n"
            "print(squares, evens, total)\n"
            "# TODO: pipeline-ify\n"
        ),
        "compose.py": (
            "def compose(*fns):\n"
            "    def inner(x):\n"
            "        for fn in reversed(fns):\n"
            "            x = fn(x)\n"
            "        return x\n"
            "    return inner\n\n"
            "double = lambda x: x * 2\n"
            "inc    = lambda x: x + 1\n"
            "print(compose(inc, double)(5))   # (5*2)+1 == 11\n"
        ),
        "iters.py": (
            "def naturals():\n"
            "    n = 0\n"
            "    while True:\n"
            "        n += 1\n"
            "        yield n\n\n"
            "from itertools import islice\n"
            "print(list(islice(naturals(), 5)))\n"
            "# FIXME: add itertools.chain\n"
        ),
    }
    return practice(
        intro=(
            "Functional Python lives at the intersection of `map`, `filter`, "
            "`reduce`, `lambda`, list comprehensions and generators.  This lab "
            "asks you to find them in a tiny seeded pipeline and tweak it."
        ),
        labs=[
            lab(
                "find-hof",
                "λ Lab 1 · Find higher-order functions",
                "## Goal\nLocate every `map`, `filter`, `reduce`, `lambda`.\n\n"
                "**Commands:** `grep`, `grep -r`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("fn-cd",     f"Move into the functional scratch dir at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("fn-map",    "Find every `map(...)` call in `pipeline.py`.",
                              expect_command=r"grep\s+.*\bmap\s*\(.*pipeline\.py"),
                    challenge("fn-filter", "Find every `filter(...)` call in `pipeline.py`.",
                              expect_command=r"grep\s+.*\bfilter\s*\(.*pipeline\.py"),
                    challenge("fn-reduce", "Recursively find every `reduce(...)` usage (`grep -r`).",
                              expect_command=r"grep\s+-r\s+.*reduce"),
                    challenge("fn-lambda", "Find every `lambda` keyword across the lab.",
                              expect_command=r"grep\s+-r\s+.*lambda"),
                    challenge("fn-count-lambda","COUNT lambdas in `pipeline.py` (`grep -c`).",
                              expect_command=r"grep\s+-c\s+lambda\s+.*pipeline\.py"),
                ],
            ),
            lab(
                "generators-and-itertools",
                "♾ Lab 2 · Generators & itertools",
                "## Goal\nFind `yield`, generators, and itertools usage.\n\n"
                "**Commands:** `grep`, `grep -n`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ge-grep-yield","Find every `yield` statement in `iters.py`.",
                              expect_command=r"grep\s+.*\byield\b.*iters\.py"),
                    challenge("ge-grep-itertools","Find every `itertools` import (`grep -r`).",
                              expect_command=r"grep\s+-r\s+itertools"),
                    challenge("ge-add-chain","Append a `from itertools import chain` line to `iters.py`.",
                              expect_fs=file_content(scratch + "/iters.py", r"from\s+itertools\s+import\s+(.*,\s*)?chain")),
                ],
            ),
            lab(
                "extend-pipeline",
                "🔗 Lab 3 · Extend the pipeline",
                "## Goal\nAppend a comprehension-based version of the pipeline.\n\n"
                "**Commands:** `echo >>`, `cat`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("ep-listcomp","Append `cubes = [n ** 3 for n in nums]` to `pipeline.py`.",
                              expect_fs=file_content(scratch + "/pipeline.py", r"cubes\s*=\s*\[\s*n\s*\*\*\s*3\s+for\s+n\s+in\s+nums\s*\]")),
                    challenge("ep-dictcomp","Append a dict comprehension `{n: n*n for n in nums}` to `pipeline.py`.",
                              expect_fs=file_content(scratch + "/pipeline.py", r"\{\s*n\s*:\s*n\s*\*\s*n\s+for\s+n\s+in\s+nums\s*\}")),
                    challenge("ep-verify","Print the updated `pipeline.py` to confirm both lines.",
                              expect_command=r"^cat\s+.*pipeline\.py"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# python-error-handling
# ---------------------------------------------------------------------------
def gen_python_error_handling() -> dict:
    scratch = "/home/student/py-errors"
    files = {
        "service.py": (
            "import json\n\n"
            "class ConfigError(Exception):\n"
            "    pass\n\n"
            "def load_config(path):\n"
            "    try:\n"
            "        with open(path) as f:\n"
            "            return json.load(f)\n"
            "    except FileNotFoundError as e:\n"
            "        raise ConfigError(f\"missing config: {path}\") from e\n"
            "    except json.JSONDecodeError as e:\n"
            "        raise ConfigError(f\"bad json: {path}\") from e\n"
            "    finally:\n"
            "        print(\"load_config attempted\")\n"
            "# TODO: handle PermissionError\n"
        ),
        "buggy.py": (
            "def divide(a, b):\n"
            "    return a / b   # FIXME: handle ZeroDivisionError\n\n"
            "print(divide(10, 0))\n"
        ),
        "traceback.log": (
            "Traceback (most recent call last):\n"
            "  File \"app.py\", line 12, in <module>\n"
            "    cfg = load_config(\"missing.json\")\n"
            "  File \"service.py\", line 8, in load_config\n"
            "    with open(path) as f:\n"
            "FileNotFoundError: [Errno 2] No such file or directory: 'missing.json'\n\n"
            "During handling of the above exception, another exception occurred:\n\n"
            "Traceback (most recent call last):\n"
            "  File \"app.py\", line 14, in <module>\n"
            "    cfg = load_config(\"missing.json\")\n"
            "service.ConfigError: missing config: missing.json\n"
        ),
    }
    return practice(
        intro=(
            "Errors in Python are first-class objects.  This lab walks through "
            "a tiny `service.py` that raises a custom `ConfigError`, plus a "
            "buggy module + a real traceback file — find the failure modes, "
            "patch the bug, and harden the code."
        ),
        labs=[
            lab(
                "find-try-except",
                "🛟 Lab 1 · Find `try` / `except` / `finally`",
                "## Goal\nGrep for every error-handling clause.\n\n"
                "**Commands:** `grep`, `grep -n`, `grep -c`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("eh-cd",      f"Move into the error-handling lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("eh-grep-try","Find every `try:` block in `service.py`.",
                              expect_command=r"grep\s+.*\btry\s*:.*service\.py"),
                    challenge("eh-grep-except","Find every `except` clause (with line numbers).",
                              expect_command=r"grep\s+-n\s+.*except.*service\.py"),
                    challenge("eh-grep-finally","Find the `finally:` clause.",
                              expect_command=r"grep\s+.*\bfinally\s*:.*service\.py"),
                    challenge("eh-grep-raise","Find every `raise` (custom or re-raise) in `service.py`.",
                              expect_command=r"grep\s+.*\braise\b.*service\.py"),
                    challenge("eh-count-except","COUNT `except` clauses across all `.py` files (`grep -rc`).",
                              expect_command=r"grep\s+-rc?\s+.*\bexcept\b"),
                ],
            ),
            lab(
                "patch-divide-by-zero",
                "🐞 Lab 2 · Patch the ZeroDivisionError",
                "## Goal\nFix `buggy.py` so it never crashes.\n\n**Commands:** `cat`, `sed`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("pd-cat",     "Print `buggy.py`.", expect_command=r"^cat\s+.*buggy\.py"),
                    challenge("pd-wrap",    "Append a safer `def safe_divide(a, b):` block that catches `ZeroDivisionError` to `buggy.py`.",
                              expect_fs=file_content(scratch + "/buggy.py", r"def\s+safe_divide.*ZeroDivisionError", flags="s")),
                    challenge("pd-verify",  "Verify a `try` block landed in `buggy.py`.",
                              expect_fs=file_content(scratch + "/buggy.py", r"\btry\s*:")),
                ],
            ),
            lab(
                "read-traceback",
                "📜 Lab 3 · Read the traceback",
                "## Goal\nFind the failing line + chained exception in `traceback.log`.\n\n"
                "**Commands:** `cat`, `grep`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("rt-cat",       "Print the full traceback log.", expect_command=r"^cat\s+.*traceback\.log"),
                    challenge("rt-grep-file","Find the `FileNotFoundError` line.",
                              expect_command=r"grep\s+.*FileNotFoundError.*traceback\.log"),
                    challenge("rt-grep-cfg", "Find the `ConfigError` line.",
                              expect_command=r"grep\s+.*ConfigError.*traceback\.log"),
                    challenge("rt-line-nos", "Show line numbers for every `File \"...\"` reference (`grep -n`).",
                              expect_command=r"grep\s+-n\s+.*File\s+[\"'].*traceback\.log"),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# python-type-hints
# ---------------------------------------------------------------------------
def gen_python_type_hints() -> dict:
    scratch = "/home/student/py-types"
    files = {
        "typed.py": (
            "from typing import Optional, Union, List, Dict\n\n"
            "def greet(name: str) -> str:\n"
            "    return f\"hello {name}\"\n\n"
            "def find(users: List[Dict[str, str]], key: str) -> Optional[Dict[str, str]]:\n"
            "    for u in users:\n"
            "        if u.get(\"id\") == key:\n"
            "            return u\n"
            "    return None\n\n"
            "MaybeInt = Optional[int]\n"
            "Pair = Union[int, float]\n"
            "# TODO: add a Protocol\n"
        ),
        "untyped.py": (
            "# A function with NO annotations — bad practice.\n"
            "def add(a, b):\n"
            "    return a + b\n"
            "# FIXME: annotate this\n"
        ),
        "mypy.ini": (
            "[mypy]\n"
            "python_version = 3.11\n"
            "strict = True\n"
            "warn_return_any = True\n"
            "# TODO: add per-module overrides\n"
        ),
    }
    return practice(
        intro=(
            "Type hints (PEP 484+) make Python far easier to refactor.  Inspect "
            "an annotated module, find every `: int` / `-> str` / `Optional[...]`, "
            "read the `mypy.ini`, and add hints to a deliberately-bare module."
        ),
        labs=[
            lab(
                "find-annotations",
                "🏷 Lab 1 · Find type annotations",
                "## Goal\nLocate every annotation, alias, and Optional.\n\n"
                "**Commands:** `grep`, `grep -c`, `grep -n`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("th-cd",      f"Move into the type-hints lab at `{scratch}`.", expect_fs=cwd(scratch)),
                    challenge("th-grep-arrow","Find every return-type arrow `->` in `typed.py`.",
                              expect_command=r"grep\s+.*->.*typed\.py"),
                    challenge("th-grep-opt", "Find every `Optional[...]` annotation.",
                              expect_command=r"grep\s+.*Optional\[.*typed\.py"),
                    challenge("th-grep-union","Find every `Union[...]` annotation.",
                              expect_command=r"grep\s+.*Union\[.*typed\.py"),
                    challenge("th-count-def","COUNT functions in `typed.py` (`grep -c ^def`).",
                              expect_command=r"grep\s+-c\s+[\"']?\^?def\s+.*typed\.py|grep\s+-c\s+\bdef\b.*typed\.py"),
                    challenge("th-imports", "Find the `from typing import ...` line.",
                              expect_command=r"grep\s+.*from\s+typing\s+import.*typed\.py"),
                ],
            ),
            lab(
                "annotate-untyped",
                "🩹 Lab 2 · Annotate `untyped.py`",
                "## Goal\nAdd full type hints to the bare function.\n\n"
                "**Commands:** `sed`, `cat`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("an-sed-signature",
                              "Use `sed` to replace `def add(a, b):` with `def add(a: int, b: int) -> int:` in `untyped.py`.",
                              expect_command=r"sed\s+(-e\s+)?[\"']?s/def\s+add\(a,\s*b\):/def\s+add\(a:\s+int,\s+b:\s+int\)\s+->\s+int:/"),
                    challenge("an-verify-int","Confirm the annotated signature landed in `untyped.py`.",
                              expect_fs=file_content(scratch + "/untyped.py", r"def\s+add\s*\(\s*a\s*:\s*int\s*,\s*b\s*:\s*int\s*\)\s*->\s*int\s*:")),
                ],
            ),
            lab(
                "inspect-mypy-config",
                "🛡 Lab 3 · Inspect the mypy config",
                "## Goal\nRead `mypy.ini`, confirm strict mode, tighten.\n\n"
                "**Commands:** `cat`, `grep`, `echo >>`",
                scratch_dir=scratch, files=files,
                challenges=[
                    challenge("mp-cat",     "Print `mypy.ini`.", expect_command=r"^cat\s+.*mypy\.ini"),
                    challenge("mp-strict",  "Confirm `strict = True` is set (grep).",
                              expect_command=r"grep\s+.*strict\s*=\s*True.*mypy\.ini"),
                    challenge("mp-tighten", "Append `disallow_untyped_defs = True` to `mypy.ini`.",
                              expect_fs=file_content(scratch + "/mypy.ini", r"disallow_untyped_defs\s*=\s*True")),
                ],
            ),
        ],
    )


# ---------------------------------------------------------------------------
# REGISTRY
# ---------------------------------------------------------------------------
TOPIC_GENERATORS = {
    "python-fundamentals":   gen_python_fundamentals,
    "python-oop":            gen_python_oop,
    "python-functional":     gen_python_functional,
    "python-error-handling": gen_python_error_handling,
    "python-type-hints":     gen_python_type_hints,
}

