#!/usr/bin/env python3
"""Add a `practice` block to every topic JSON that doesn't already have one.

Each generated block matches the JSON shape compiled by
src/content/practice.ts (FsCheck DSL + regex strings).  Labs are themed per
domain (Python/TypeScript/React/Angular/Java/AWS/Docker/Kubernetes/SQL/Git/
AI/Networking/etc.) so prompts feel topic-appropriate while keeping the
universal command-line skills (nav, files, search, pipes, sysadmin).

Run:    python3 scripts/gen_topic_practice.py
Idempotent: skip topics that already have a `practice` field.

ALWAYS reuses the same FsCheck/regex schema that linux-essentials uses, so
the runtime grader needs zero changes.
"""
from __future__ import annotations
from pathlib import Path
import json
import re

ROOT = Path(__file__).resolve().parent.parent
TOPICS_DIR = ROOT / "src" / "content" / "topics"

# ---------------------------------------------------------------------------
# Theme registry — pick a (scratchDir, ext, language, sampleFiles, keyword)
# tuple per topic id.  This mirrors themeForTopic() in src/content/practice.ts
# so JSON labs feel consistent with the auto-themed fallback.
# ---------------------------------------------------------------------------

THEME_DEFAULTS = {
    'python': ('/home/student/python-lab', 'py', 'Python', {
        'app.py':    '# Sample Python app\nimport sys\n\ndef greet(name):\n    print(f"hello {name}")\n\nif __name__ == "__main__":\n    greet(sys.argv[1] if len(sys.argv) > 1 else "world")\n# TODO: add tests\n',
        'utils.py':  'def add(a, b):\n    return a + b\n\ndef sub(a, b):\n    return a - b\n',
        'tests.py':  'def test_add():\n    assert add(2, 3) == 5\n# FIXME: more tests\n',
        'requirements.txt': 'requests==2.31.0\npytest==7.4.0\nfastapi==0.104.0\n',
    }),
    'typescript': ('/home/student/ts-lab', 'ts', 'TypeScript', {
        'index.ts':  'export function greet(name: string): string {\n  return `hello ${name}`\n}\n// TODO: add types\n',
        'types.ts':  'export interface User { id: number; name: string }\nexport type Role = "admin" | "user"\n',
        'tests.ts':  'import { greet } from "./index"\nconsole.assert(greet("a") === "hello a")\n',
        'tsconfig.json': '{ "compilerOptions": { "strict": true, "target": "ES2022" } }\n',
    }),
    'react': ('/home/student/react-lab', 'tsx', 'React', {
        'App.tsx':   'import { useState } from "react"\nexport function App() {\n  const [n, setN] = useState(0)\n  return <button onClick={() => setN(n + 1)}>{n}</button>\n}\n// TODO: extract hook\n',
        'hooks.ts':  'import { useEffect } from "react"\nexport function useTitle(t: string) {\n  useEffect(() => { document.title = t }, [t])\n}\n',
        'package.json': '{"name":"react-lab","scripts":{"build":"vite build"}}\n',
    }),
    'angular': ('/home/student/angular-lab', 'ts', 'Angular', {
        'app.component.ts': '@Component({ selector: "app-root", template: `<h1>{{title}}</h1>` })\nexport class AppComponent { title = "demo"; }\n// TODO: signals\n',
        'main.ts':          'import { bootstrapApplication } from "@angular/platform-browser"\nimport { AppComponent } from "./app.component"\nbootstrapApplication(AppComponent)\n',
        'app.routes.ts':    'export const routes = [{ path: "", component: HomeComponent }]\n',
    }),
    'java': ('/home/student/java-lab', 'java', 'Java', {
        'Main.java':  'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello Java");\n  }\n}\n// TODO: stream API\n',
        'Solution.java': 'class Solution {\n  public int[] twoSum(int[] nums, int target) {\n    // FIXME\n    return new int[]{0,0};\n  }\n}\n',
        'pom.xml':    '<project><modelVersion>4.0.0</modelVersion><groupId>demo</groupId><artifactId>app</artifactId><version>1.0</version></project>\n',
    }),
    'aws': ('/home/student/aws-lab', 'yml', 'AWS', {
        'cloudformation.yml': 'AWSTemplateFormatVersion: "2010-09-09"\nResources:\n  Bucket:\n    Type: AWS::S3::Bucket\n# TODO: add lambda\n',
        'lambda.py':  'def handler(event, context):\n    return { "statusCode": 200, "body": "hello from lambda" }\n',
        's3-policy.json': '{ "Version": "2012-10-17", "Statement": [{ "Effect": "Allow", "Action": "s3:*", "Resource": "*" }] }\n',
    }),
    'devops': ('/home/student/devops-lab', 'yml', 'DevOps', {
        'Dockerfile': 'FROM node:20\nWORKDIR /app\nCOPY . .\nRUN npm install\nCMD ["node", "server.js"]\n# TODO: multi-stage\n',
        'docker-compose.yml': 'version: "3"\nservices:\n  web:\n    build: .\n    ports: ["8080:8080"]\n',
        'deployment.yml': 'apiVersion: apps/v1\nkind: Deployment\nmetadata: { name: web }\nspec: { replicas: 3 }\n',
        'pipeline.yml': 'stages:\n  - build\n  - test\n  - deploy\n# FIXME: secrets\n',
    }),
    'sql': ('/home/student/sql-lab', 'sql', 'SQL', {
        'schema.sql':  'CREATE TABLE users (id INT PRIMARY KEY, name TEXT, email TEXT);\nCREATE INDEX idx_email ON users(email);\n-- TODO: add foreign key\n',
        'queries.sql': "SELECT * FROM users WHERE name LIKE 'A%';\nSELECT COUNT(*) FROM users;\n-- FIXME: add join\n",
        'seed.sql':    "INSERT INTO users VALUES (1, 'Alice', 'a@x.com'), (2, 'Bob', 'b@x.com');\n",
    }),
    'git': ('/home/student/git-lab', 'txt', 'Git', {
        'README.md':   '# Practice repo\n\nPractice repo for hands-on git.\nTODO: explore.\n',
        '.gitignore':  'node_modules/\n*.log\n.env\n',
        'CHANGELOG.md': '# Changelog\n\n## v1.0.0 - 2026-01-15\n- initial release\n\n# TODO: link PRs\n',
    }),
    'ai': ('/home/student/ai-lab', 'py', 'AI/ML', {
        'train.py':   'import torch\nmodel = torch.nn.Linear(10, 1)\n# TODO: training loop\n',
        'prompt.txt': 'You are a helpful assistant.\nUser: explain transformers in one line.\n',
        'config.yml': 'model: gpt-4\ntemperature: 0.7\nmax_tokens: 500\n',
    }),
    'network': ('/home/student/net-lab', 'conf', 'Networking', {
        'nginx.conf': 'server {\n  listen 80;\n  location / { proxy_pass http://backend; }\n}\n# TODO: rate limit\n',
        'haproxy.cfg': 'frontend http\n  bind *:80\n  default_backend servers\n',
        'firewall.rules': '# allow ssh\n22/tcp ACCEPT\n# block telnet\n23/tcp DROP\n',
    }),
    'security': ('/home/student/sec-lab', 'txt', 'Security', {
        'audit.log': '2026-01-01 LOGIN user=alice ip=10.0.0.1 OK\n2026-01-01 LOGIN user=root ip=192.168.1.5 FAIL\nERROR: brute-force attempt\nWARN: weak password reuse\n',
        'policy.yml': 'min_password_length: 14\nmfa_required: true\n# TODO: rotate secrets\n',
        'README.md':  '# Security drills\n\nTODO: harden the stack.\n',
    }),
    'finance': ('/home/student/finance-lab', 'csv', 'Finance', {
        'transactions.csv': 'date,merchant,amount\n2026-01-02,Coffee Shop,4.50\n2026-01-03,Salary,3200.00\n2026-01-04,Rent,-1100.00\n2026-01-05,Groceries,-85.20\n',
        'budget.txt':       'Goal: save 20% of income.\nERROR: overspend on dining last month.\n# TODO: review subscriptions\n',
        'README.md':        '# Personal finance drills\n\nTODO: budget tighter.\n',
    }),
    'scratch': ('/home/student/scratch', 'txt', '', {
        'README.md':  '# Scratch\n\nScratch directory for hands-on practice.\nThe TODO marker below is a target for your grep practice.\n# TODO: exercises\n',
        'notes.txt':  'Key concepts:\n- concept one\n- concept two\n- concept three\nERROR: example error line\nWARN: example warn line\nINFO: example info line\n',
        'data.csv':   'id,name,value\n1,alpha,10\n2,beta,20\n3,gamma,30\n',
    }),
}

