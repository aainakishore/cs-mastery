#!/usr/bin/env python3
"""
patch_practice_head.py
======================

ONE-SHOT migration script.

It rewrites the TOP of `src/content/practice.ts` to:
  1. Import the FS types directly from `terminalSim` (instead of using inline
     `import('../lib/terminalSim').FsState` ugly type literals).
  2. Add three small helper functions — `nodeAt`, `fileAt`, `dirAt` — that
     walk the virtual filesystem by absolute path and return a strongly-typed
     node.  These helpers replaced dozens of unreadable inline type casts.
  3. Tidy the three exported interfaces (Challenge / Lab / TopicPractice).

Plain-English summary of how it works:
- Read the existing file as one big string.
- Find the OLD header block (verbatim).  Refuse to run if it's already gone
  (idempotency: running this twice does nothing bad).
- Replace it with the NEW header block.
- As a final cleanup, replace any leftover ugly inline type imports.
- Save the file.

⚠️  HISTORICAL ARTIFACT  ⚠️
The current `practice.ts` has been migrated long ago, so this script will
print "OLD block not found verbatim" and exit if you run it now.  We keep
it for the audit trail of how we got here.

Run with:
    python3 scripts/patch_practice_head.py
"""
from pathlib import Path

# The TypeScript source we are about to surgically edit.
f = Path(__file__).resolve().parent.parent / 'src' / 'content' / 'practice.ts'
text = f.read_text()

# OLD = the EXACT block of code we expect to find in the file.  We use the
# strictest possible match (the whole multi-line block) so we never replace
# the wrong thing by accident.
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

# NEW = what we want the top of the file to look like AFTER the migration.
# Notice we import FsState/Node/DirNode/FileNode at the top and reuse them
# throughout, so individual challenges can write clean `fileAt(fs, '/x')`
# instead of awful nested object casts.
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

# Refuse to do anything if the OLD block isn't there verbatim — this means
# the migration has already happened (or someone changed the file by hand).
if OLD not in text:
    print("OLD block not found verbatim; aborting.")
    raise SystemExit(1)

# Do the swap exactly once (the third argument `1` caps replacements).
text = text.replace(OLD, NEW, 1)

# Cleanup pass: any other place in the file that still uses the ugly inline
# `import('../lib/terminalSim').FsState` literal can be simplified to just
# `FsState` because we now have it imported at the top.
text = text.replace("import('../lib/terminalSim').FsState", "FsState")

f.write_text(text)
print(f"patched {f}")

