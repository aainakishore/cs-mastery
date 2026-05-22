// Practice exercises for hands-on terminal practice.
// Each topic can have multiple "labs", each with a list of challenges.

import type { FsState, Node, DirNode, FileNode } from '../lib/terminalSim'

// ────────────────────────────────────────────────────────────────────────────
// FS path helpers
// ────────────────────────────────────────────────────────────────────────────
function nodeAt(fs: FsState, path: string): Node | null {
  if (path === '/' || !path) return fs.root
  const parts = path.split('/').filter(Boolean)
  let cur: Node = fs.root
  for (const p of parts) {
    if (cur.type !== 'dir') return null
    const next: Node | undefined = cur.children[p]
    if (!next) return null
    cur = next
  }
  return cur
}
function fileAt(fs: FsState, path: string): FileNode | null {
  const n = nodeAt(fs, path)
  return n && n.type === 'file' ? n : null
}
function dirAt(fs: FsState, path: string): DirNode | null {
  const n = nodeAt(fs, path)
  return n && n.type === 'dir' ? n : null
}

export interface Challenge {
  id: string
  prompt: string
  hint?: string
  expectCommand?: RegExp | RegExp[]
  expectOutput?: RegExp | RegExp[]
  expectFs?: (fs: FsState) => boolean
  reward?: number
}

export interface Lab {
  id: string
  title: string
  description: string
  setup?: (fs: FsState) => void
  challenges: Challenge[]
}

export interface TopicPractice {
  topicId: string
  intro: string
  labs: Lab[]
}