# ---------------------------------------------------------------------------
# Pick a theme key for each topic.  This mirrors themeForTopic() in
# src/content/practice.ts so the JSON practice and the fallback agree.
# ---------------------------------------------------------------------------

def theme_for(tid: str, title: str, unit: int) -> str:
    t = tid.lower()
    if t.startswith('python-') or t == 'python' or unit == 2:    return 'python'
    if t.startswith('ts-')     or t == 'typescript' or unit == 3: return 'typescript'
    if t.startswith('react-')  or unit == 4:                      return 'react'
    if t.startswith('angular-') or unit == 5:                     return 'angular'
    if t.startswith('java-') or t.startswith('dsa-java-') or unit in (8, 14): return 'java'
    if t.startswith('aws-')    or t == 'cloud-fundamentals' or t == 'serverless-patterns' or unit == 18: return 'aws'
    if t in ('docker', 'kubernetes', 'cicd-pipelines'):           return 'devops'
    if 'sql' in t or 'database' in t or t.startswith('relational-'): return 'sql'
    if t.startswith('git-'):                                       return 'git'
    if t.startswith('ai-') or unit in (7, 11):                    return 'ai'
    if unit == 6 or 'network' in t or 'rpc' in t or 'proxy' in t or 'rate-limit' in t: return 'network'
    if unit == 12 or 'security' in t or 'jwt' in t or 'oauth' in t or 'tls' in t: return 'security'
    if unit == 15 or t in ('budgeting', 'investing', 'taxation', 'insurance', 'retirement-planning', 'real-estate', 'cryptocurrency'): return 'finance'
    return 'scratch'

