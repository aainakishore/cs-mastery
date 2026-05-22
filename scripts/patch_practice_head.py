"""Patch the head of practice.ts to add FS helper imports + helpers, replacing the old interface block."""
from pathlib import Path

f = Path(__file__).resolve().parent.parent / 'src' / 'content' / 'practice.ts'
text = f.read_text()

OLD = '''// Practice exercises for hands-on terminal practice.
// Each topic can have multiple "labs", each with a list of challenges.
// A challenge succeeds when ANY of its validators match.

export interface Challenge {
  id: string
  prompt: string         // user-visible task description (markdown ok)
  hint?: string          // optional hint
  // A challenge can be validated three ways. ANY matching = pass.
  expectCommand?: RegExp | RegExp[]   // last command line matches (after trim)
  expectOutput?: RegExp | RegExp[]    // last command's stdout contains a match
  expectFs?: (fs: import('../lib/terminalSim').FsState) => boolean // custom fs predicate
  reward?: number        // XP awarded (default 5)
}

export interface Lab {
  id: string
  title: string
  description: string    // markdown shown above the terminal
  /**
   * Optional setup: receives a fresh starter FS, returns the FS to use.
   * Useful for adding extra files specific to the lab.
   */
  setup?: (fs: import('../lib/terminalSim').FsState) => void
  challenges: Challenge[]
}

export interface TopicPractice {
  topicId: string
  intro: string          // markdown shown on lab selection screen
  labs: Lab[]
}'''

NEW = '''// Practice exercises for hands-on terminal practice.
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
}'''

if OLD not in text:
    print("OLD block not found verbatim; aborting.")
    raise SystemExit(1)
text = text.replace(OLD, NEW, 1)

# Also normalize any lingering "import('../lib/terminalSim').FsState" → "FsState"
text = text.replace("import('../lib/terminalSim').FsState", "FsState")

f.write_text(text)
print(f"patched {f}")

