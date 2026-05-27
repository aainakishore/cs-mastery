"""Audit every topic JSON across the catalogue."""
import json, glob
GENERIC_LAB_TITLES = ['Find your way', 'Files & folders', 'Read & search',
                     'Whole-system tour', 'Pipes & transforms']
total = 0
no_practice = []
generic_practice = []
no_project = []
thin_guide = []
for jp in sorted(glob.glob('src/content/topics/**/*.json', recursive=True)):
    with open(jp) as f:
        d = json.load(f)
    tid = d['id']
    total += 1
    pr = d.get('practice')
    if not pr:
        no_practice.append(tid)
    else:
        titles = ' | '.join(l.get('title', '') for l in pr.get('labs', []))
        if any(g in titles for g in GENERIC_LAB_TITLES):
            generic_practice.append(tid)
    proj = d.get('project')
    if not proj:
        no_project.append(tid)
    guide = d.get('guide', '') or ''
    if len(guide) < 2500:
        thin_guide.append((tid, len(guide)))

print(f'TOTAL topics: {total}')
print(f'No practice block: {len(no_practice)}')
for t in no_practice[:20]:
    print(f'  {t}')
print(f'Still uses generic 5-lab template: {len(generic_practice)}')
for t in generic_practice[:20]:
    print(f'  {t}')
print(f'No project: {len(no_project)}')
for t in no_project[:20]:
    print(f'  {t}')
print(f'Thin guide (<2500 chars): {len(thin_guide)}')
for t, n in sorted(thin_guide, key=lambda x: x[1])[:20]:
    print(f'  {t}: {n} chars')

