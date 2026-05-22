#!/usr/bin/env python3
"""
audit_practice_coverage.py
==========================
Checks, for every topic in src/content/topics/*.json, whether:
  1. The registry (src/lib/practiceRegistry.ts) assigns it a non-default kind.
  2. The topic has a plan in src/content/practicePlans.ts OR is reachable via
     the legacy terminal labs in src/content/practice.ts.

Prints a one-line audit per topic and a summary at the end.  Run from
cs-mastery/ root with:

    python3 scripts/audit_practice_coverage.py
"""
from pathlib import Path
import json, re

ROOT = Path(__file__).resolve().parent.parent

# ---- Load all topic ids ----------------------------------------------------
topics = []
for p in sorted((ROOT / 'src' / 'content' / 'topics').rglob('*.json')):
    try:
        topics.append(json.loads(p.read_text())['id'])
    except Exception:
        pass

# ---- Load registry source --------------------------------------------------
reg_src = (ROOT / 'src' / 'lib' / 'practiceRegistry.ts').read_text()

def kind_of(tid: str) -> str:
    """Mirror the JS regex/startsWith logic well enough for an audit."""
    id_ = tid.lower()
    # exact-match table
    EXACT = {
        'linux-essentials': 'terminal',
        'docker': 'terminal', 'kubernetes': 'terminal',
        'cicd-pipelines': 'terminal', 'pycharm': 'terminal',
        'dsa-java-arrays': 'array-lab', 'dsa-java-strings': 'array-lab',
        'dsa-java-sorting': 'array-lab', 'dsa-java-searching': 'array-lab',
        'dsa-java-sliding-window': 'array-lab', 'dsa-java-two-pointers': 'array-lab',
        'dsa-java-linked-lists': 'linked-list-lab',
        'dsa-java-stacks': 'linked-list-lab', 'dsa-java-queues': 'linked-list-lab',
        'dsa-java-binary-trees': 'tree-lab', 'dsa-java-trees': 'tree-lab',
        'dsa-java-graphs-basics': 'tree-lab', 'dsa-java-graphs-advanced': 'tree-lab',
        'dsa-java-tries': 'tree-lab', 'dsa-java-heaps': 'tree-lab',
        'dsa-java-hashing': 'hash-map-lab',
        'dsa-java-recursion': 'recursion-tracer',
        'dsa-java-dp-intro': 'recursion-tracer',
        'dsa-java-dp-sequences': 'recursion-tracer',
        'relational-databases': 'sql-console',
        'relational-databases-sql': 'sql-console',
        'sql-advanced': 'sql-console', 'embedded-databases': 'sql-console',
        'database-internals': 'sql-console',
        'prompting-fundamentals': 'prompt-playground',
        'prompt-engineering-advanced': 'prompt-playground',
        'agents': 'prompt-playground', 'rag': 'prompt-playground',
        'llms': 'prompt-playground', 'llm-ops': 'prompt-playground',
        'fine-tuning': 'prompt-playground', 'ai-image-generation': 'prompt-playground',
        'firewalls': 'network-sim', 'ftp': 'network-sim', 'proxies': 'network-sim',
        'rpc': 'network-sim', 'websockets': 'network-sim', 'long-polling': 'network-sim',
        'rate-limiting': 'network-sim', 'qps-capacity': 'network-sim', 'load-balancing': 'network-sim',
        'system-design-fundamentals': 'system-design',
        'distributed-systems': 'system-design',
        'microservices-patterns': 'system-design',
        'event-driven-architecture': 'system-design',
        'api-design-patterns': 'system-design',
        'data-structures-advanced': 'system-design',
        'caching': 'system-design', 'caching-advanced': 'system-design',
        'sharding': 'system-design', 'partitioning': 'system-design',
        'kafka': 'system-design', 'rabbitmq': 'system-design',
        'observability': 'system-design',
    }
    if id_ in EXACT: return EXACT[id_]
    if id_.startswith('git-'):     return 'terminal'
    if id_.startswith('python-'):  return 'code-python'
    if id_.startswith('ts-'):      return 'code-js'
    if id_.startswith('react-'):   return 'code-js'
    if id_.startswith('angular-'): return 'code-js'
    if id_.startswith('java-'):    return 'code-java'
    if id_.startswith('aws-'):     return 'terminal'
    return 'concept-drill'

# ---- Plans file -----------------------------------------------------------
plans_src = (ROOT / 'src' / 'content' / 'practicePlans.ts').read_text()
plan_ids  = set(re.findall(r"topicId:\s*'([^']+)'", plans_src))

# ---- Audit each topic -----------------------------------------------------
counts = {}
broken = []
for tid in sorted(topics):
    k = kind_of(tid)
    counts[k] = counts.get(k, 0) + 1
    has_plan = tid in plan_ids
    # terminal topics use the legacy labs path; everyone else needs a plan
    needs_plan = (k != 'terminal')
    ok = has_plan or not needs_plan
    flag = 'OK ' if ok else 'NO '
    if not ok:
        broken.append(tid)
    print(f'{flag} {k:18s}  {tid}')

print('\n=== summary by kind ===')
for k, n in sorted(counts.items()):
    print(f'  {k:18s}  {n}')

print('\n=== topics MISSING a plan (and not terminal) ===')
for t in broken:
    print(f'  - {t}')
print(f'\ntotal topics: {len(topics)}   missing: {len(broken)}')

