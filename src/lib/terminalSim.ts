// Pure JS Linux-like terminal simulator. No backend, no real shell — safe and offline.
// Supports a virtual filesystem with files & directories, basic commands, pipes, redirection.
//
// Used by TerminalPractice for hands-on command practice on the Linux Essentials topic
// (and extendable to other topics).

export type FileNode = {
  type: 'file'
  name: string
  content: string
  perms: string // e.g. "rw-r--r--"
  owner: string
  size: number
}
export type DirNode = {
  type: 'dir'
  name: string
  children: Record<string, Node>
  perms: string
  owner: string
}
export type Node = FileNode | DirNode

export interface FsState {
  root: DirNode
  cwd: string // absolute path
  user: string
  host: string
  env: Record<string, string>
  // history & log of executed commands (for challenge validation)
  history: string[]
}

// ────────────────────────────────────────────────────────────────────────────
// Path utilities
// ────────────────────────────────────────────────────────────────────────────
export function normalizePath(cwd: string, p: string): string {
  if (!p) return cwd
  // expand ~ to /home/<user>
  if (p === '~' || p.startsWith('~/')) {
    p = p.replace(/^~/, '/home/student')
  }
  const absolute = p.startsWith('/') ? p : cwd.replace(/\/$/, '') + '/' + p
  const parts = absolute.split('/').filter(Boolean)
  const stack: string[] = []
  for (const part of parts) {
    if (part === '.') continue
    if (part === '..') { stack.pop(); continue }
    stack.push(part)
  }
  return '/' + stack.join('/')
}

function getNode(root: DirNode, path: string): Node | null {
  if (path === '/' || path === '') return root
  const parts = path.split('/').filter(Boolean)
  let cur: Node = root
  for (const part of parts) {
    if (cur.type !== 'dir') return null
    const next: Node | undefined = cur.children[part]
    if (!next) return null
    cur = next
  }
  return cur
}

function getParent(root: DirNode, path: string): DirNode | null {
  const parts = path.split('/').filter(Boolean)
  parts.pop()
  const parentPath = '/' + parts.join('/')
  const n = getNode(root, parentPath)
  return n && n.type === 'dir' ? n : null
}

function basename(path: string): string {
  return path.split('/').filter(Boolean).pop() ?? ''
}

