#!/usr/bin/env python3
"""
write_practice.py
=================

Tiny helper script — its only job is to copy a TypeScript "payload" file
into the right place inside the React app.  We use it INSTEAD of writing the
TypeScript source directly with a shell here-doc because heredocs containing
back-ticks, dollar signs and nested quotes were corrupting the user's
interactive terminal in earlier iterations.

How it works (plain English):
1. We locate this script's parent's parent — that's the `cs-mastery/` folder.
2. We read the TypeScript source from `scripts/_payloads/practice.ts.txt`
   (a plain text file, no shell escaping needed).
3. We write/overwrite the real source file at `src/content/practice.ts`.
4. Done — Vite will hot-reload it the next time `npm run dev` builds.

Run it manually with:
    python3 scripts/write_practice.py

It is safe to run as many times as you like — it always overwrites the target
with the latest payload contents.
"""
from pathlib import Path
import shutil

# __file__ is the path to THIS .py file.  .resolve() makes it absolute, and
# the two .parent calls walk up:  scripts/  →  cs-mastery/
ROOT = Path(__file__).resolve().parent.parent

# SRC = the "blueprint" — the desired contents as a text file.
SRC  = ROOT / 'scripts' / '_payloads' / 'practice.ts.txt'

# DEST = where the React app actually imports practice from.
DEST = ROOT / 'src' / 'content' / 'practice.ts'

# Fail loudly if the payload is missing — that means the repo is in a weird
# state and silently doing nothing would be confusing.
if not SRC.exists():
    raise SystemExit(f'payload missing: {SRC}')

# Make sure the destination folder exists (it always should, but cheap to be
# defensive — `parents=True` creates any missing intermediate folders,
# `exist_ok=True` means "don't crash if it's already there").
DEST.parent.mkdir(parents=True, exist_ok=True)

# Byte-for-byte copy of SRC to DEST (overwrites).
shutil.copyfile(SRC, DEST)
print(f'wrote {DEST}  ({DEST.stat().st_size:,} bytes)')

