"""
Writer script for the terminal simulator source file.
Run with: python3 scripts/write_terminal_sim.py
We use this Python writer (NOT a shell here-doc) because heredocs corrupt
the user's terminal session.  The full TypeScript source lives in
   scripts/_payloads/terminal_sim.ts.txt
and we just copy it to the target path.
"""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent           # cs-mastery/
SRC  = ROOT / 'scripts' / '_payloads' / 'terminal_sim.ts.txt'
DEST = ROOT / 'src' / 'lib' / 'terminalSim.ts'

if not SRC.exists():
    raise SystemExit(f'payload missing: {SRC}')

DEST.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(SRC, DEST)
print(f'wrote {DEST}  ({DEST.stat().st_size} bytes)')

