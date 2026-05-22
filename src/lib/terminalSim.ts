// ============================================================================
//  TERMINAL SIMULATOR
// ----------------------------------------------------------------------------
//  A pure-JavaScript Linux-like shell that runs ENTIRELY inside the browser.
//  - No backend, no network, no real shell commands are ever executed.
//  - Used by the "Practice" route so learners can rehearse commands safely.
//  - Every topic (not just Linux) can mount a custom virtual filesystem here
//    so practice is universal: Python, SQL, Docker, K8s, AWS … all reuse it.
//
//  HOW IT WORKS (for non-TS readers):
//   1. We model the filesystem as nested JavaScript objects (DirNode/FileNode).
//   2. `execute(fs, line)` parses one shell command line, handles pipes (|)
//      and redirection (> / >>), then dispatches to a per-command function.
//   3. Each command function returns { stdout, stderr, code } — the same
//      idea as a real Unix process (exit code 0 = success).
//   4. State (cwd, history, env) lives on the `FsState` object and is
//      mutated as commands run. The React UI clones it so it can re-render.
//
//  Commands implemented (covers virtually every common interactive command):
//    ls cd pwd mkdir rmdir touch rm cp mv ln find tree stat file
//    cat tac head tail nl more less wc grep sed awk cut tr sort uniq tee
//    chmod chown chgrp umask
//    echo printf env printenv export unset set alias unalias source
//    history clear reset help man which whatis
//    ps top kill pgrep pkill jobs bg fg nohup
//    df du free uptime date cal uname whoami id groups hostname tty users
//    mount umount lsblk blkid fdisk lscpu lsmem lspci lsusb dmesg
//    tar gzip gunzip zip unzip
//    curl wget ping traceroute dig nslookup host ifconfig ip ss netstat
//    ssh scp rsync git docker kubectl python python3 node npm java javac
//      mvn gradle make sudo systemctl service journalctl crontab
//    seq yes true false sleep test [ expr basename dirname realpath mktemp
//    diff cmp md5sum sha256sum base64 xxd od
//
//  NOTE on safety: most network/admin commands are MOCKED — they return
//  plausible canned output. This is enough to practice typing the command,
//  recognising flags, and chaining pipes — but never touches the real OS.
// ============================================================================

// ---------------------------------------------------------------------------
// TYPES
// ---------------------------------------------------------------------------
// A FileNode is one regular file (has byte content + permission string).
export type FileNode = {
  type: 'file'
  name: string
  content: string
  perms: string  // 9-char rwx string, e.g. "rw-r--r--"
  owner: string
  group?: string
  size: number
  mtime?: string // last modification time (display only)
}

// A DirNode is a directory: it stores child nodes in a name→node map.
export type DirNode = {
  type: 'dir'
  name: string
  children: Record<string, Node>
  perms: string
  owner: string
  group?: string
}

// A Node is either a file or a directory.
export type Node = FileNode | DirNode

// FsState captures everything about the live virtual machine:
//   - the root of the filesystem
//   - the current working directory ("where you are")
//   - the user/host (for the prompt)
//   - environment variables, aliases, command history
export interface FsState {
  root: DirNode
  cwd: string          // absolute path, e.g. "/home/student"
  user: string
  host: string
  env: Record<string, string>
  aliases: Record<string, string>
  history: string[]    // every command the user typed, in order
}

// ---------------------------------------------------------------------------
// PATH HELPERS  — these convert messy user input (~/x, ../y) to a canonical
// absolute path, then look up nodes in the tree.
// ---------------------------------------------------------------------------

// normalizePath:  given the current directory and any path the user typed,
// produce a clean, absolute path with no `.`, no `..`, no redundant slashes.
//
// Examples (cwd = "/home/student"):
//   normalizePath(cwd, "")            →  "/home/student"
//   normalizePath(cwd, "notes.txt")   →  "/home/student/notes.txt"
//   normalizePath(cwd, "../etc")      →  "/home/etc"
//   normalizePath(cwd, "~")           →  "/home/student"
//   normalizePath(cwd, "/var/log")    →  "/var/log"
export function normalizePath(cwd: string, p: string): string {
  if (!p) return cwd
  // ~ and ~/foo expand to the user's home folder (we hard-code "student").
  if (p === '~' || p.startsWith('~/')) p = p.replace(/^~/, '/home/student')
  // Anything that doesn't start with `/` is relative to the current dir.
  const absolute = p.startsWith('/') ? p : cwd.replace(/\/$/, '') + '/' + p
  // Walk the path piece by piece, applying `.` and `..` as we go.
  const parts = absolute.split('/').filter(Boolean)
  const stack: string[] = []
  for (const part of parts) {
    if (part === '.') continue                       // "."  → stay where we are
    if (part === '..') { stack.pop(); continue }     // ".." → step one up
    stack.push(part)
  }
  return '/' + stack.join('/')
}

// getNode:  follow an absolute path through the tree.  Returns the matching
// FileNode/DirNode, or null if anything along the way doesn't exist.
function getNode(root: DirNode, path: string): Node | null {
  if (path === '/' || path === '') return root
  const parts = path.split('/').filter(Boolean)
  let cur: Node = root
  for (const part of parts) {
    if (cur.type !== 'dir') return null              // can't go INTO a file
    const next: Node | undefined = cur.children[part]
    if (!next) return null                           // missing piece → bail
    cur = next
  }
  return cur
}

// getParent:  for a path like "/a/b/c", return the DirNode for "/a/b".
// Used by commands that create or delete the last component (`touch`, `rm`).
function getParent(root: DirNode, path: string): DirNode | null {
  const parts = path.split('/').filter(Boolean)
  parts.pop()                                        // drop the final piece
  const parentPath = '/' + parts.join('/')
  const n = getNode(root, parentPath)
  return n && n.type === 'dir' ? n : null
}

// basename:  the LAST component of a path.  "/a/b/c.txt" → "c.txt".
function basename(path: string): string {
  return path.split('/').filter(Boolean).pop() ?? ''
}

// dirname:  the path WITHOUT its last component.  "/a/b/c.txt" → "/a/b".
function dirname(path: string): string {
  const parts = path.split('/').filter(Boolean)
  parts.pop()
  return '/' + parts.join('/')
}

// Small helpers for building a starter FS in a readable way.
// `mkFile` defaults to rw-r--r-- ownership by `student`; `mkDir` defaults to
// rwxr-xr-x ownership by `student`.  Override either when you need root-owned
// /etc files, executable scripts, etc.
export function mkFile(name: string, content: string, perms = 'rw-r--r--', owner = 'student'): FileNode {
  return { type: 'file', name, content, perms, owner, group: owner, size: content.length, mtime: 'Jan 15 09:00' }
}
export function mkDir(name: string, children: Record<string, Node>, perms = 'rwxr-xr-x', owner = 'student'): DirNode {
  return { type: 'dir', name, children, perms, owner, group: owner }
}

