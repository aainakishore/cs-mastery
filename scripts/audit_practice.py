#!/usr/bin/env python3
"""
audit.py
--------
Cross-check every topic JSON against the generated practice plans.
Prints a compact table (quiz q count vs practice challenge count) and
exits 1 if any drill-eligible topic has fewer than TARGET challenges.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLANS = ROOT / "src" / "content" / "practicePlans.ts"
TOPICS = ROOT / "src" / "content" / "topics"
TARGET = 20            # drill plans must reach this
SUP_TARGET = 15        # every topic must also ship a review drill of this size

text = PLANS.read_text()

NON_DRILL_PREFIXES = ("python-", "ts-", "react-", "angular-", "java-")
NON_DRILL_TOPICS = {
    "relational-databases", "relational-databases-sql", "sql-advanced",
    "embedded-databases", "database-internals",
    "dsa-java-arrays", "dsa-java-strings", "dsa-java-sorting",
    "dsa-java-searching", "dsa-java-sliding-window", "dsa-java-two-pointers",
    "linux-essentials", "docker", "kubernetes", "cicd-pipelines", "pycharm",
}


def is_non_drill(tid):
    return (
        tid.startswith(NON_DRILL_PREFIXES)
        or tid in NON_DRILL_TOPICS
        or tid.startswith("git-")
        or tid.startswith("aws-")
    )


# Terminal topics use the legacy section-wise Linux/Git/Docker sim and have
# NO MCQ supplement (the quiz at /quiz/:id already covers MCQs).
TERMINAL_TOPICS = {
    "linux-essentials", "docker", "kubernetes", "cicd-pipelines", "pycharm",
    "git-fundamentals", "git-advanced",
}


def is_terminal(tid):
    return (
        tid in TERMINAL_TOPICS
        or tid.startswith("git-")
        or tid.startswith("aws-")
    )


# Match a plan block inside the main `const PLANS = { ... }` map.  Supplements
# live in a second map and follow the same shape.
block_pat = re.compile(r"  '([^']+)': \{\n  topicId:.+?\n  \],\n\},", flags=re.DOTALL)

# Split PLANS map vs SUPPLEMENT map so we can count them separately.
plans_section = text
sup_section = ""
m = re.search(r"const SUPPLEMENT[^{]*\{", text)
if m:
    plans_section = text[: m.start()]
    sup_section = text[m.end():]

counts = {}
for m in block_pat.finditer(plans_section):
    tid = m.group(1)
    counts[tid] = len(re.findall(r"\n      id: ", m.group(0)))

sup_counts = {}
for m in block_pat.finditer(sup_section):
    tid = m.group(1)
    sup_counts[tid] = len(re.findall(r"\n      id: ", m.group(0)))

topic_info = {}
for jp in TOPICS.rglob("*.json"):
    try:
        data = json.loads(jp.read_text())
    except Exception:
        continue
    tid = data.get("id")
    if not tid:
        continue
    topic_info[tid] = {
        "q":  len(data.get("questions") or []),
        "fc": len(data.get("flashcards") or []),
    }

missing, under, ok, sup_missing = [], [], 0, []
print("  TOPIC                                  QUIZ  PRAC  SUP   STATUS")
print("  -----                                  ----  ----  ---   ------")
for tid in sorted(topic_info):
    q = topic_info[tid]["q"]
    p = counts.get(tid, 0)
    s = sup_counts.get(tid, 0)
    if p == 0:
        if is_non_drill(tid):
            if is_terminal(tid):
                # Terminal topics use the legacy Linux/Git/Docker sim and
                # intentionally have no supplement drill.
                status = "terminal lab"
                ok += 1
            else:
                status = "non-drill lab"
                if s < SUP_TARGET:
                    sup_missing.append(tid); status = "non-drill · SUP<{}".format(SUP_TARGET)
                else:
                    ok += 1
        else:
            missing.append(tid); status = "NO PLAN"
    elif is_non_drill(tid):
        if is_terminal(tid):
            status = "terminal lab"
            ok += 1
        else:
            status = "non-drill OK"
            if s < SUP_TARGET:
                sup_missing.append(tid); status = "non-drill · SUP<{}".format(SUP_TARGET)
            else:
                ok += 1
    elif p < TARGET:
        under.append(tid); status = "< {}".format(TARGET)
    else:
        ok += 1
        status = "OK"
    print("  {:<38} {:>4}  {:>4}  {:>3}   {}".format(tid, q, p, s, status))

print("\n  Total: {} topics, {} plans, {} supplements, {} healthy".format(
    len(topic_info), len(counts), len(sup_counts), ok))
if missing:
    print("  Missing plans:", missing)
if under:
    print("  Under target ({}): {}".format(TARGET, under))
if sup_missing:
    print("  Missing supplement (>={}): {}".format(SUP_TARGET, sup_missing))
sys.exit(1 if (missing or under or sup_missing) else 0)