# ---------------------------------------------------------------------------
# Lab generator — produces 5 labs of topic-themed challenges per topic.
# All challenges share the same shape as linux-essentials.json so the
# runtime compiler in practice.ts handles them with zero code changes.
# ---------------------------------------------------------------------------

def make_labs(tid: str, title: str, keyword: str, theme_key: str):
    scratch, ext, lang, files = THEME_DEFAULTS[theme_key]
    scratch_re = scratch.replace('/', r'\/')
    kw = keyword or 'TODO'
    kw_lower = kw.lower()
    setup = { 'scratchDir': scratch, 'files': files }
    # Pick a sample file name that exists in the seeded files map for the theme
    sample_file = 'README.md' if 'README.md' in files else next(iter(files))
    sample_re = re.escape(sample_file).replace(r'\.', r'\.')

    # ---- Lab A: navigation ------------------------------------------------
    lab_a = {
        'id': 'core-nav',
        'title': '\ud83e\udded Lab A \u00b7 Find your way around the ' + lang + ' scratch dir',
        'description': '## Goal\nLearn the core navigation commands while exploring the ' + lang + ' scratch dir.\n\n**Commands:** `pwd`, `ls`, `cd`, `tree`, `stat`, `file`',
        'setup': setup,
        'challenges': [
            {'id': 'a-pwd',   'prompt': 'Print the current directory.', 'expectCommand': '^pwd$'},
            {'id': 'a-cd',    'prompt': f'Go to your scratch dir `{scratch}`.', 'expectFs': {'kind': 'cwd', 'path': scratch}},
            {'id': 'a-ls',    'prompt': 'List the files there (`ls`).', 'expectCommand': '^ls(\\s.*)?$'},
            {'id': 'a-ls-l',  'prompt': 'Long listing (`ls -l`).', 'expectCommand': 'ls\\s+-l'},
            {'id': 'a-tree',  'prompt': 'Show a tree view of the current directory.', 'expectCommand': '^tree(\\s.*)?$'},
            {'id': 'a-stat',  'prompt': f'Run `stat` on `{sample_file}`.', 'expectCommand': f'stat\\s+.*{sample_re}'},
            {'id': 'a-file',  'prompt': f'Identify the type of `{sample_file}` with `file`.', 'expectCommand': f'^file\\s+.*{sample_re}'},
        ],
    }

    # ---- Lab B: file ops --------------------------------------------------
    backup_ext = ext if ext else 'txt'
    lab_b = {
        'id': 'core-files',
        'title': '\ud83d\udcc1 Lab B \u00b7 Create, copy, move, delete',
        'description': '## Goal\nManage files & folders in your scratch dir.\n\n**Commands:** `mkdir`, `touch`, `cp`, `mv`, `rm`, `mkdir -p`',
        'setup': setup,
        'challenges': [
            {'id': 'b-mkdir',  'prompt': f'Create a directory called `backup` inside `{scratch}`.',
             'expectFs': {'kind': 'dirExists', 'path': scratch + '/backup'}},
            {'id': 'b-touch',  'prompt': f'Create an empty file `backup/log.{backup_ext}`.',
             'expectFs': {'kind': 'fileExists', 'path': scratch + '/backup/log.' + backup_ext}},
            {'id': 'b-cp',     'prompt': f'Copy `{sample_file}` to `backup/{sample_file}.bak`.',
             'expectFs': {'kind': 'fileExists', 'path': scratch + '/backup/' + sample_file + '.bak'}},
            {'id': 'b-mv',     'prompt': f'Rename `backup/log.{backup_ext}` to `backup/old.log`.',
             'expectFs': {'kind': 'and', 'checks': [
                {'kind': 'fileExists',  'path': scratch + '/backup/old.log'},
                {'kind': 'fileMissing', 'path': scratch + '/backup/log.' + backup_ext},
             ]}},
            {'id': 'b-rm',     'prompt': 'Delete `backup/old.log`.',
             'expectFs': {'kind': 'fileMissing', 'path': scratch + '/backup/old.log'}},
            {'id': 'b-mkdir-p','prompt': 'Use `mkdir -p` to create nested `backup/2026/may`.',
             'expectCommand': 'mkdir\\s+-p\\s+.*backup\\/2026\\/may'},
        ],
    }

    # ---- Lab C: read & search --------------------------------------------
    lab_c = {
        'id': 'core-read',
        'title': '\ud83d\udd0d Lab C \u00b7 Read & search ' + title + ' notes',
        'description': f'## Goal\nView contents and `grep` inside them.\n\n**Commands:** `cat`, `head`, `tail`, `wc`, `grep -i/-n/-c/-r`',
        'setup': setup,
        'challenges': [
            {'id': 'c-cat',   'prompt': f'Print `{sample_file}` with `cat`.', 'expectCommand': f'cat\\s+.*{sample_re}'},
            {'id': 'c-cat-n', 'prompt': f'Print `{sample_file}` WITH line numbers (`cat -n`).', 'expectCommand': f'cat\\s+-n\\s+.*{sample_re}'},
            {'id': 'c-head',  'prompt': f'First 3 lines of `{sample_file}` (`head -n 3`).', 'expectCommand': f'head\\s+(-n\\s+)?-?3\\s+.*{sample_re}'},
            {'id': 'c-tail',  'prompt': f'Last 2 lines of `{sample_file}` (`tail -n 2`).', 'expectCommand': f'tail\\s+(-n\\s+)?-?2\\s+.*{sample_re}'},
            {'id': 'c-wc',    'prompt': f'Count lines of `{sample_file}` (`wc -l`).', 'expectCommand': f'wc\\s+-l\\s+.*{sample_re}'},
            {'id': 'c-grep',  'prompt': f'Find lines containing `{kw}` in `{sample_file}`.', 'expectCommand': f'grep\\s+.*{re.escape(kw)}.*{sample_re}'},
            {'id': 'c-grep-i','prompt': f'Case-insensitive search for `{kw_lower}` recursively (`grep -ri`).', 'expectCommand': 'grep\\s+-[ri]+\\s+'},
            {'id': 'c-grep-c','prompt': f'Count matches of `{kw}` in `{sample_file}` with `grep -c`.', 'expectCommand': f'grep\\s+-c\\s+{re.escape(kw)}'},
        ],
    }

    # ---- Lab D: pipes & transforms ---------------------------------------
    lab_d = {
        'id': 'core-pipe',
        'title': '\u26a1 Lab D \u00b7 Pipe & transform ' + title + ' files',
        'description': '## Goal\nChain commands together.\n\n**Operators:** `|`, `>`, `>>`     **Commands:** `sort`, `uniq`, `cut`, `tr`, `sed`, `awk`, `tee`',
        'setup': setup,
        'challenges': [
            {'id': 'd-redirect','prompt': f'Write "{lang} practice" into `note.txt` in your scratch dir.',
             'expectFs': {'kind': 'fileContent', 'path': scratch + '/note.txt', 'matches': re.escape(lang) if lang else 'practice'}},
            {'id': 'd-append', 'prompt': 'Append a second line "line two" to that file (`>>`).',
             'expectFs': {'kind': 'fileContent', 'path': scratch + '/note.txt', 'matches': 'line two'}},
            {'id': 'd-pipe',   'prompt': f'Pipe `cat {sample_file}` into `grep {kw}`.',
             'expectCommand': f'cat\\s+.*{sample_re}\\s*\\|\\s*grep\\s+.*{re.escape(kw)}'},
            {'id': 'd-sort',   'prompt': 'Pipe `ls` through `sort -r`.', 'expectCommand': 'ls(\\s+.*)?\\s*\\|\\s*sort\\s+-r'},
            {'id': 'd-uniq',   'prompt': f'Pipe `cat {sample_file} | sort | uniq` to dedupe lines.',
             'expectCommand': f'cat.*{sample_re}.*\\|\\s*sort.*\\|\\s*uniq'},
            {'id': 'd-cut',    'prompt': 'Cut the first field of any file using `cut -d`.', 'expectCommand': 'cut\\s+-d'},
            {'id': 'd-tr',     'prompt': f'Pipe `{sample_file}` through `tr a-z A-Z` to uppercase it.',
             'expectCommand': f'cat.*{sample_re}.*\\|\\s*tr\\s+[a-zA-Z\\-]+'},
            {'id': 'd-sed',    'prompt': f'Use `sed` to replace `{kw}` with DONE in `{sample_file}`.',
             'expectCommand': f"sed\\s+(-e\\s+)?[\"']?s/{re.escape(kw)}/DONE"},
            {'id': 'd-awk',    'prompt': 'Use `awk` to print the first column of any file (`awk {print $1}`).', 'expectCommand': 'awk\\s+[\"\\\']?\\{print\\s+\\$1\\}'},
            {'id': 'd-tee',    'prompt': 'Pipe `ls` through `tee files.txt` so it both prints AND saves.', 'expectCommand': 'ls.*\\|\\s*tee\\s+'},
        ],
    }

    # ---- Lab E: whole-system + tooling tour ------------------------------
    lab_e = {
        'id': 'core-sys',
        'title': '\ud83d\udda5 Lab E \u00b7 ' + title + ' \u00b7 system & tooling tour',
        'description': '## Goal\nWalk through every other command family.\n\n**Commands:** `ps`, `df`, `du`, `free`, `uptime`, `date`, `id`, `uname`, `chmod`, `tar`, `curl`, `ssh`, `find`, `history`, `which`, `man`, `echo $VAR`, `export`, `alias`',
        'setup': setup,
        'challenges': [
            {'id': 'e-ps',     'prompt': 'List processes with `ps`.', 'expectCommand': '^ps(\\s.*)?$'},
            {'id': 'e-df',     'prompt': 'Disk usage with `df`.', 'expectCommand': '^df(\\s.*)?$'},
            {'id': 'e-du',     'prompt': f'Disk usage of `{scratch}` (`du`).', 'expectCommand': f'du\\s+.*{scratch_re}'},
            {'id': 'e-free',   'prompt': 'Memory with `free`.', 'expectCommand': '^free(\\s.*)?$'},
            {'id': 'e-uptime', 'prompt': 'Show uptime.', 'expectCommand': '^uptime$'},
            {'id': 'e-date',   'prompt': 'Current date.', 'expectCommand': '^date$'},
            {'id': 'e-id',     'prompt': 'Your user id (`id`).', 'expectCommand': '^id$'},
            {'id': 'e-uname',  'prompt': 'Kernel info (`uname -a`).', 'expectCommand': '^uname\\s+-a'},
            {'id': 'e-chmod',  'prompt': f'Chmod `{sample_file}` to 644.', 'expectCommand': f'chmod\\s+644\\s+.*{sample_re}'},
            {'id': 'e-tar',    'prompt': f'Create a tar.gz of `{scratch}` called `bundle.tgz`.', 'expectCommand': 'tar\\s+-c[vz]*f\\s+bundle\\.tgz'},
            {'id': 'e-curl',   'prompt': 'Run `curl https://example.com`.', 'expectCommand': '^curl\\s+https?:'},
            {'id': 'e-ssh',    'prompt': 'Run `ssh user@host` (simulated).', 'expectCommand': '^ssh\\s+\\S+@\\S+'},
            {'id': 'e-find',   'prompt': f'Find files named `*.{backup_ext}` under your scratch dir.', 'expectCommand': f'find\\s+.*-name\\s+["\\\']?\\*\\.{backup_ext}'},
            {'id': 'e-history','prompt': 'Show your command history.', 'expectCommand': '^history$'},
            {'id': 'e-which',  'prompt': 'Find which `grep` you would run.', 'expectCommand': '^which\\s+grep'},
            {'id': 'e-man',    'prompt': 'Open the manual for `find`.', 'expectCommand': '^man\\s+find'},
            {'id': 'e-export', 'prompt': 'Export an env var (`export TOPIC=demo`).', 'expectCommand': '^export\\s+TOPIC=', 'expectFs': {'kind': 'envHas', 'name': 'TOPIC'}},
            {'id': 'e-echo-var','prompt': 'Echo the TOPIC env var.', 'expectCommand': '^echo\\s+\\$TOPIC'},
            {'id': 'e-alias',  'prompt': 'List aliases.', 'expectCommand': '^alias$'},
        ],
    }

    return [lab_a, lab_b, lab_c, lab_d, lab_e]


