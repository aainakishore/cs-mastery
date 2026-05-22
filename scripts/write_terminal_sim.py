#!/usr/bin/env python3
"""
write_terminal_sim.py
=====================

Twin of `write_practice.py`.  It copies the TypeScript "payload" for the
terminal simulator into the React app's source tree.

WHY this exists (plain English):
- The terminal simulator file is HUGE (~1200 lines) and contains lots of
  back-ticks, dollar signs, nested single/double quotes, and regex literals.
  When we tried to write it from the shell with a here-doc, the shell's
  parser got confused and corrupted the user's interactive session.
- So instead, we keep the TypeScript source as a plain `.txt` "payload"
  file (no shell parsing involved) and use this Python script to copy it
  to its real home at `src/lib/terminalSim.ts`.

How to run:
    python3 scripts/write_terminal_sim.py

It's idempotent: running it twice is identical to running it once.
"""
from pathlib import Path
import shutil

# Walk up from this file:  scripts/  →  cs-mastery/
ROOT = Path(__file__).resolve().parent.parent

# Where the desired TypeScript source lives (plain text, no shell magic).
SRC  = ROOT / 'scripts' / '_payloads' / 'terminal_sim.ts.txt'

# Where the React app expects to import it from.
DEST = ROOT / 'src' / 'lib' / 'terminalSim.ts'

# Safety net — if someone deletes the payload by mistake, don't overwrite the
# real source with nothing.  Crash loudly instead.
if not SRC.exists():
    raise SystemExit(f'payload missing: {SRC}')

# Make sure the parent folder exists before copying.
DEST.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SRC, DEST)
print(f'wrote {DEST}  ({DEST.stat().st_size:,} bytes)')