// ────────────────────────────────────────────────────────────────────────────
// Default starter filesystem
// ────────────────────────────────────────────────────────────────────────────
export function makeStarterFs(): FsState {
  const file = (name: string, content: string, perms = 'rw-r--r--', owner = 'student'): FileNode => ({
    type: 'file', name, content, perms, owner, size: content.length,
  })
  const dir = (name: string, children: Record<string, Node>, perms = 'rwxr-xr-x', owner = 'student'): DirNode => ({
    type: 'dir', name, children, perms, owner,
  })

  const root = dir('', {
    bin: dir('bin', {}),
    etc: dir('etc', {
      hosts: file('hosts', '127.0.0.1   localhost\n10.0.0.5    db.internal\n10.0.0.6    cache.internal\n', 'rw-r--r--', 'root'),
      passwd: file('passwd', 'root:x:0:0:root:/root:/bin/bash\nstudent:x:1000:1000::/home/student:/bin/bash\n', 'rw-r--r--', 'root'),
      'os-release': file('os-release', 'NAME="Ubuntu"\nVERSION="22.04 LTS"\n', 'rw-r--r--', 'root'),
    }, 'rwxr-xr-x', 'root'),
    home: dir('home', {
      student: dir('student', {
        'notes.txt': file('notes.txt', 'Welcome to your home directory!\nThis is your personal space.\nTry: ls -la to see all files including hidden.\n'),
        '.bashrc': file('.bashrc', 'export PATH=$PATH:/usr/local/bin\nexport EDITOR=nano\nalias ll="ls -la"\n'),
        projects: dir('projects', {
          'demo-app': dir('demo-app', {
            'README.md': file('README.md', '# Demo App\n\nA sample project to practice Linux commands.\n'),
            'app.js': file('app.js', 'console.log("Hello from Linux!")\n', 'rw-r--r--'),
            'package.json': file('package.json', '{ "name": "demo-app", "version": "1.0.0" }\n'),
          }),
        }),
      }),
    }),
    var: dir('var', {
      log: dir('log', {
        'syslog': file('syslog',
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
          'rw-r--r--', 'root',
        ),
        'auth.log': file('auth.log',
          'Jan 15 09:05:14 server sshd[2341]: Accepted publickey for student from 192.168.1.42\n' +
          'Jan 15 09:30:11 server sudo: student : TTY=pts/0 ; PWD=/home/student ; USER=root ; COMMAND=/bin/cat /etc/shadow\n' +
          'Jan 15 10:01:55 server sshd[3399]: Failed password for invalid user admin from 203.0.113.5\n' +
          'Jan 15 10:02:01 server sshd[3399]: Failed password for invalid user admin from 203.0.113.5\n' +
          'Jan 15 10:02:09 server sshd[3399]: Failed password for invalid user admin from 203.0.113.5\n',
          'rw-r-----', 'root',
        ),
      }, 'rwxr-xr-x', 'root'),
    }),
    tmp: dir('tmp', {
      'scratch.txt': file('scratch.txt', 'temporary scratch space\n'),
    }, 'rwxrwxrwx', 'root'),
    usr: dir('usr', {
      bin: dir('bin', {}),
      local: dir('local', { bin: dir('bin', {}) }),
    }),
    root: dir('root', {}, 'rwx------', 'root'),
  })

  return {
    root,
    cwd: '/home/student',
    user: 'student',
    host: 'practice',
    env: { HOME: '/home/student', USER: 'student', PATH: '/usr/local/bin:/usr/bin:/bin', SHELL: '/bin/bash' },
    history: [],
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Render helpers
// ────────────────────────────────────────────────────────────────────────────
export function prompt(fs: FsState): string {
  let display = fs.cwd
  if (fs.cwd === `/home/${fs.user}`) display = '~'
  else if (fs.cwd.startsWith(`/home/${fs.user}/`)) display = '~' + fs.cwd.slice(`/home/${fs.user}`.length)
  return `${fs.user}@${fs.host}:${display}$ `
}

function formatLsLong(name: string, node: Node): string {
  const typeChar = node.type === 'dir' ? 'd' : '-'
  const size = node.type === 'file' ? node.size : 4096
  const owner = node.owner
  return `${typeChar}${node.perms} 1 ${owner.padEnd(8)} ${String(size).padStart(6)} Jan 15 09:00 ${name}${node.type === 'dir' ? '/' : ''}`
}

// ────────────────────────────────────────────────────────────────────────────
// Command parser — handles pipes & redirection
// ────────────────────────────────────────────────────────────────────────────

function tokenize(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let q: '"' | "'" | null = null
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (q) {
      if (c === q) { q = null; continue }
      cur += c
      continue
    }
    if (c === '"' || c === "'") { q = c as '"' | "'"; continue }
    if (c === ' ' || c === '\t') {
      if (cur) { out.push(cur); cur = '' }
      continue
    }
    cur += c
  }
  if (cur) out.push(cur)
  return out
}

// ────────────────────────────────────────────────────────────────────────────
// Individual command implementations
// All commands take (fs, args, stdin) → { stdout, stderr, code, fs }
// ────────────────────────────────────────────────────────────────────────────
type CmdResult = { stdout: string; stderr: string; code: number }

type CmdFn = (fs: FsState, args: string[], stdin: string) => CmdResult

const CMDS: Record<string, CmdFn> = {
  pwd: (fs) => ({ stdout: fs.cwd + '\n', stderr: '', code: 0 }),

  whoami: (fs) => ({ stdout: fs.user + '\n', stderr: '', code: 0 }),

  hostname: (fs) => ({ stdout: fs.host + '\n', stderr: '', code: 0 }),

  uname: (_fs, args) => {
    const a = args.includes('-a')
    return { stdout: a ? 'Linux practice 5.15.0-generic #1 SMP x86_64 GNU/Linux\n' : 'Linux\n', stderr: '', code: 0 }
  },

  echo: (fs, args) => {
    // expand $VAR
    const expanded = args.map(a => a.replace(/\$(\w+)/g, (_, k) => fs.env[k] ?? ''))
    return { stdout: expanded.join(' ') + '\n', stderr: '', code: 0 }
  },

  env: (fs) => ({
    stdout: Object.entries(fs.env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n',
    stderr: '', code: 0,
  }),

  clear: () => ({ stdout: '\x1bCLEAR\x1b', stderr: '', code: 0 }), // sentinel handled by UI

  ls: (fs, args) => {
    const long = args.includes('-l') || args.includes('-la') || args.includes('-lh') || args.includes('-lah') || args.includes('-al')
    const all = args.includes('-a') || args.includes('-la') || args.includes('-lah') || args.includes('-al')
    const target = args.find(a => !a.startsWith('-')) ?? fs.cwd
    const path = normalizePath(fs.cwd, target)
    const node = getNode(fs.root, path)
    if (!node) return { stdout: '', stderr: `ls: cannot access '${target}': No such file or directory\n`, code: 2 }
    if (node.type === 'file') {
      return { stdout: (long ? formatLsLong(basename(path), node) : basename(path)) + '\n', stderr: '', code: 0 }
    }
    const names = Object.keys(node.children).sort()
    const visible = all ? names : names.filter(n => !n.startsWith('.'))
    if (long) {
      return { stdout: visible.map(n => formatLsLong(n, node.children[n])).join('\n') + (visible.length ? '\n' : ''), stderr: '', code: 0 }
    }
    return { stdout: visible.join('  ') + (visible.length ? '\n' : ''), stderr: '', code: 0 }
  },

  cd: (fs, args) => {
    const target = args[0] ?? `/home/${fs.user}`
    if (target === '-') return { stdout: '', stderr: 'cd: OLDPWD not supported in sim\n', code: 1 }
    const path = normalizePath(fs.cwd, target)
    const node = getNode(fs.root, path)
    if (!node) return { stdout: '', stderr: `cd: no such file or directory: ${target}\n`, code: 1 }
    if (node.type !== 'dir') return { stdout: '', stderr: `cd: not a directory: ${target}\n`, code: 1 }
    fs.cwd = path
    return { stdout: '', stderr: '', code: 0 }
  },

  cat: (fs, args, stdin) => {
    if (args.length === 0) return { stdout: stdin, stderr: '', code: 0 }
    let out = ''
    for (const a of args) {
      const p = normalizePath(fs.cwd, a)
      const n = getNode(fs.root, p)
      if (!n) return { stdout: out, stderr: `cat: ${a}: No such file or directory\n`, code: 1 }
      if (n.type !== 'file') return { stdout: out, stderr: `cat: ${a}: Is a directory\n`, code: 1 }
      out += n.content
    }
    return { stdout: out, stderr: '', code: 0 }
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
      else if (args[i] === '-f') { /* tail -f not supported live, just show last */ }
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
      // remove trailing empty from split
      if (lines[lines.length - 1] === '') lines.pop()
      out += lines.slice(-n).join('\n') + '\n'
    }
    return { stdout: out, stderr: '', code: 0 }
  },

  wc: (fs, args, stdin) => {
    let mode: 'l' | 'w' | 'c' | 'all' = 'all'
    const files: string[] = []
    for (const a of args) {
      if (a === '-l') mode = 'l'
      else if (a === '-w') mode = 'w'
      else if (a === '-c') mode = 'c'
      else files.push(a)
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
      if (mode === 'l') out += `${lines}${i.name ? ' ' + i.name : ''}\n`
      else if (mode === 'w') out += `${words}${i.name ? ' ' + i.name : ''}\n`
      else if (mode === 'c') out += `${chars}${i.name ? ' ' + i.name : ''}\n`
      else out += `${lines} ${words} ${chars}${i.name ? ' ' + i.name : ''}\n`
    }
    return { stdout: out, stderr: '', code: 0 }
  },

  grep: (fs, args, stdin) => {
    let pattern = ''
    let insensitive = false
    let invert = false
    let lineNum = false
    let count = false
    let recursive = false
    const files: string[] = []
    for (let i = 0; i < args.length; i++) {
      const a = args[i]
      if (a === '-i') insensitive = true
      else if (a === '-v') invert = true
      else if (a === '-n') lineNum = true
      else if (a === '-c') count = true
      else if (a === '-r' || a === '-R') recursive = true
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
        if (hit !== invert && (hit || invert)) {
          if (count) return
          const prefix = (files.length > 1 || recursive ? name + ':' : '') + (lineNum ? `${i + 1}:` : '')
          matched.push(prefix + ln)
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
          const newDir: DirNode = { type: 'dir', name: part, children: {}, perms: 'rwxr-xr-x', owner: fs.user }
          cur.children[part] = newDir
          cur = newDir
        }
      }
    }
    return { stdout: '', stderr: '', code: 0 }
  },

  touch: (fs, args) => {
    for (const a of args) {
      if (a.startsWith('-')) continue
      const p = normalizePath(fs.cwd, a)
      const existing = getNode(fs.root, p)
      if (existing) continue // already exists
      const parent = getParent(fs.root, p)
      if (!parent) return { stdout: '', stderr: `touch: cannot touch '${a}': No such file or directory\n`, code: 1 }
      parent.children[basename(p)] = { type: 'file', name: basename(p), content: '', perms: 'rw-r--r--', owner: fs.user, size: 0 }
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
      const parent = getParent(fs.root, p)
      if (!parent) return { stdout: '', stderr: `rm: cannot remove root\n`, code: 1 }
      delete parent.children[basename(p)]
    }
    return { stdout: '', stderr: '', code: 0 }
  },

  cp: (fs, args) => {
    const recursive = args.includes('-r') || args.includes('-R')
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

  chmod: (fs, args) => {
    const items = args.filter(a => !a.startsWith('-') || /^-?\d+$/.test(a) === false)
    // mode is first non-flag
    const mode = args.find(a => /^[0-7]{3,4}$/.test(a) || /^[ugoa]?[+\-=][rwx]+$/.test(a))
    const targets = items.filter(a => a !== mode)
    if (!mode || targets.length === 0) return { stdout: '', stderr: 'chmod: missing operand\n', code: 1 }
    const numToPerms = (n: string): string => {
      const digits = n.length === 4 ? n.slice(1) : n // ignore setuid bit
      const map: Record<string, string> = { '0':'---','1':'--x','2':'-w-','3':'-wx','4':'r--','5':'r-x','6':'rw-','7':'rwx' }
      return digits.split('').map(d => map[d] ?? '---').join('')
    }
    for (const t of targets) {
      const p = normalizePath(fs.cwd, t)
      const n = getNode(fs.root, p)
      if (!n) return { stdout: '', stderr: `chmod: cannot access '${t}': No such file or directory\n`, code: 1 }
      if (/^[0-7]{3,4}$/.test(mode)) {
        n.perms = numToPerms(mode)
      } else {
        // symbolic +x style — apply simply
        if (mode.includes('+x')) n.perms = n.perms.replace(/-(?=[^x]*$)/, 'x').replace(/^([^x]*)-/, '$1x')
        if (mode.includes('-x')) n.perms = n.perms.replace(/x/g, '-')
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
      n.owner = owner.split(':')[0]
    }
    return { stdout: '', stderr: '', code: 0 }
  },

  ps: () => {
    return {
      stdout:
        'USER       PID %CPU %MEM    COMMAND\n' +
        'root         1  0.0  0.1    /sbin/init\n' +
        'root       234  0.1  0.2    nginx: master process\n' +
        'student   4521 25.3 12.8    java -jar app.jar\n' +
        'student   4892  0.5  1.2    node server.js\n' +
        'student   5012  0.0  0.1    bash\n',
      stderr: '', code: 0,
    }
  },

  kill: (_fs, args) => {
    // simulated — just confirm
    const pid = args.find(a => /^\d+$/.test(a))
    if (!pid) return { stdout: '', stderr: 'kill: missing PID\n', code: 1 }
    return { stdout: '', stderr: '', code: 0 }
  },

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

  free: () => ({
    stdout:
      '              total        used        free\n' +
      'Mem:           15Gi         8Gi         2Gi\n' +
      'Swap:           2Gi          0           2Gi\n',
    stderr: '', code: 0,
  }),

  uptime: () => ({ stdout: ' 09:00:00 up 2 days,  3:14,  1 user,  load average: 0.42, 0.38, 0.35\n', stderr: '', code: 0 }),

  date: () => ({ stdout: new Date().toString() + '\n', stderr: '', code: 0 }),

  history: (fs) => ({ stdout: fs.history.map((c, i) => `  ${i + 1}  ${c}`).join('\n') + '\n', stderr: '', code: 0 }),

  which: (_fs, args) => {
    const known = ['ls','cd','pwd','cat','grep','head','tail','mkdir','touch','rm','cp','mv','chmod','chown','ps','kill','echo','wc','find']
    const cmd = args[0]
    if (!cmd) return { stdout: '', stderr: '', code: 1 }
    if (known.includes(cmd)) return { stdout: `/usr/bin/${cmd}\n`, stderr: '', code: 0 }
    return { stdout: '', stderr: `which: no ${cmd} in PATH\n`, code: 1 }
  },

  find: (fs, args) => {
    let root = '.'
    let namePat: string | null = null
    for (let i = 0; i < args.length; i++) {
      if (args[i] === '-name') namePat = args[++i] ?? ''
      else if (!args[i].startsWith('-')) root = args[i]
    }
    const startPath = normalizePath(fs.cwd, root)
    const startNode = getNode(fs.root, startPath)
    if (!startNode) return { stdout: '', stderr: `find: '${root}': No such file or directory\n`, code: 1 }
    const out: string[] = []
    const re = namePat ? new RegExp('^' + namePat.replace(/\./g, '\\.').replace(/\*/g, '.*').replace(/\?/g, '.') + '$') : null
    const walk = (n: Node, path: string) => {
      if (!re || re.test(basename(path) || path)) out.push(path)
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
    const docs: Record<string, string> = {
      ls: 'ls - list directory contents.\n  Usage: ls [-la] [path]\n  -l = long format,  -a = show hidden files\n',
      cd: 'cd - change directory.\n  Usage: cd [path]   (cd alone returns to home)\n',
      pwd: 'pwd - print working directory.\n',
      cat: 'cat - concatenate and print files.\n  Usage: cat file1 [file2 ...]\n',
      grep: 'grep - search for pattern in text.\n  Usage: grep [-i -v -n -c -r] PATTERN [file]\n',
      head: 'head - output the first part of files.\n  Usage: head [-n N] [file]\n',
      tail: 'tail - output the last part of files.\n  Usage: tail [-n N] [file]\n',
      chmod: 'chmod - change file mode.\n  Usage: chmod MODE file ...   (MODE can be 755, 644, etc.)\n',
    }
    const cmd = args[0]
    if (!cmd) return { stdout: 'What manual page do you want?\n', stderr: '', code: 1 }
    return { stdout: docs[cmd] ?? `No manual entry for ${cmd}\n`, stderr: '', code: 0 }
  },

  help: () => ({
    stdout:
      'Available commands:\n' +
      '  Filesystem:  ls, cd, pwd, mkdir, touch, rm, cp, mv, find\n' +
      '  Read files:  cat, head, tail, less (use cat), grep, wc\n' +
      '  Permissions: chmod, chown\n' +
      '  Processes:   ps, kill, top (use ps)\n' +
      '  System:      df, du, free, uptime, date, uname, whoami\n' +
      '  Other:       echo, env, history, which, man, clear, help\n' +
      '  Operators:   |  (pipe)   >  (redirect)  >>  (append)\n',
    stderr: '', code: 0,
  }),
}

// alias top → ps for simplicity
CMDS.top = CMDS.ps
CMDS.less = CMDS.cat

// ────────────────────────────────────────────────────────────────────────────
// Execute one line (handles pipes & redirection)
// ────────────────────────────────────────────────────────────────────────────
export function execute(fs: FsState, line: string): { output: string; success: boolean; trimmedLine: string } {
  const trimmed = line.trim()
  if (!trimmed) return { output: '', success: true, trimmedLine: '' }
  fs.history.push(trimmed)

  // Split off final redirect
  let redirect: { op: '>' | '>>'; file: string } | null = null
  let workingLine = trimmed
  const redirMatch = workingLine.match(/(.*?)\s*(>>|>)\s*(\S+)\s*$/)
  if (redirMatch) {
    workingLine = redirMatch[1].trim()
    redirect = { op: redirMatch[2] as '>' | '>>', file: redirMatch[3] }
  }

  // Split on pipes
  const segments = workingLine.split('|').map(s => s.trim()).filter(Boolean)
  let stdin = ''
  let stderr = ''
  let lastCode = 0

  for (let i = 0; i < segments.length; i++) {
    const tokens = tokenize(segments[i])
    if (tokens.length === 0) continue
    const cmd = tokens[0]
    const args = tokens.slice(1)
    const fn = CMDS[cmd]
    if (!fn) {
      stderr += `${cmd}: command not found\n`
      lastCode = 127
      break
    }
    const result = fn(fs, args, stdin)
    stdin = result.stdout
    stderr += result.stderr
    lastCode = result.code
    if (result.code !== 0 && i < segments.length - 1) break
  }

  // Handle redirection — write stdin (last command's stdout) to file
  if (redirect && lastCode === 0) {
    const p = normalizePath(fs.cwd, redirect.file)
    const parent = getParent(fs.root, p)
    if (!parent) {
      stderr += `bash: ${redirect.file}: No such file or directory\n`
      return { output: stderr, success: false, trimmedLine: trimmed }
    }
    const name = basename(p)
    const existing = parent.children[name]
    const prevContent = (redirect.op === '>>' && existing && existing.type === 'file') ? existing.content : ''
    parent.children[name] = {
      type: 'file', name, content: prevContent + stdin, perms: 'rw-r--r--', owner: fs.user, size: (prevContent + stdin).length,
    }
    return { output: stderr, success: lastCode === 0, trimmedLine: trimmed }
  }

  return { output: stdin + stderr, success: lastCode === 0, trimmedLine: trimmed }
}