// ────────────────────────────────────────────────────────────────────────────
// Linux Essentials — 5 labs, ~30 challenges total
// ────────────────────────────────────────────────────────────────────────────
const linuxEssentialsPractice: TopicPractice = {
  topicId: 'linux-essentials',
  intro:
    'Get hands-on with Linux right in your browser. Each lab focuses on one ' +
    'family of commands. The terminal is a real simulator — try anything! ' +
    'Type `help` to list every command, `man <cmd>` to see usage.',
  labs: [
    // ── LAB 1: Navigation ──────────────────────────────────────────────
    {
      id: 'navigation',
      title: '🧭 Lab 1: Filesystem Navigation',
      description:
        '## Goal\nLearn to move around the filesystem. You start in `/home/student`.\n\n' +
        '**Try these commands:** `pwd`, `ls`, `cd`, `ls -la`, `cd ..`, `cd ~`',
      challenges: [
        {
          id: 'nav-pwd',
          prompt: 'Where are you right now? Print the current working directory.',
          expectCommand: /^pwd$/,
          hint: 'The command stands for "Print Working Directory".',
        },
        {
          id: 'nav-ls',
          prompt: 'List the contents of the current directory.',
          expectCommand: /^ls(\s.*)?$/,
        },
        {
          id: 'nav-ls-a',
          prompt: 'List ALL files including hidden ones (those starting with `.`).',
          expectCommand: /^ls\s+(-[la]+|-a|-la|-al)/,
          hint: 'Combine the -a flag with -l for a long listing.',
        },
        {
          id: 'nav-cd-etc',
          prompt: 'Navigate to the `/etc` directory.',
          expectFs: (fs) => fs.cwd === '/etc',
        },
        {
          id: 'nav-cd-home',
          prompt: 'Return to your home directory (use the shortcut, not the full path).',
          expectCommand: [/^cd\s+~$/, /^cd$/],
          expectFs: (fs) => fs.cwd === '/home/student',
        },
        {
          id: 'nav-cd-projects',
          prompt: 'Go into the `projects/demo-app` folder.',
          expectFs: (fs) => fs.cwd === '/home/student/projects/demo-app',
        },
      ],
    },

    // ── LAB 2: File ops ──────────────────────────────────────────────────
    {
      id: 'file-ops',
      title: '📁 Lab 2: Create, Copy, Move, Delete',
      description:
        '## Goal\nCreate folders and files, then copy / move / delete them.\n\n' +
        '**Commands:** `mkdir`, `touch`, `cp`, `mv`, `rm`',
      challenges: [
        {
          id: 'fo-mkdir',
          prompt: 'Create a new directory called `workspace` in your home folder.',
          expectFs: (fs) => dirAt(fs, '/home/student/workspace') !== null,
        },
        {
          id: 'fo-touch',
          prompt: 'Inside `workspace`, create an empty file `todo.txt`.',
          expectFs: (fs) => fileAt(fs, '/home/student/workspace/todo.txt') !== null,
        },
        {
          id: 'fo-mkdir-nested',
          prompt: 'Create the nested folders `workspace/2026/may` in ONE command (use `-p`).',
          expectCommand: /mkdir\s+-p\s+.*workspace\/2026\/may/,
        },
        {
          id: 'fo-cp',
          prompt: 'Copy `notes.txt` to `workspace/notes-backup.txt`.',
          expectFs: (fs) => fileAt(fs, '/home/student/workspace/notes-backup.txt') !== null,
        },
        {
          id: 'fo-rm',
          prompt: 'Delete `todo.txt` from your workspace.',
          expectFs: (fs) => {
            const ws = dirAt(fs, '/home/student/workspace')
            return ws !== null && !ws.children['todo.txt']
          },
        },
      ],
    },

    // ── LAB 3: Reading and searching ─────────────────────────────────────
    {
      id: 'reading',
      title: '🔍 Lab 3: Read Files & Search with grep',
      description:
        '## Goal\nView file contents and search inside them. Real production debugging skill.\n\n' +
        '**Commands:** `cat`, `head`, `tail`, `grep`, `wc`',
      challenges: [
        {
          id: 'rd-cat',
          prompt: 'Print the contents of `/etc/hosts`.',
          expectCommand: /^cat\s+\/etc\/hosts/,
          expectOutput: /localhost/,
        },
        {
          id: 'rd-tail',
          prompt: 'Show only the last 5 lines of `/var/log/syslog`.',
          expectCommand: /tail\s+(-n\s+)?-?5\s+\/var\/log\/syslog/,
        },
        {
          id: 'rd-grep-error',
          prompt: 'Find all lines containing "ERROR" in `/var/log/syslog`.',
          expectCommand: /grep\s+.*ERROR.*\/var\/log\/syslog/,
          expectOutput: /ERROR/,
        },
        {
          id: 'rd-grep-i',
          prompt: 'Search for "warn" (case-insensitive) in `/var/log/syslog`.',
          expectCommand: /grep\s+-i\s+.*warn/i,
        },
        {
          id: 'rd-pipe',
          prompt: 'Pipe the syslog through grep to find all ssh-related lines.',
          expectCommand: /cat\s+\/var\/log\/.*\|\s*grep|grep.*ssh.*\/var\/log/,
          hint: 'Try `cat /var/log/syslog | grep ssh` or `grep ssh /var/log/syslog`.',
        },
        {
          id: 'rd-wc',
          prompt: 'Count how many lines `/var/log/syslog` has (use `wc -l`).',
          expectCommand: /wc\s+-l\s+\/var\/log\/syslog|cat\s+\/var\/log\/syslog\s*\|\s*wc\s+-l/,
        },
      ],
    },

    // ── LAB 4: Permissions ───────────────────────────────────────────────
    {
      id: 'permissions',
      title: '🔐 Lab 4: Permissions & Ownership',
      description:
        '## Goal\nManage who can read / write / execute files. Critical for SSH keys and security.\n\n' +
        '**Commands:** `chmod`, `chown`, `ls -l`',
      challenges: [
        {
          id: 'pe-ls-l',
          prompt: 'Show the long listing (with permissions) of files in your home directory.',
          expectCommand: /ls\s+(-l|-la|-al|-lah)/,
        },
        {
          id: 'pe-chmod-600',
          prompt: 'Set `notes.txt` permissions to 600 (owner read/write only).',
          expectCommand: /chmod\s+600\s+.*notes\.txt/,
          expectFs: (fs) => fileAt(fs, '/home/student/notes.txt')?.perms === 'rw-------',
        },
        {
          id: 'pe-chmod-755',
          prompt: 'Create a file `deploy.sh` in your home folder and make it executable with mode 755.',
          expectFs: (fs) => {
            const f = fileAt(fs, '/home/student/deploy.sh')
            return f !== null && f.perms === 'rwxr-xr-x'
          },
        },
      ],
    },

    // ── LAB 5: Pipes & Redirection ───────────────────────────────────────
    {
      id: 'pipes',
      title: '⚡ Lab 5: Pipes & Redirection',
      description:
        '## Goal\nChain commands together and save output to files. The unix superpower.\n\n' +
        '**Operators:** `|` (pipe), `>` (overwrite), `>>` (append)',
      challenges: [
        {
          id: 'pi-redirect-out',
          prompt: 'Write "Hello Linux" into a file called `greeting.txt` in your home folder.',
          expectFs: (fs) => {
            const f = fileAt(fs, '/home/student/greeting.txt')
            return f !== null && /Hello Linux/.test(f.content)
          },
          hint: 'Try: `echo "Hello Linux" > greeting.txt`',
        },
        {
          id: 'pi-append',
          prompt: 'Append a second line to `greeting.txt` saying "Second line" (use `>>`).',
          expectFs: (fs) => {
            const f = fileAt(fs, '/home/student/greeting.txt')
            return f !== null && /Hello Linux[\s\S]*Second line/.test(f.content)
          },
        },
        {
          id: 'pi-count-errors',
          prompt: 'Count how many ERROR lines appear in `/var/log/syslog` using a pipe.',
          expectCommand: /grep\s+.*ERROR.*\/var\/log\/syslog\s*\|\s*wc\s+-l|cat.*\|\s*grep\s+.*ERROR.*\|\s*wc/,
        },
        {
          id: 'pi-save-errors',
          prompt: 'Save all ERROR lines from `/var/log/syslog` into a file `errors.txt` in your home folder.',
          expectFs: (fs) => {
            const f = fileAt(fs, '/home/student/errors.txt')
            return f !== null && /ERROR/.test(f.content)
          },
        },
      ],
    },
  ],
}

// ────────────────────────────────────────────────────────────────────────────
// Registry
// ────────────────────────────────────────────────────────────────────────────
export const TOPIC_PRACTICES: Record<string, TopicPractice> = {
  'linux-essentials': linuxEssentialsPractice,
}

export function getPractice(topicId: string): TopicPractice | undefined {
  return TOPIC_PRACTICES[topicId]
}

export function hasPractice(topicId: string): boolean {
  return topicId in TOPIC_PRACTICES
}

// Test a challenge against an executed command + fs state
export function checkChallenge(
  ch: Challenge,
  lastCommand: string,
  lastOutput: string,
  fs: FsState,
): boolean {
  const matchArr = (p: RegExp | RegExp[] | undefined, s: string) => {
    if (!p) return null // not checked
    const arr = Array.isArray(p) ? p : [p]
    return arr.some(r => r.test(s))
  }
  const cmdOk = matchArr(ch.expectCommand, lastCommand)
  const outOk = matchArr(ch.expectOutput, lastOutput)
  const fsOk = ch.expectFs ? ch.expectFs(fs) : null
  // Any defined check must pass. All defined checks pass.
  const checks = [cmdOk, outOk, fsOk].filter(v => v !== null) as boolean[]
  if (checks.length === 0) return false
  return checks.every(Boolean)
}

