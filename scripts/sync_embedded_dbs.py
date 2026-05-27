"""Find the canonical embedded-databases JSON and overwrite the duplicate's
practice block.  Both files load under the same topic id; the topic index
keeps the most recently registered.  Easiest fix: copy the foundations
practice into scaling.
"""
import json
from pathlib import Path

A = Path('src/content/topics/foundations/embedded-databases.json')
B = Path('src/content/topics/scaling/embedded-databases.json')

a = json.loads(A.read_text())
b = json.loads(B.read_text())

print('foundations labs:', [l['title'][:60] for l in (a.get('practice') or {}).get('labs', [])])
print('scaling     labs:', [l['title'][:60] for l in (b.get('practice') or {}).get('labs', [])])

# Sync practice from foundations into scaling
b['practice'] = a['practice']
B.write_text(json.dumps(b, indent=2) + '\n')
print('synced -> scaling now uses foundations practice (3 labs).')

