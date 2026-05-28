#!/usr/bin/env python3
"""Add a 5th checklist item to the 13 remaining thin-project topics."""
import json
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')

EXTRAS = {
    'dsa-java/dsa-java-arrays.json': {
        "id": "proj-arr-5",
        "text": "Analysed why the brute-force O(n*k) sliding-window is too slow for n=100000 and justified the O(n) deque approach",
        "weight": 0
    },
    'dsa-java/dsa-java-graphs-advanced.json': {
        "id": "proj-gaadv-5",
        "text": "Described one real-world application of Dijkstra (GPS routing, network routing, or currency arbitrage detection)",
        "weight": 0
    },
    'dsa-java/dsa-java-hashing.json': {
        "id": "proj-hash-5",
        "text": "Explained why HashMap.get() is O(1) average but O(n) worst-case, and when worst-case occurs (hash collisions, adversarial keys)",
        "weight": 0
    },
    'dsa-java/dsa-java-heaps.json': {
        "id": "proj-heap-5",
        "text": "Explained why the two-heap approach is O(log n) per operation while maintaining a sorted array would be O(n) per insert",
        "weight": 0
    },
    'dsa-java/dsa-java-linked-lists.json': {
        "id": "proj-ll-5",
        "text": "Compared iterative vs recursive reverse: identified when O(n) stack space matters and why iterative is preferred in production for large lists",
        "weight": 0
    },
    'dsa-java/dsa-java-queues.json': {
        "id": "proj-q-5",
        "text": "Described a real system that uses a circular buffer (audio/video streaming ring buffer) and why fixed capacity with O(1) enqueue/dequeue is essential",
        "weight": 0
    },
    'dsa-java/dsa-java-sorting.json': {
        "id": "proj-sort-5",
        "text": "Explained when to use each algorithm: merge sort vs quick sort vs insertion sort vs Arrays.sort() in a Java production codebase, with reasoning",
        "weight": 0
    },
    'dsa-java/dsa-java-stacks.json': {
        "id": "proj-stk-5",
        "text": "Traced the full pipeline for (3+4)*2/7: infix input to Shunting-yard postfix conversion to final evaluation, showing stack state at each step",
        "weight": 0
    },
    'dsa-java/dsa-java-strings.json': {
        "id": "proj-str-5",
        "text": "Described a real use case for minimum window substring (log analysis: find shortest log window containing all error keywords)",
        "weight": 0
    },
    'dsa-java/dsa-java-trees.json': {
        "id": "proj-tree-5",
        "text": "Described why an AVL or Red-Black tree self-balances and how it prevents the O(n) degenerate BST worst-case for sorted-input insertion",
        "weight": 0
    },
    'java/java-multithreading.json': {
        "id": "proj-java-mt-5",
        "text": "Demonstrated with a code trace what happens without synchronisation: two producers both observe isFull()=false and overflow the queue",
        "weight": 0
    },
    'typescript/ts-advanced-types.json': {
        "id": "proj-ts-adv-5",
        "text": "Showed that the TypeScript compiler rejects emit with a wrong payload type at compile time and explained the resulting error message",
        "weight": 0
    },
    'typescript/ts-interfaces-types.json': {
        "id": "proj-ts-int-5",
        "text": "Explained how discriminated unions enable exhaustive narrowing: after checking resp.ok, TypeScript knows exactly which fields are available",
        "weight": 0
    },
}


def main():
    patched = 0
    for rel, extra_item in sorted(EXTRAS.items()):
        fp = ROOT / rel
        if not fp.exists():
            print(f'MISSING: {rel}')
            continue
        data = json.loads(fp.read_text(encoding='utf-8'))
        proj = data.get('project') or {}
        checklist = proj.get('checklist') or []
        existing_ids = {c.get('id') for c in checklist}
        if extra_item['id'] in existing_ids or len(checklist) >= 5:
            print(f'SKIP ({len(checklist)} items): {rel}')
            continue
        checklist.append(extra_item)
        proj['checklist'] = checklist
        data['project'] = proj
        fp.write_text(json.dumps(data, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')
        patched += 1
        print(f'PATCHED ({len(checklist)} items): {rel}')
    print(f'\nDone: {patched} patched.')


if __name__ == '__main__':
    main()