def make_intro(title: str, theme_key: str) -> str:
    _, _, lang, _ = THEME_DEFAULTS[theme_key]
    base = (
        f'Practise the universal command-line skills with files themed for {lang or title}. '
        f'Your scratch directory is pre-seeded with {lang or title.lower()} sample files so '
        'every `grep`, `sed`, `awk`, `find`, and pipe you run hits realistic content for '
        f'{title}.  Type `help` in the terminal to list all ~80 commands.'
    )
    return base


def keyword_for(data: dict) -> str:
    # Try to pick a meaningful keyword from the topic title or first question.
    title = data.get('title', '')
    # Prefer the first capitalised word from the title (e.g. "Python", "Docker", "Kubernetes").
    m = re.search(r'\b([A-Z][A-Za-z]{2,})\b', title)
    if m:
        return m.group(1)
    return 'TODO'


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

added = 0
skipped = 0
all_topics = sorted(TOPICS_DIR.rglob('*.json'))
for jp in all_topics:
    data = json.loads(jp.read_text())
    if 'practice' in data:
        skipped += 1
        continue
    tid    = data.get('id', jp.stem)
    title  = data.get('title', tid.replace('-', ' ').title())
    unit   = int(data.get('unit', 1))
    theme  = theme_for(tid, title, unit)
    keyword = keyword_for(data)
    practice = {
        'intro': make_intro(title, theme),
        'labs':  make_labs(tid, title, keyword, theme),
    }
    # Append at the end of the topic JSON so diffs are tidy.
    data['practice'] = practice
    jp.write_text(json.dumps(data, indent=2, ensure_ascii=True))
    added += 1
    n_ch = sum(len(l['challenges']) for l in practice['labs'])
    print(f'  + {tid:<35} {theme:<10} {len(practice["labs"])} labs / {n_ch} challenges')

print(f'\nAdded practice to {added} topics, skipped {skipped} (already had it).')