// ---------------------------------------------------------------------------
// DEFAULT STARTER FILESYSTEM  — used when a topic does not supply its own.
// ---------------------------------------------------------------------------
export function makeStarterFs(): FsState {
  const root = mkDir('', {
    bin: mkDir('bin', {}),
    etc: mkDir('etc', {
      hosts: mkFile('hosts', '127.0.0.1   localhost\n10.0.0.5    db.internal\n10.0.0.6    cache.internal\n', 'rw-r--r--', 'root'),
      passwd: mkFile('passwd', 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000::/home/student:/bin/bash\n', 'rw-r--r--', 'root'),
      'os-release': mkFile('os-release', 'NAME="Ubuntu"\nVERSION="22.04 LTS"\nID=ubuntu\n', 'rw-r--r--', 'root'),
      hostname: mkFile('hostname', 'practice\n', 'rw-r--r--', 'root'),
      shells: mkFile('shells', '/bin/sh\n/bin/bash\n/bin/zsh\n', 'rw-r--r--', 'root'),
      group: mkFile('group', 'root:x:0:\nstudent:x:1000:\n', 'rw-r--r--', 'root'),
    }, 'rwxr-xr-x', 'root'),
    home: mkDir('home', {
      student: mkDir('student', {
        'notes.txt': mkFile('notes.txt', 'Welcome to your home directory!\nThis is your personal space.\nTry: ls -la to see all files including hidden.\n'),
        '.bashrc': mkFile('.bashrc', 'export PATH=$PATH:/usr/local/bin\nexport EDITOR=nano\nalias ll="ls -la"\n'),
        '.profile': mkFile('.profile', '# ~/.profile - login shell config\n'),
        projects: mkDir('projects', {
          'demo-app': mkDir('demo-app', {
            'README.md': mkFile('README.md', '# Demo App\n\nA sample project to practice Linux commands.\n'),
            'app.js': mkFile('app.js', 'console.log("Hello from Linux!")\n', 'rw-r--r--'),
            'package.json': mkFile('package.json', '{ "name": "demo-app", "version": "1.0.0" }\n'),
          }),
        }),
      }),
    }),
    var: mkDir('var', {
      log: mkDir('log', {
        syslog: mkFile('syslog',
          'Jan 15 09:00:01 server systemd[1]: Started Cron Daemon.\n' +
          'Jan 15 09:05:14 server sshd[2341]: Accepted publickey for student\n' +
          'Jan 15 09:12:33 server kernel: [12345.678] CPU temperature normal\n' +
          'Jan 15 09:30:01 server cron[2345]: starting backup job\n' +
          'Jan 15 09:45:18 server myapp[4521]: ERROR Database connection refused\n' +
          'Jan 15 09:45:19 server myapp[4521]: ERROR Retry attempt 1 of 3\n' +
          'Jan 15 09:45:25 server myapp[4521]: INFO  Reconnected to database\n' +
          'Jan 15 10:00:00 server cron[2345]: backup job complete\n' +
          'Jan 15 10:15:42 server myapp[4521]: WARN  High memory usage 85%\n' +
          'Jan 15 10:20:01 server myapp[4521]: ERROR Timeout reading from cache\n',
          'rw-r--r--', 'root'),
        'auth.log': mkFile('auth.log',
          'Jan 15 09:05:14 server sshd[2341]: Accepted publickey for student from 192.168.1.42\n' +
          'Jan 15 09:30:11 server sudo: student : TTY=pts/0 ; PWD=/home/student ; USER=root ; COMMAND=/bin/cat /etc/shadow\n' +
          'Jan 15 10:01:55 server sshd[3399]: Failed password for invalid user admin from 203.0.113.5\n' +
          'Jan 15 10:02:01 server sshd[3399]: Failed password for invalid user admin from 203.0.113.5\n' +
          'Jan 15 10:02:09 server sshd[3399]: Failed password for invalid user admin from 203.0.113.5\n',
          'rw-r-----', 'root'),
      }, 'rwxr-xr-x', 'root'),
    }),
    tmp: mkDir('tmp', { 'scratch.txt': mkFile('scratch.txt', 'temporary scratch space\n') }, 'rwxrwxrwx', 'root'),
    usr: mkDir('usr', { bin: mkDir('bin', {}), local: mkDir('local', { bin: mkDir('bin', {}) }) }),
    root: mkDir('root', {}, 'rwx------', 'root'),
  })

  return {
    root,
    cwd: '/home/student',
    user: 'student',
    host: 'practice',
    env: { HOME: '/home/student', USER: 'student', PATH: '/usr/local/bin:/usr/bin:/bin', SHELL: '/bin/bash', PWD: '/home/student' },
    aliases: { ll: 'ls -la', la: 'ls -A', l: 'ls -CF' },
    history: [],
  }
}

// ---------------------------------------------------------------------------
// RENDER HELPERS
// ---------------------------------------------------------------------------
// What the green text before each command should say, e.g. "student@practice:~$ "
export function prompt(fs: FsState): string {
  let display = fs.cwd
  if (fs.cwd === `/home/${fs.user}`) display = '~'
  else if (fs.cwd.startsWith(`/home/${fs.user}/`)) display = '~' + fs.cwd.slice(`/home/${fs.user}`.length)
  return `${fs.user}@${fs.host}:${display}$ `
}

// Format a single node like `ls -l` does in a real shell.
function formatLsLong(name: string, node: Node): string {
  const typeChar = node.type === 'dir' ? 'd' : '-'
  const size = node.type === 'file' ? node.size : 4096
  const owner = node.owner.padEnd(8)
  const group = (node.group ?? node.owner).padEnd(8)
  const mtime = (node.type === 'file' ? node.mtime : undefined) ?? 'Jan 15 09:00'
  return `${typeChar}${node.perms} 1 ${owner} ${group} ${String(size).padStart(6)} ${mtime} ${name}${node.type === 'dir' ? '/' : ''}`
}

// ---------------------------------------------------------------------------
// TOKENIZER  — splits a command line into words, respecting quotes.
// ---------------------------------------------------------------------------
//   `tokenize('echo "hello world" foo')`  →  ['echo', 'hello world', 'foo']
//
// We walk the string ONE character at a time and build up the current word in
// `cur`.  The variable `q` is null when we're outside any quotes; once we hit
// a `"` or `'` we set `q` to that character and keep collecting until we see
// the matching close-quote.  Spaces *inside* quotes are kept; spaces *outside*
// quotes end the current word.
// ---------------------------------------------------------------------------
function tokenize(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let q: '"' | "'" | null = null   // null = not in a quote
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) {
      // Inside a quoted section: only the matching close-quote ends it.
      if (c === q) { q = null; continue }
      cur += c
      continue
    }
    // Outside quotes: an opening quote starts a quoted run.
    if (c === '"' || c === "'") { q = c as '"' | "'"; continue }
    // Whitespace separates words.
    if (c === ' ' || c === '\t') {
      if (cur) { out.push(cur); cur = '' }
      continue
    }
    cur += c
  }
  if (cur) out.push(cur)   // don't forget the last word
  return out
}

// ---------------------------------------------------------------------------
// COMMAND IMPLEMENTATIONS
// Each command receives the live `fs`, the args list, and stdin (input piped
// from a previous command).  It returns stdout + stderr + an exit code.
// ---------------------------------------------------------------------------
//  Mental model — every command is a tiny function with this shape:
//      (fs, args, stdin) => { stdout, stderr, code }
//  - fs     :  read AND write the virtual machine (e.g. `cd` updates fs.cwd)
//  - args   :  the words after the command name, already tokenized
//  - stdin  :  the text piped in from the previous command in `a | b`
//  - code   :  0 means success, anything else means failure
//                (127 = "command not found", same as bash)
//  The big `CMDS` object below maps command-name → function.  `execute()`
//  looks up the user's first word here.
// ---------------------------------------------------------------------------
type CmdResult = { stdout: string; stderr: string; code: number }
type CmdFn = (fs: FsState, args: string[], stdin: string) => CmdResult

// numToPerms: convert a numeric mode like "755" into the 9-char "rwxr-xr-x"
// string we store on every node.  Each digit (0-7) is one rwx triplet:
//   0 ---   1 --x   2 -w-   3 -wx   4 r--   5 r-x   6 rw-   7 rwx
// We accept 3-digit modes ("755") and the 4-digit form ("0755") by dropping
// the leading sticky/setuid digit (we don't simulate it).
function numToPerms(n: string): string {
  const digits = n.length === 4 ? n.slice(1) : n
  const map: Record<string, string> = { '0':'---','1':'--x','2':'-w-','3':'-wx','4':'r--','5':'r-x','6':'rw-','7':'rwx' }
  return digits.split('').map(d => map[d] ?? '---').join('')
}

// simpleHash:  produce a deterministic hex string from any input.  Used by
// `md5sum` / `sha256sum` so the same file always hashes to the same value,
// even though we are NOT doing real cryptography here — that would be huge
// and pointless inside a learning sandbox.
function simpleHash(s: string, len = 32): string {
  let h = 0
  for (let i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0 }
  return h.toString(16).padStart(len, '0').slice(0, len)
}

const CMDS: Record<string, CmdFn> = {

  // ─── identity / environment ──────────────────────────────────────────────
  pwd:      (fs) => ({ stdout: fs.cwd + '\n', stderr: '', code: 0 }),
  whoami:   (fs) => ({ stdout: fs.user + '\n', stderr: '', code: 0 }),
  hostname: (fs) => ({ stdout: fs.host + '\n', stderr: '', code: 0 }),
  id:       (fs) => ({ stdout: `uid=1000(${fs.user}) gid=1000(${fs.user}) groups=1000(${fs.user})\n`, stderr: '', code: 0 }),
  groups:   (fs) => ({ stdout: `${fs.user}\n`, stderr: '', code: 0 }),
  tty:      ()   => ({ stdout: '/dev/pts/0\n', stderr: '', code: 0 }),
  users:    (fs) => ({ stdout: `${fs.user}\n`, stderr: '', code: 0 }),
  uname: (_fs, args) => {
    const a = args.includes('-a')
    return { stdout: a ? 'Linux practice 5.15.0-generic #1 SMP x86_64 GNU/Linux\n' : 'Linux\n', stderr: '', code: 0 }
  },
  echo: (fs, args) => {
    const noNl = args[0] === '-n'
    const list = noNl ? args.slice(1) : args
    const expanded = list.map(a => a.replace(/\$(\w+)/g, (_, k) => fs.env[k] ?? ''))
    return { stdout: expanded.join(' ') + (noNl ? '' : '\n'), stderr: '', code: 0 }
  },
  printf: (_fs, args) => {
    if (args.length === 0) return { stdout: '', stderr: '', code: 0 }
    let fmt = args[0].replace(/\\n/g, '\n').replace(/\\t/g, '\t')
    const rest = args.slice(1)
    let i = 0
    fmt = fmt.replace(/%[sd]/g, () => rest[i++] ?? '')
    return { stdout: fmt, stderr: '', code: 0 }
  },
  env:      (fs) => ({ stdout: Object.entries(fs.env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', stderr: '', code: 0 }),
  printenv: (fs, args) => {
    if (args.length === 0) return { stdout: Object.entries(fs.env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', stderr: '', code: 0 }
    return { stdout: args.map(k => fs.env[k] ?? '').join('\n') + '\n', stderr: '', code: 0 }
  },
  export: (fs, args) => {
    for (const a of args) {
      const eq = a.indexOf('=')
      if (eq >= 0) fs.env[a.slice(0, eq)] = a.slice(eq + 1)
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  unset:    (fs, args) => { for (const k of args) delete fs.env[k]; return { stdout: '', stderr: '', code: 0 } },
  set:      (fs) => ({ stdout: Object.entries(fs.env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n', stderr: '', code: 0 }),
  alias: (fs, args) => {
    if (args.length === 0) {
      return { stdout: Object.entries(fs.aliases).map(([k, v]) => `alias ${k}='${v}'`).join('\n') + '\n', stderr: '', code: 0 }
    }
    for (const a of args) {
      const m = a.match(/^([^=]+)=(.*)$/)
      if (m) fs.aliases[m[1]] = m[2].replace(/^['"]|['"]$/g, '')
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  unalias:  (fs, args) => { for (const k of args) delete fs.aliases[k]; return { stdout: '', stderr: '', code: 0 } },
  source:   () => ({ stdout: '', stderr: '', code: 0 }),

  // ─── ui / shell ──────────────────────────────────────────────────────────
  clear:   () => ({ stdout: '\x1bCLEAR\x1b', stderr: '', code: 0 }),
  reset:   () => ({ stdout: '\x1bRESET\x1b', stderr: '', code: 0 }),
  history: (fs) => ({ stdout: fs.history.map((c, i) => `  ${i + 1}  ${c}`).join('\n') + '\n', stderr: '', code: 0 }),
  exit:    () => ({ stdout: 'logout\n', stderr: '', code: 0 }),
  logout:  () => ({ stdout: 'logout\n', stderr: '', code: 0 }),

  // ─── navigation / listing ────────────────────────────────────────────────
  ls: (fs, args) => {
    const flags = args.filter(a => a.startsWith('-')).join('')
    const long  = /l/.test(flags)
    const all   = /[aA]/.test(flags)
    const human = /h/.test(flags)
    const recursive = /R/.test(flags)
    const target = args.find(a => !a.startsWith('-')) ?? fs.cwd
    const path = normalizePath(fs.cwd, target)
    const node = getNode(fs.root, path)
    if (!node) return { stdout: '', stderr: `ls: cannot access '${target}': No such file or directory\n`, code: 2 }
    if (node.type === 'file') {
      return { stdout: (long ? formatLsLong(basename(path), node) : basename(path)) + '\n', stderr: '', code: 0 }
    }
    const list = (d: DirNode, p: string): string => {
      const names = Object.keys(d.children).sort()
      const visible = all ? names : names.filter(n => !n.startsWith('.'))
      let out = recursive ? `${p}:\n` : ''
      if (long) {
        out += visible.map(n => {
          const ch = d.children[n]
          let line = formatLsLong(n, ch)
          if (human && ch.type === 'file') {
            const s = ch.size
            const h = s > 1024 * 1024 ? (s / 1024 / 1024).toFixed(1) + 'M' : s > 1024 ? (s / 1024).toFixed(1) + 'K' : s + ''
            line = line.replace(/\s+\d+\s+/, m => m.replace(/\d+/, h))
          }
          return line
        }).join('\n') + (visible.length ? '\n' : '')
      } else {
        out += visible.join('  ') + (visible.length ? '\n' : '')
      }
      if (recursive) {
        for (const n of visible) {
          const ch = d.children[n]
          if (ch.type === 'dir') out += '\n' + list(ch, p === '/' ? '/' + n : p + '/' + n)
        }
      }
      return out
    }
    return { stdout: list(node, path), stderr: '', code: 0 }
  },

  cd: (fs, args) => {
    const target = args[0] ?? `/home/${fs.user}`
    if (target === '-') return { stdout: '', stderr: 'cd: OLDPWD not supported in sim\n', code: 1 }
    const path = normalizePath(fs.cwd, target)
    const node = getNode(fs.root, path)
    if (!node) return { stdout: '', stderr: `cd: no such file or directory: ${target}\n`, code: 1 }
    if (node.type !== 'dir') return { stdout: '', stderr: `cd: not a directory: ${target}\n`, code: 1 }
    fs.cwd = path
    fs.env.PWD = path
    return { stdout: '', stderr: '', code: 0 }
  },

  tree: (fs, args) => {
    const target = args.find(a => !a.startsWith('-')) ?? fs.cwd
    const start = normalizePath(fs.cwd, target)
    const n = getNode(fs.root, start)
    if (!n) return { stdout: '', stderr: `tree: ${target}: No such file or directory\n`, code: 1 }
    let out = start + '\n'
    const walk = (node: Node, prefix: string) => {
      if (node.type !== 'dir') return
      const entries = Object.entries(node.children)
      entries.forEach(([name, child], i) => {
        const last = i === entries.length - 1
        out += prefix + (last ? '└── ' : '├── ') + name + '\n'
        if (child.type === 'dir') walk(child, prefix + (last ? '    ' : '│   '))
      })
    }
    walk(n, '')
    return { stdout: out, stderr: '', code: 0 }
  },

  // ─── reading text ────────────────────────────────────────────────────────
  cat: (fs, args, stdin) => {
    if (args.length === 0) return { stdout: stdin, stderr: '', code: 0 }
    let out = ''
    const showNum = args.includes('-n')
    const files = args.filter(a => !a.startsWith('-'))
    for (const a of files) {
      const p = normalizePath(fs.cwd, a)
      const n = getNode(fs.root, p)
      if (!n) return { stdout: out, stderr: `cat: ${a}: No such file or directory\n`, code: 1 }
      if (n.type !== 'file') return { stdout: out, stderr: `cat: ${a}: Is a directory\n`, code: 1 }
      if (showNum) {
        out += n.content.split('\n').map((l, i, arr) => i === arr.length - 1 && l === '' ? '' : `${String(i + 1).padStart(6)}  ${l}`).join('\n')
      } else {
        out += n.content
      }
    }
    return { stdout: out, stderr: '', code: 0 }
  },
  tac: (fs, args, stdin) => {
    const r = CMDS.cat(fs, args, stdin)
    const lines = r.stdout.split('\n')
    if (lines[lines.length - 1] === '') lines.pop()
    return { stdout: lines.reverse().join('\n') + '\n', stderr: r.stderr, code: r.code }
  },
  nl: (fs, args, stdin) => {
    const r = CMDS.cat(fs, args, stdin)
    let i = 1
    const out = r.stdout.split('\n').map(l => l === '' ? '' : `${String(i++).padStart(6)}  ${l}`).join('\n')
    return { stdout: out, stderr: r.stderr, code: r.code }
  },
  head: (fs, args, stdin) => {
    let n = 10
    const files: string[] = []
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n') { n = parseInt(args[++i] ?? '10') || 10 }
      else if (args[i].startsWith('-')) { n = parseInt(args[i].slice(1)) || 10 }
      else files.push(args[i])
    }
    const sources = files.length ? files.map(f => {
      const p = normalizePath(fs.cwd, f); const nd = getNode(fs.root, p)
      return nd && nd.type === 'file' ? nd.content : null
    }) : [stdin]
    let out = ''
    for (const s of sources) {
      if (s === null) return { stdout: out, stderr: 'head: file not found\n', code: 1 }
      out += s.split('\n').slice(0, n).join('\n') + (s.endsWith('\n') ? '\n' : '')
    }
    return { stdout: out, stderr: '', code: 0 }
  },
  tail: (fs, args, stdin) => {
    let n = 10
    const files: string[] = []
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-n') { n = parseInt(args[++i] ?? '10') || 10 }
      else if (args[i] === '-f') { /* tail -f returns canned tail */ }
      else if (args[i].startsWith('-')) { n = parseInt(args[i].slice(1)) || 10 }
      else files.push(args[i])
    }
    const sources = files.length ? files.map(f => {
      const p = normalizePath(fs.cwd, f); const nd = getNode(fs.root, p)
      return nd && nd.type === 'file' ? nd.content : null
    }) : [stdin]
    let out = ''
    for (const s of sources) {
      if (s === null) return { stdout: out, stderr: 'tail: file not found\n', code: 1 }
      const lines = s.split('\n')
      if (lines[lines.length - 1] === '') lines.pop()
      out += lines.slice(-n).join('\n') + '\n'
    }
    return { stdout: out, stderr: '', code: 0 }
  },
  more: (fs, args, stdin) => CMDS.cat(fs, args, stdin),
  less: (fs, args, stdin) => CMDS.cat(fs, args, stdin),

  // ─── counting / measuring ────────────────────────────────────────────────
  wc: (fs, args, stdin) => {
    let mode: 'l' | 'w' | 'c' | 'all' = 'all'
    const files: string[] = []
    for (const a of args) {
      if (a === '-l') mode = 'l'
      else if (a === '-w') mode = 'w'
      else if (a === '-c' || a === '-m') mode = 'c'
      else if (!a.startsWith('-')) files.push(a)
    }
    const inputs = files.length ? files.map(f => {
      const p = normalizePath(fs.cwd, f); const n = getNode(fs.root, p)
      return n && n.type === 'file' ? { name: f, c: n.content } : null
    }) : [{ name: '', c: stdin }]
    let out = ''
    for (const i of inputs) {
      if (!i) return { stdout: out, stderr: 'wc: file not found\n', code: 1 }
      const lines = i.c.split('\n').length - (i.c.endsWith('\n') ? 1 : 0)
      const words = i.c.split(/\s+/).filter(Boolean).length
      const chars = i.c.length
      if (mode === 'l')      out += `${lines}${i.name ? ' ' + i.name : ''}\n`
      else if (mode === 'w') out += `${words}${i.name ? ' ' + i.name : ''}\n`
      else if (mode === 'c') out += `${chars}${i.name ? ' ' + i.name : ''}\n`
      else                   out += `${lines} ${words} ${chars}${i.name ? ' ' + i.name : ''}\n`
    }
    return { stdout: out, stderr: '', code: 0 }
  },

  // ─── pattern matching ────────────────────────────────────────────────────
  grep: (fs, args, stdin) => {
    let pattern = ''
    let insensitive = false, invert = false, lineNum = false, count = false, recursive = false, onlyMatch = false
    const files: string[] = []
    for (let i = 0; i < args.length; i++) {
      const a = args[i]
      if (a === '-i') insensitive = true
      else if (a === '-v') invert = true
      else if (a === '-n') lineNum = true
      else if (a === '-c') count = true
      else if (a === '-r' || a === '-R') recursive = true
      else if (a === '-o') onlyMatch = true
      else if (a === '-E' || a === '-F') { /* accept */ }
      else if (a.startsWith('-')) { /* ignore */ }
      else if (!pattern) pattern = a
      else files.push(a)
    }
    if (!pattern) return { stdout: '', stderr: 'Usage: grep [options] pattern [file...]\n', code: 2 }
    let re: RegExp
    try { re = new RegExp(pattern, insensitive ? 'i' : '') }
    catch { return { stdout: '', stderr: `grep: invalid pattern: ${pattern}\n`, code: 2 } }

    const matchFile = (name: string, content: string): string => {
      const lines = content.split('\n')
      const matched: string[] = []
      lines.forEach((ln, i) => {
        const hit = re.test(ln)
        if (hit !== invert) {
          if (count) return
          const prefix = (files.length > 1 || recursive ? name + ':' : '') + (lineNum ? `${i + 1}:` : '')
          if (onlyMatch) { const m = ln.match(re); if (m) matched.push(prefix + m[0]) }
          else matched.push(prefix + ln)
        }
      })
      if (count) {
        const c = lines.filter(l => re.test(l) !== invert).length
        return `${files.length > 1 || recursive ? name + ':' : ''}${c}\n`
      }
      return matched.length ? matched.join('\n') + '\n' : ''
    }

    let out = ''
    if (files.length === 0) { out += matchFile('', stdin); return { stdout: out, stderr: '', code: out ? 0 : 1 } }
    for (const f of files) {
      const p = normalizePath(fs.cwd, f)
      const n = getNode(fs.root, p)
      if (!n) { out += `grep: ${f}: No such file or directory\n`; continue }
      if (n.type === 'file') out += matchFile(f, n.content)
      else if (recursive) {
        const walk = (d: DirNode, prefix: string) => {
          for (const [name, child] of Object.entries(d.children)) {
            if (child.type === 'file') out += matchFile(`${prefix}/${name}`, child.content)
            else walk(child, `${prefix}/${name}`)
          }
        }
        walk(n, f.replace(/\/$/, ''))
      } else out += `grep: ${f}: Is a directory\n`
    }
    return { stdout: out, stderr: '', code: out ? 0 : 1 }
  },

  // ─── transforms ──────────────────────────────────────────────────────────
  sed: (_fs, args, stdin) => {
    let script = ''
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-e') script = args[++i]
      else if (args[i].startsWith('-')) { /* ignore */ }
      else if (!script) script = args[i]
    }
    const m = script.match(/^s\/(.*?)\/(.*?)\/([gi]*)$/)
    if (!m) return { stdout: stdin, stderr: 'sed: only s/PAT/REP/[gi] supported in sim\n', code: 0 }
    const flags = (m[3].includes('g') ? 'g' : '') + (m[3].includes('i') ? 'i' : '')
    const re = new RegExp(m[1], flags)
    return { stdout: (stdin || '').replace(re, m[2]), stderr: '', code: 0 }
  },
  awk: (_fs, args, stdin) => {
    const prog = args.find(a => a.startsWith('{')) ?? ''
    const colMatch = prog.match(/print\s+\$(\d+)/)
    if (!colMatch) return { stdout: stdin, stderr: 'awk: only {print $N} supported in sim\n', code: 0 }
    const col = parseInt(colMatch[1])
    const lines = (stdin || '').split('\n')
    const out = lines.map(l => l.split(/\s+/).filter(Boolean)[col - 1] ?? '').filter(x => x !== '').join('\n')
    return { stdout: out + (out ? '\n' : ''), stderr: '', code: 0 }
  },
  cut: (_fs, args, stdin) => {
    let delim = '\t', field = 1, chars: [number, number] | null = null
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-d') delim = args[++i] ?? '\t'
      else if (args[i].startsWith('-d')) delim = args[i].slice(2)
      else if (args[i] === '-f') field = parseInt(args[++i] ?? '1')
      else if (args[i].startsWith('-f')) field = parseInt(args[i].slice(2))
      else if (args[i].startsWith('-c')) { const r = args[i].slice(2).split('-'); chars = [parseInt(r[0]), parseInt(r[1] ?? r[0])] }
    }
    const out = (stdin || '').split('\n').map(l => {
      if (chars) return l.slice(chars[0] - 1, chars[1])
      return l.split(delim)[field - 1] ?? ''
    }).join('\n')
    return { stdout: out, stderr: '', code: 0 }
  },
  tr: (_fs, args, stdin) => {
    if (args.length < 2) return { stdout: stdin, stderr: 'tr: missing operand\n', code: 1 }
    const from = args[args.length - 2], to = args[args.length - 1]
    const del = args.includes('-d')
    let out = stdin || ''
    if (del) out = out.split('').filter(c => !from.includes(c)).join('')
    else out = out.split('').map(c => { const i = from.indexOf(c); return i >= 0 ? to[i] ?? to[to.length - 1] : c }).join('')
    return { stdout: out, stderr: '', code: 0 }
  },
  sort: (_fs, args, stdin) => {
    const reverse = args.includes('-r')
    const numeric = args.includes('-n')
    const unique = args.includes('-u')
    let lines = (stdin || '').split('\n')
    const hadTrail = lines[lines.length - 1] === ''
    if (hadTrail) lines.pop()
    lines.sort((a, b) => numeric ? (parseFloat(a) - parseFloat(b)) : a.localeCompare(b))
    if (reverse) lines.reverse()
    if (unique) lines = Array.from(new Set(lines))
    return { stdout: lines.join('\n') + (lines.length ? '\n' : ''), stderr: '', code: 0 }
  },
  uniq: (_fs, args, stdin) => {
    const count = args.includes('-c')
    const lines = (stdin || '').split('\n')
    const hadTrail = lines[lines.length - 1] === ''
    if (hadTrail) lines.pop()
    const out: string[] = []
    let prev: string | null = null
    let n = 0
    for (const l of lines) {
      if (l === prev) n++
      else {
        if (prev !== null) out.push(count ? `${String(n).padStart(7)} ${prev}` : prev)
        prev = l; n = 1
      }
    }
    if (prev !== null) out.push(count ? `${String(n).padStart(7)} ${prev}` : prev)
    return { stdout: out.join('\n') + (out.length ? '\n' : ''), stderr: '', code: 0 }
  },
  tee: (fs, args, stdin) => {
    const append = args.includes('-a')
    const files = args.filter(a => !a.startsWith('-'))
    for (const f of files) {
      const p = normalizePath(fs.cwd, f)
      const parent = getParent(fs.root, p)
      if (!parent) continue
      const existing = parent.children[basename(p)]
      const prev = append && existing && existing.type === 'file' ? existing.content : ''
      parent.children[basename(p)] = { type: 'file', name: basename(p), content: prev + stdin, perms: 'rw-r--r--', owner: fs.user, group: fs.user, size: (prev + stdin).length, mtime: 'Jan 15 09:00' }
    }
    return { stdout: stdin, stderr: '', code: 0 }
  },
  xargs: (fs, args, stdin) => {
    if (args.length === 0) return { stdout: stdin, stderr: '', code: 0 }
    const cmd = args[0]; const rest = args.slice(1)
    const tokens = (stdin || '').split(/\s+/).filter(Boolean)
    const fn = CMDS[cmd]
    if (!fn) return { stdout: '', stderr: `xargs: ${cmd}: command not found\n`, code: 127 }
    let out = ''
    for (const t of tokens) {
      const r = fn(fs, [...rest, t], '')
      out += r.stdout
    }
    return { stdout: out, stderr: '', code: 0 }
  },

  // ─── filesystem mutation ─────────────────────────────────────────────────
  mkdir: (fs, args) => {
    const recursive = args.includes('-p')
    for (const a of args) {
      if (a.startsWith('-')) continue
      const p = normalizePath(fs.cwd, a)
      const parts = p.split('/').filter(Boolean)
      let cur: DirNode = fs.root
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i]
        if (cur.children[part]) {
          if (cur.children[part].type !== 'dir') return { stdout: '', stderr: `mkdir: cannot create directory '${a}': File exists\n`, code: 1 }
          cur = cur.children[part] as DirNode
        } else {
          if (i < parts.length - 1 && !recursive) {
            return { stdout: '', stderr: `mkdir: cannot create directory '${a}': No such file or directory\n`, code: 1 }
          }
          const newDir: DirNode = { type: 'dir', name: part, children: {}, perms: 'rwxr-xr-x', owner: fs.user, group: fs.user }
          cur.children[part] = newDir
          cur = newDir
        }
      }
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  rmdir: (fs, args) => {
    for (const a of args) {
      if (a.startsWith('-')) continue
      const p = normalizePath(fs.cwd, a)
      const n = getNode(fs.root, p)
      if (!n) return { stdout: '', stderr: `rmdir: failed to remove '${a}': No such file or directory\n`, code: 1 }
      if (n.type !== 'dir') return { stdout: '', stderr: `rmdir: failed to remove '${a}': Not a directory\n`, code: 1 }
      if (Object.keys(n.children).length) return { stdout: '', stderr: `rmdir: failed to remove '${a}': Directory not empty\n`, code: 1 }
      const parent = getParent(fs.root, p); if (parent) delete parent.children[basename(p)]
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  touch: (fs, args) => {
    for (const a of args) {
      if (a.startsWith('-')) continue
      const p = normalizePath(fs.cwd, a)
      const existing = getNode(fs.root, p)
      if (existing) continue
      const parent = getParent(fs.root, p)
      if (!parent) return { stdout: '', stderr: `touch: cannot touch '${a}': No such file or directory\n`, code: 1 }
      parent.children[basename(p)] = { type: 'file', name: basename(p), content: '', perms: 'rw-r--r--', owner: fs.user, group: fs.user, size: 0, mtime: 'Jan 15 09:00' }
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  rm: (fs, args) => {
    const recursive = args.includes('-r') || args.includes('-rf') || args.includes('-fr') || args.includes('-R')
    const force = args.includes('-f') || args.includes('-rf') || args.includes('-fr')
    for (const a of args) {
      if (a.startsWith('-')) continue
      const p = normalizePath(fs.cwd, a)
      const node = getNode(fs.root, p)
      if (!node) { if (!force) return { stdout: '', stderr: `rm: cannot remove '${a}': No such file or directory\n`, code: 1 }; continue }
      if (node.type === 'dir' && !recursive) return { stdout: '', stderr: `rm: cannot remove '${a}': Is a directory\n`, code: 1 }
      const parent = getParent(fs.root, p); if (!parent) return { stdout: '', stderr: `rm: cannot remove root\n`, code: 1 }
      delete parent.children[basename(p)]
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  cp: (fs, args) => {
    const recursive = args.includes('-r') || args.includes('-R') || args.includes('-a')
    const items = args.filter(a => !a.startsWith('-'))
    if (items.length < 2) return { stdout: '', stderr: 'cp: missing operand\n', code: 1 }
    const dest = items.pop()!
    const destPath = normalizePath(fs.cwd, dest)
    const destNode = getNode(fs.root, destPath)
    const destIsDir = destNode?.type === 'dir'
    for (const src of items) {
      const sp = normalizePath(fs.cwd, src)
      const sn = getNode(fs.root, sp)
      if (!sn) return { stdout: '', stderr: `cp: cannot stat '${src}': No such file or directory\n`, code: 1 }
      if (sn.type === 'dir' && !recursive) return { stdout: '', stderr: `cp: -r not specified; omitting directory '${src}'\n`, code: 1 }
      const targetPath = destIsDir ? `${destPath}/${basename(sp)}` : destPath
      const targetParent = getParent(fs.root, targetPath)
      if (!targetParent) return { stdout: '', stderr: `cp: target '${dest}': No such file or directory\n`, code: 1 }
      targetParent.children[basename(targetPath)] = JSON.parse(JSON.stringify(sn))
      ;(targetParent.children[basename(targetPath)] as Node).name = basename(targetPath)
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  mv: (fs, args) => {
    const items = args.filter(a => !a.startsWith('-'))
    if (items.length < 2) return { stdout: '', stderr: 'mv: missing operand\n', code: 1 }
    const dest = items.pop()!
    const destPath = normalizePath(fs.cwd, dest)
    const destNode = getNode(fs.root, destPath)
    const destIsDir = destNode?.type === 'dir'
    for (const src of items) {
      const sp = normalizePath(fs.cwd, src)
      const sn = getNode(fs.root, sp)
      if (!sn) return { stdout: '', stderr: `mv: cannot stat '${src}': No such file or directory\n`, code: 1 }
      const targetPath = destIsDir ? `${destPath}/${basename(sp)}` : destPath
      const targetParent = getParent(fs.root, targetPath)
      const srcParent = getParent(fs.root, sp)
      if (!targetParent || !srcParent) return { stdout: '', stderr: `mv: invalid path\n`, code: 1 }
      targetParent.children[basename(targetPath)] = sn
      sn.name = basename(targetPath)
      delete srcParent.children[basename(sp)]
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  ln: (fs, args) => {
    const items = args.filter(a => !a.startsWith('-'))
    if (items.length < 2) return { stdout: '', stderr: 'ln: missing operand\n', code: 1 }
    return CMDS.cp(fs, items, '')
  },

  // ─── permissions / ownership ─────────────────────────────────────────────
  chmod: (fs, args) => {
    const mode = args.find(a => /^[0-7]{3,4}$/.test(a) || /^[ugoa]?[+\-=][rwxXst]+$/.test(a))
    const targets = args.filter(a => !a.startsWith('-') && a !== mode)
    if (!mode || targets.length === 0) return { stdout: '', stderr: 'chmod: missing operand\n', code: 1 }
    for (const t of targets) {
      const p = normalizePath(fs.cwd, t)
      const n = getNode(fs.root, p)
      if (!n) return { stdout: '', stderr: `chmod: cannot access '${t}': No such file or directory\n`, code: 1 }
      if (/^[0-7]{3,4}$/.test(mode)) {
        n.perms = numToPerms(mode)
      } else {
        const m = mode.match(/^([ugoa]?)([+\-=])([rwx]+)$/)
        if (m) {
          const who = m[1] || 'a'; const op = m[2]; const bits = m[3]
          const ranges: number[] = who === 'u' ? [0] : who === 'g' ? [3] : who === 'o' ? [6] : [0, 3, 6]
          const idxFor = (c: string) => c === 'r' ? 0 : c === 'w' ? 1 : 2
          const arr = n.perms.split('')
          for (const s of ranges) for (const b of bits.split('')) arr[s + idxFor(b)] = op === '-' ? '-' : b
          n.perms = arr.join('')
        }
      }
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  chown: (fs, args) => {
    if (args.length < 2) return { stdout: '', stderr: 'chown: missing operand\n', code: 1 }
    const owner = args.find(a => !a.startsWith('-')) ?? ''
    const targets = args.filter(a => !a.startsWith('-') && a !== owner)
    for (const t of targets) {
      const p = normalizePath(fs.cwd, t)
      const n = getNode(fs.root, p)
      if (!n) return { stdout: '', stderr: `chown: cannot access '${t}': No such file or directory\n`, code: 1 }
      const [u, g] = owner.split(':')
      n.owner = u
      if (g) n.group = g
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  chgrp: (fs, args) => {
    if (args.length < 2) return { stdout: '', stderr: 'chgrp: missing operand\n', code: 1 }
    const group = args[0]
    for (const t of args.slice(1)) {
      const p = normalizePath(fs.cwd, t); const n = getNode(fs.root, p)
      if (!n) return { stdout: '', stderr: `chgrp: cannot access '${t}': No such file or directory\n`, code: 1 }
      n.group = group
    }
    return { stdout: '', stderr: '', code: 0 }
  },
  umask: (_fs, args) => args.length === 0 ? { stdout: '0022\n', stderr: '', code: 0 } : { stdout: '', stderr: '', code: 0 },

  // ─── inspection ──────────────────────────────────────────────────────────
  stat: (fs, args) => {
    if (args.length === 0) return { stdout: '', stderr: 'stat: missing operand\n', code: 1 }
    const p = normalizePath(fs.cwd, args[0])
    const n = getNode(fs.root, p)
    if (!n) return { stdout: '', stderr: `stat: cannot stat '${args[0]}': No such file or directory\n`, code: 1 }
    const size = n.type === 'file' ? n.size : 4096
    return { stdout: `  File: ${args[0]}\n  Size: ${size}\t  Type: ${n.type}\nAccess: (${n.perms})\nUid: ${n.owner}  Gid: ${n.group ?? n.owner}\n`, stderr: '', code: 0 }
  },
  file: (fs, args) => {
    if (args.length === 0) return { stdout: '', stderr: 'file: missing operand\n', code: 1 }
    const p = normalizePath(fs.cwd, args[0]); const n = getNode(fs.root, p)
    if (!n) return { stdout: '', stderr: `file: ${args[0]}: No such file or directory\n`, code: 1 }
    if (n.type === 'dir') return { stdout: `${args[0]}: directory\n`, stderr: '', code: 0 }
    const sample = n.content.slice(0, 200)
    let kind = 'ASCII text'
    if (/[\x00-\x08]/.test(sample)) kind = 'data'
    else if (n.name.endsWith('.json')) kind = 'JSON text'
    else if (n.name.endsWith('.js') || n.name.endsWith('.ts')) kind = 'JavaScript source'
    else if (n.name.endsWith('.py')) kind = 'Python script'
    else if (n.name.endsWith('.md')) kind = 'Markdown document'
    return { stdout: `${args[0]}: ${kind}\n`, stderr: '', code: 0 }
  },
  basename: (_fs, args) => ({ stdout: basename(args[0] ?? '') + '\n', stderr: '', code: 0 }),
  dirname:  (_fs, args) => ({ stdout: dirname(args[0] ?? '') + '\n', stderr: '', code: 0 }),
  realpath: (fs, args) => ({ stdout: normalizePath(fs.cwd, args[0] ?? '.') + '\n', stderr: '', code: 0 }),
  readlink: (fs, args, s) => CMDS.realpath(fs, args, s),
  mktemp:   () => ({ stdout: '/tmp/tmp.' + Math.random().toString(36).slice(2, 8) + '\n', stderr: '', code: 0 }),

  // ─── comparison ──────────────────────────────────────────────────────────
  diff: (fs, args) => {
    if (args.length < 2) return { stdout: '', stderr: 'diff: missing operand\n', code: 2 }
    const a = getNode(fs.root, normalizePath(fs.cwd, args[0]))
    const b = getNode(fs.root, normalizePath(fs.cwd, args[1]))
    if (!a || !b || a.type !== 'file' || b.type !== 'file')
      return { stdout: '', stderr: 'diff: file not found\n', code: 2 }
    if (a.content === b.content) return { stdout: '', stderr: '', code: 0 }
    return { stdout: `--- ${args[0]}\n+++ ${args[1]}\n(files differ)\n`, stderr: '', code: 1 }
  },
  cmp: (fs, args, s) => CMDS.diff(fs, args, s),

  // ─── checksums / encoding ────────────────────────────────────────────────
  md5sum:    (_fs, _a, stdin) => ({ stdout: simpleHash(stdin) + '  -\n', stderr: '', code: 0 }),
  sha256sum: (_fs, _a, stdin) => ({ stdout: simpleHash(stdin, 64) + '  -\n', stderr: '', code: 0 }),
  base64: (_fs, args, stdin) => {
    const decode = args.includes('-d') || args.includes('--decode')
    try {
      if (decode) return { stdout: atob(stdin.trim()) + '\n', stderr: '', code: 0 }
      return { stdout: btoa(stdin) + '\n', stderr: '', code: 0 }
    } catch { return { stdout: '', stderr: 'base64: invalid input\n', code: 1 } }
  },
  xxd: (_fs, _a, stdin) => ({ stdout: Array.from(stdin).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join(' ') + '\n', stderr: '', code: 0 }),
  od:  (_fs, a, stdin) => CMDS.xxd(_fs, a, stdin),

  // ─── processes ───────────────────────────────────────────────────────────
  ps: () => ({
    stdout:
      'USER       PID %CPU %MEM    COMMAND\n' +
      'root         1  0.0  0.1    /sbin/init\n' +
      'root       234  0.1  0.2    nginx: master process\n' +
      'student   4521 25.3 12.8    java -jar app.jar\n' +
      'student   4892  0.5  1.2    node server.js\n' +
      'student   5012  0.0  0.1    bash\n',
    stderr: '', code: 0,
  }),
  top:    (fs, a, s) => CMDS.ps(fs, a, s),
  htop:   (fs, a, s) => CMDS.ps(fs, a, s),
  jobs:   () => ({ stdout: '', stderr: '', code: 0 }),
  bg:     () => ({ stdout: '', stderr: '', code: 0 }),
  fg:     () => ({ stdout: '', stderr: '', code: 0 }),
  nohup:  () => ({ stdout: 'nohup: appending output to nohup.out\n', stderr: '', code: 0 }),
  kill: (_fs, args) => {
    const pid = args.find(a => /^\d+$/.test(a))
    if (!pid) return { stdout: '', stderr: 'kill: missing PID\n', code: 1 }
    return { stdout: '', stderr: '', code: 0 }
  },
  pgrep: (_fs, args) => ({ stdout: args[0] ? '4521\n' : '', stderr: '', code: 0 }),
  pkill: () => ({ stdout: '', stderr: '', code: 0 }),

  // ─── system info ─────────────────────────────────────────────────────────
  df: () => ({
    stdout:
      'Filesystem      Size  Used  Avail Use% Mounted on\n' +
      '/dev/sda1        50G   23G    25G  48% /\n' +
      'tmpfs           2.0G     0   2.0G   0% /tmp\n',
    stderr: '', code: 0,
  }),
  du: (fs, args) => {
    const target = args.find(a => !a.startsWith('-')) ?? fs.cwd
    const p = normalizePath(fs.cwd, target)
    const n = getNode(fs.root, p)
    if (!n) return { stdout: '', stderr: `du: cannot access '${target}': No such file or directory\n`, code: 1 }
    const calc = (nd: Node): number => nd.type === 'file' ? nd.size : Object.values(nd.children).reduce((s, c) => s + calc(c), 4096)
    const size = calc(n)
    const human = size > 1024 * 1024 ? `${(size / 1024 / 1024).toFixed(1)}M` : size > 1024 ? `${(size / 1024).toFixed(1)}K` : `${size}`
    return { stdout: `${human}\t${target}\n`, stderr: '', code: 0 }
  },
  free:   () => ({ stdout: '              total        used        free\nMem:           15Gi         8Gi         2Gi\nSwap:           2Gi          0           2Gi\n', stderr: '', code: 0 }),
  uptime: () => ({ stdout: ' 09:00:00 up 2 days,  3:14,  1 user,  load average: 0.42, 0.38, 0.35\n', stderr: '', code: 0 }),
  date:   () => ({ stdout: new Date().toString() + '\n', stderr: '', code: 0 }),
  cal:    () => ({ stdout: '   January 2026\nSu Mo Tu We Th Fr Sa\n             1  2  3\n 4  5  6  7  8  9 10\n11 12 13 14 15 16 17\n18 19 20 21 22 23 24\n25 26 27 28 29 30 31\n', stderr: '', code: 0 }),
  lscpu:  () => ({ stdout: 'Architecture: x86_64\nCPU(s): 8\nVendor ID: GenuineIntel\nModel name: Intel(R) Xeon(R) CPU @ 2.30GHz\n', stderr: '', code: 0 }),
  lsmem:  () => ({ stdout: 'RANGE        SIZE STATE\n0x0-0x1ff    16G  online\n', stderr: '', code: 0 }),
  lsblk:  () => ({ stdout: 'NAME   SIZE TYPE MOUNTPOINT\nsda     50G disk\n├─sda1 49G part /\n└─sda2  1G  part [SWAP]\n', stderr: '', code: 0 }),
  blkid:  () => ({ stdout: '/dev/sda1: UUID="abc-123" TYPE="ext4"\n', stderr: '', code: 0 }),
  lspci:  () => ({ stdout: '00:00.0 Host bridge: Intel Corporation\n', stderr: '', code: 0 }),
  lsusb:  () => ({ stdout: 'Bus 001 Device 001: Linux Foundation 2.0 root hub\n', stderr: '', code: 0 }),
  dmesg:  () => ({ stdout: '[    0.000000] Linux version 5.15.0-generic\n[    1.234567] systemd[1]: Started.\n', stderr: '', code: 0 }),
  mount:  () => ({ stdout: '/dev/sda1 on / type ext4 (rw,relatime)\ntmpfs on /tmp type tmpfs (rw)\n', stderr: '', code: 0 }),
  umount: () => ({ stdout: '', stderr: '', code: 0 }),
  fdisk:  () => ({ stdout: 'Disk /dev/sda: 50 GiB, 53687091200 bytes\n', stderr: '', code: 0 }),

  // ─── archives ────────────────────────────────────────────────────────────
  tar: (fs, args) => {
    const joined = args.join('')
    const create  = /c/.test(joined)
    const list    = /t/.test(joined) && !create
    const extract = /x/.test(joined) && !create && !list
    const files = args.filter(a => !a.startsWith('-'))
    const archive = files[0]
    if (!archive) return { stdout: '', stderr: 'tar: missing archive name\n', code: 1 }
    if (create) {
      const p = normalizePath(fs.cwd, archive); const parent = getParent(fs.root, p)
      if (parent) parent.children[basename(p)] = { type: 'file', name: basename(p), content: '<tar archive>\n', perms: 'rw-r--r--', owner: fs.user, group: fs.user, size: 12, mtime: 'Jan 15 09:00' }
      return { stdout: '', stderr: '', code: 0 }
    }
    if (list)    return { stdout: 'demo-app/\ndemo-app/README.md\n', stderr: '', code: 0 }
    if (extract) return { stdout: '', stderr: '', code: 0 }
    return { stdout: '', stderr: 'tar: nothing to do\n', code: 1 }
  },
  gzip:   () => ({ stdout: '', stderr: '', code: 0 }),
  gunzip: () => ({ stdout: '', stderr: '', code: 0 }),
  zip:    () => ({ stdout: '  adding: file.txt\n', stderr: '', code: 0 }),
  unzip:  () => ({ stdout: 'Archive:  file.zip\n  inflating: file.txt\n', stderr: '', code: 0 }),

  // ─── network (mocked) ────────────────────────────────────────────────────
  curl: (_fs, args) => {
    const url = args.find(a => !a.startsWith('-')) ?? ''
    if (!url) return { stdout: '', stderr: 'curl: try \'curl --help\' for more information\n', code: 2 }
    return { stdout: `<!doctype html>\n<html><body>Mock response from ${url}</body></html>\n`, stderr: '', code: 0 }
  },
  wget: (_fs, args) => {
    const url = args.find(a => !a.startsWith('-')) ?? ''
    return { stdout: `--2026-01-15 09:00--  ${url}\nSaving to: 'index.html'\nindex.html  100%\n`, stderr: '', code: 0 }
  },
  ping:       (_fs, args) => ({ stdout: `PING ${args[0] ?? 'host'} 56(84) bytes of data.\n64 bytes from host: icmp_seq=1 time=0.5 ms\n`, stderr: '', code: 0 }),
  traceroute: (_fs, args) => ({ stdout: `traceroute to ${args[0] ?? 'host'}\n 1  router  1.2 ms\n 2  isp  10.4 ms\n`, stderr: '', code: 0 }),
  dig:        (_fs, args) => ({ stdout: `;; ANSWER SECTION:\n${args[0] ?? 'host'}. 300 IN A 93.184.216.34\n`, stderr: '', code: 0 }),
  nslookup:   (_fs, args) => ({ stdout: `Server:  8.8.8.8\nName:    ${args[0] ?? 'host'}\nAddress: 93.184.216.34\n`, stderr: '', code: 0 }),
  host:       (fs, args, s) => CMDS.nslookup(fs, args, s),
  ifconfig:   () => ({ stdout: 'eth0: inet 10.0.0.2  netmask 255.255.255.0\nlo:   inet 127.0.0.1\n', stderr: '', code: 0 }),
  ip:         () => ({ stdout: '1: lo:    <LOOPBACK,UP> inet 127.0.0.1/8\n2: eth0: <UP> inet 10.0.0.2/24\n', stderr: '', code: 0 }),
  ss:         () => ({ stdout: 'State   Local             Peer\nLISTEN  0.0.0.0:22        *:*\nESTAB   10.0.0.2:54321    8.8.8.8:53\n', stderr: '', code: 0 }),
  netstat:    (fs, a, s) => CMDS.ss(fs, a, s),
  ssh:        (_fs, args) => ({ stdout: `Connecting to ${args.slice(-1)[0]}… (simulated)\n`, stderr: '', code: 0 }),
  scp:        () => ({ stdout: 'file.txt  100%  1KB\n', stderr: '', code: 0 }),
  rsync:      () => ({ stdout: 'sending incremental file list\nfile.txt\n', stderr: '', code: 0 }),

  // ─── dev tools (mocked) ──────────────────────────────────────────────────
  git: (_fs, args) => {
    const sub = args[0] ?? ''
    if (sub === 'status') return { stdout: 'On branch main\nnothing to commit, working tree clean\n', stderr: '', code: 0 }
    if (sub === 'log')    return { stdout: 'commit abc123 (HEAD -> main)\nAuthor: student\nDate:   Jan 15 09:00\n\n    initial commit\n', stderr: '', code: 0 }
    if (sub === 'branch') return { stdout: '* main\n', stderr: '', code: 0 }
    return { stdout: `git ${sub} (simulated)\n`, stderr: '', code: 0 }
  },
  docker: (_fs, args) => {
    const sub = args[0] ?? ''
    if (sub === 'ps')     return { stdout: 'CONTAINER ID   IMAGE   COMMAND   STATUS\nabc123         nginx   "nginx"   Up 5m\n', stderr: '', code: 0 }
    if (sub === 'images') return { stdout: 'REPOSITORY   TAG      SIZE\nnginx        latest   142MB\n', stderr: '', code: 0 }
    return { stdout: `docker ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }
  },
  kubectl: (_fs, args) => {
    const sub = args[0] ?? ''
    if (sub === 'get' && args[1] === 'pods')  return { stdout: 'NAME        READY   STATUS    RESTARTS   AGE\nweb-abc12   1/1     Running   0          5m\n', stderr: '', code: 0 }
    if (sub === 'get' && args[1] === 'nodes') return { stdout: 'NAME    STATUS   ROLES    AGE\nnode1   Ready    master   1d\n', stderr: '', code: 0 }
    return { stdout: `kubectl ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }
  },
  python:  (_fs, args) => ({ stdout: args.includes('--version') || args.includes('-V') ? 'Python 3.11.0\n' : 'Python interactive shell not available in sim. Use scripts.\n', stderr: '', code: 0 }),
  python3: (fs, a, s) => CMDS.python(fs, a, s),
  pip:     (_fs, args) => ({ stdout: `pip ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  pip3:    (fs, a, s) => CMDS.pip(fs, a, s),
  node:    (_fs, args) => ({ stdout: args.includes('--version') ? 'v20.10.0\n' : 'Node REPL not available in sim.\n', stderr: '', code: 0 }),
  npm:     (_fs, args) => ({ stdout: `npm ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  yarn:    (_fs, args) => ({ stdout: `yarn ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  java:    (_fs, args) => ({ stdout: args.includes('-version') ? 'openjdk version "17.0.0"\n' : 'java program executed (simulated)\n', stderr: '', code: 0 }),
  javac:   () => ({ stdout: '', stderr: '', code: 0 }),
  mvn:     (_fs, args) => ({ stdout: `[INFO] Scanning for projects...\n[INFO] BUILD SUCCESS (simulated for ${args.join(' ')})\n`, stderr: '', code: 0 }),
  gradle:  (_fs, args) => ({ stdout: `BUILD SUCCESSFUL (simulated for ${args.join(' ')})\n`, stderr: '', code: 0 }),
  make:    () => ({ stdout: 'make: Nothing to be done for \'all\'.\n', stderr: '', code: 0 }),
  aws:       (_fs, args) => ({ stdout: `aws ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  terraform: (_fs, args) => ({ stdout: `terraform ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  ansible:   (_fs, args) => ({ stdout: `ansible ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  helm:      (_fs, args) => ({ stdout: `helm ${args.join(' ')} (simulated)\n`, stderr: '', code: 0 }),
  systemctl: (_fs, args) => ({ stdout: `${args.join(' ')} (simulated)\n● service - active (running)\n`, stderr: '', code: 0 }),
  service:   (fs, a, s) => CMDS.systemctl(fs, a, s),
  journalctl: () => ({ stdout: '-- Logs begin at Jan 15 09:00 --\nJan 15 09:00:01 server systemd[1]: Started Cron Daemon.\n', stderr: '', code: 0 }),
  crontab:   (_fs, args) => args.includes('-l') ? { stdout: '# m h  dom mon dow   command\n0 2 * * * /usr/local/bin/backup.sh\n', stderr: '', code: 0 } : { stdout: '', stderr: '', code: 0 },
  sudo: (fs, args, stdin) => {
    if (args.length === 0) return { stdout: '', stderr: 'sudo: a command is required\n', code: 1 }
    const fn = CMDS[args[0]]
    if (!fn) return { stdout: '', stderr: `sudo: ${args[0]}: command not found\n`, code: 127 }
    return fn(fs, args.slice(1), stdin)
  },

  // ─── tiny utilities ──────────────────────────────────────────────────────
  seq: (_fs, args) => {
    const nums = args.filter(a => /^-?\d+$/.test(a)).map(Number)
    let start = 1, end = 1, step = 1
    if (nums.length === 1) { end = nums[0] }
    else if (nums.length === 2) { start = nums[0]; end = nums[1] }
    else if (nums.length >= 3) { start = nums[0]; step = nums[1]; end = nums[2] }
    const out: string[] = []
    for (let i = start; step > 0 ? i <= end : i >= end; i += step) out.push(String(i))
    return { stdout: out.join('\n') + (out.length ? '\n' : ''), stderr: '', code: 0 }
  },
  yes:    (_fs, args) => ({ stdout: ((args.join(' ') || 'y') + '\n').repeat(10), stderr: '', code: 0 }),
  true:   () => ({ stdout: '', stderr: '', code: 0 }),
  false:  () => ({ stdout: '', stderr: '', code: 1 }),
  sleep:  () => ({ stdout: '', stderr: '', code: 0 }),
  expr:   (_fs, args) => {
    // `expr` evaluates a tiny arithmetic expression.  We use *indirect* eval
    // (assign eval to a local var and call it) so the bundler runs it in the
    // global scope, which is safer and silences the "direct eval" warning.
    try {
      // eslint-disable-next-line no-eval
      const indirectEval = eval as (s: string) => unknown
      return { stdout: String(indirectEval(args.join(' '))) + '\n', stderr: '', code: 0 }
    } catch { return { stdout: '', stderr: 'expr: syntax error\n', code: 2 } }
  },
  test:   (_fs, args) => ({ stdout: '', stderr: '', code: args.length ? 0 : 1 }),
  '[':    (_fs, args) => ({ stdout: '', stderr: '', code: args.length > 1 ? 0 : 1 }),

  // ─── help / discovery ────────────────────────────────────────────────────
  which: (_fs, args) => {
    const cmd = args[0]
    if (!cmd) return { stdout: '', stderr: '', code: 1 }
    if (CMDS[cmd]) return { stdout: `/usr/bin/${cmd}\n`, stderr: '', code: 0 }
    return { stdout: '', stderr: `which: no ${cmd} in PATH\n`, code: 1 }
  },
  whatis: (_fs, args) => {
    const cmd = args[0] ?? ''
    return { stdout: `${cmd} (1)  - simulated command\n`, stderr: '', code: 0 }
  },
  find: (fs, args) => {
    let root = '.'
    let namePat: string | null = null
    let typeFilter: 'f' | 'd' | null = null
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-name') namePat = args[++i] ?? ''
      else if (args[i] === '-type') typeFilter = (args[++i] as 'f' | 'd') ?? null
      else if (!args[i].startsWith('-')) root = args[i]
    }
    const startPath = normalizePath(fs.cwd, root)
    const startNode = getNode(fs.root, startPath)
    if (!startNode) return { stdout: '', stderr: `find: '${root}': No such file or directory\n`, code: 1 }
    const out: string[] = []
    const re = namePat ? new RegExp('^' + namePat.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null
    const walk = (n: Node, path: string) => {
      const ok = (!re || re.test(basename(path) || path)) && (!typeFilter || (typeFilter === 'f' ? n.type === 'file' : n.type === 'dir'))
      if (ok) out.push(path)
      if (n.type === 'dir') {
        for (const [name, child] of Object.entries(n.children)) {
          walk(child, path === '/' ? `/${name}` : `${path}/${name}`)
        }
      }
    }
    walk(startNode, startPath === '/' ? '/' : startPath)
    return { stdout: out.join('\n') + (out.length ? '\n' : ''), stderr: '', code: 0 }
  },
  man: (_fs, args) => {
    const cmd = args[0]
    if (!cmd) return { stdout: 'What manual page do you want?\n', stderr: '', code: 1 }
    const doc = MAN_PAGES[cmd]
    return { stdout: doc ?? `No manual entry for ${cmd}\n`, stderr: '', code: 0 }
  },
  help: () => ({
    stdout:
      'Available commands (every one is simulated locally — nothing leaves the browser):\n' +
      '  Files:      ls cd pwd mkdir rmdir touch rm cp mv ln find tree stat file\n' +
      '  Read:       cat tac head tail nl more less wc grep\n' +
      '  Transform:  sed awk cut tr sort uniq tee xargs\n' +
      '  Perms:      chmod chown chgrp umask\n' +
      '  Env:        echo printf env printenv export unset alias unalias source\n' +
      '  Shell:      history clear reset help man which whatis exit\n' +
      '  Process:    ps top kill pgrep pkill jobs bg fg nohup\n' +
      '  System:     df du free uptime date cal id groups hostname tty users uname\n' +
      '              lscpu lsmem lsblk blkid lspci lsusb dmesg mount fdisk\n' +
      '  Archive:    tar gzip gunzip zip unzip\n' +
      '  Network:    curl wget ping traceroute dig nslookup host ifconfig ip ss netstat ssh scp rsync\n' +
      '  Dev:        git docker kubectl python python3 node npm yarn java javac mvn gradle make\n' +
      '              aws terraform ansible helm systemctl service journalctl crontab sudo\n' +
      '  Misc:       seq yes true false sleep expr test [ basename dirname realpath mktemp\n' +
      '              diff cmp md5sum sha256sum base64 xxd od\n' +
      '  Operators:  |  (pipe)    >  (write)    >>  (append)\n',
    stderr: '', code: 0,
  }),
}

// Man-page bodies for the most-used commands.
const MAN_PAGES: Record<string, string> = {
  ls: 'ls - list directory contents.\n  -l long  -a hidden  -h human sizes  -R recursive\n',
  cd: 'cd - change directory.\n  cd        → home   cd ..  → up\n',
  pwd: 'pwd - print working directory.\n',
  cat: 'cat - concatenate and print files.\n  -n  number lines\n',
  grep: 'grep - search for pattern in text.\n  -i case-insensitive  -v invert  -n line nums  -c count  -r recursive  -o only match\n',
  head: 'head - first N lines.\n  -n N  (default 10)\n',
  tail: 'tail - last N lines.\n  -n N    -f follow (not live in sim)\n',
  sed:  'sed - stream editor.\n  Supports: sed "s/PAT/REPL/[gi]"\n',
  awk:  'awk - record processor.\n  Supports: awk "{print $N}"\n',
  cut:  'cut - select columns.\n  -d DELIM -f N    or    -c START-END\n',
  tr:   'tr - translate characters.\n  tr "abc" "xyz"     tr -d "X"  (delete)\n',
  sort: 'sort - sort lines.\n  -r reverse  -n numeric  -u unique\n',
  uniq: 'uniq - remove repeated lines (must be sorted first).\n  -c  count\n',
  tee:  'tee - read stdin, write to files AND stdout.\n  -a append\n',
  chmod: 'chmod - change mode.\n  Numeric: 755 644 600.   Symbolic: u+x g-w o=r a+rx\n',
  chown: 'chown - change owner.   chown user[:group] file…\n',
  find:  'find - locate files.   find PATH -name "*.js" -type f\n',
  tar:   'tar - archive.\n  -czf out.tgz dir/   -xzf in.tgz    -tzf in.tgz (list)\n',
  curl:  'curl - HTTP client (mocked).   curl https://example.com\n',
  ssh:   'ssh - secure shell (mocked).   ssh user@host\n',
  docker: 'docker - container CLI (mocked).   docker ps   docker images\n',
  kubectl: 'kubectl - kubernetes CLI (mocked).   kubectl get pods\n',
  git:    'git - version control (mocked).   git status    git log\n',
}

// ---------------------------------------------------------------------------
// EXECUTE one line  — handles pipes (|) and redirection (> >>).
// ---------------------------------------------------------------------------
//  HIGH-LEVEL STEPS (in plain English):
//   1. Trim whitespace.  Empty line?  Return immediately, nothing to do.
//   2. Save the original line to history so ↑-arrow can recall it.
//   3. If the first word is a known alias (e.g. `ll`), rewrite it to its
//      expansion (`ls -la`) so the rest of the parser sees the real command.
//   4. If the line ends with `>` or `>>` followed by a filename, peel that
//      off — we'll write the final output to that file at the end.
//   5. Split the rest on `|` (pipe).  Each segment runs in order; the
//      previous segment's stdout becomes the next segment's stdin.
//   6. If a redirect was set AND the pipeline succeeded, save (or append)
//      the final stdout to the named file inside the virtual filesystem.
//   7. Return the combined output, success flag, and the trimmed line
//      (the practice grader needs the literal text the user typed).
// ---------------------------------------------------------------------------
export function execute(fs: FsState, line: string): { output: string; success: boolean; trimmedLine: string } {
  let trimmed = line.trim()
  if (!trimmed) return { output: '', success: true, trimmedLine: '' }
  fs.history.push(trimmed)

  // STEP 3 — Expand a leading alias (e.g. ll → ls -la).  We only look at the
  // FIRST word; aliases are not recursively expanded (matches bash).
  const firstSpace = trimmed.indexOf(' ')
  const head = firstSpace === -1 ? trimmed : trimmed.slice(0, firstSpace)
  if (fs.aliases[head]) {
    trimmed = fs.aliases[head] + (firstSpace === -1 ? '' : trimmed.slice(firstSpace))
  }

  // STEP 4 — Peel off the final redirect (>, >>) if there is one.
  // The regex captures:
  //   group 1: everything before the redirect (the actual pipeline)
  //   group 2: the operator (">" or ">>")
  //   group 3: the target filename (no whitespace)
  let redirect: { op: '>' | '>>'; file: string } | null = null
  let workingLine = trimmed
  const redirMatch = workingLine.match(/(.*?)\s*(>>|>)\s*(\S+)\s*$/)
  if (redirMatch) {
    workingLine = redirMatch[1].trim()
    redirect = { op: redirMatch[2] as '>' | '>>', file: redirMatch[3] }
  }

  // STEP 5 — Split on pipes; each segment's stdout becomes the next segment's
  // stdin.  We track `stderr` separately so it's shown even when redirection
  // captures stdout.
  const segments = workingLine.split('|').map(s => s.trim()).filter(Boolean)
  let stdin = ''
  let stderr = ''
  let lastCode = 0

  for (let i = 0; i < segments.length; i++) {
    const tokens = tokenize(segments[i])
    if (tokens.length === 0) continue
    const cmd  = tokens[0]
    const args = tokens.slice(1)
    const fn = CMDS[cmd]
    if (!fn) {
      // Unknown command name → standard "command not found" error + exit 127.
      stderr += `${cmd}: command not found\n`
      lastCode = 127
      break
    }
    const result = fn(fs, args, stdin)
    stdin   = result.stdout   // pipe stdout forward
    stderr += result.stderr
    lastCode = result.code
    // If a command in the middle of a pipeline fails, abort the rest.
    if (result.code !== 0 && i < segments.length - 1) break
  }

  // STEP 6 — Apply redirect: write final stdout to the named file.
  // `>` overwrites, `>>` appends.  We treat the redirect target as a regular
  // file owned by the current user with mode rw-r--r--.
  if (redirect && lastCode === 0) {
    const p = normalizePath(fs.cwd, redirect.file)
    const parent = getParent(fs.root, p)
    if (!parent) {
      stderr += `bash: ${redirect.file}: No such file or directory\n`
      return { output: stderr, success: false, trimmedLine: trimmed }
    }
    const name = basename(p)
    const existing = parent.children[name]
    // For `>>` keep the existing content (if any); for `>` start blank.
    const prevContent = (redirect.op === '>>' && existing && existing.type === 'file') ? existing.content : ''
    parent.children[name] = {
      type: 'file', name, content: prevContent + stdin, perms: 'rw-r--r--', owner: fs.user, group: fs.user, size: (prevContent + stdin).length, mtime: 'Jan 15 09:00',
    }
    // Note: when we redirect, stdout never reaches the user — only stderr does.
    return { output: stderr, success: lastCode === 0, trimmedLine: trimmed }
  }

  // STEP 7 — No redirect: show stdout AND stderr to the user.
  return { output: stdin + stderr, success: lastCode === 0, trimmedLine: trimmed }
}

// ---------------------------------------------------------------------------
// EXPORTED: list of every command this simulator supports.
// Used by the practice generator to make sure every command is exercised.
// ---------------------------------------------------------------------------
export const ALL_COMMANDS: string[] = Object.keys(CMDS).sort()

