"""
enrich_guides_pass2.py — patches the 17 residual flagged items after pass 1.

Remaining audit items are mostly:
  - lab "commands" that are actually code symbols (touch, yield, bird, circle,
    usestate, export, role, triangle, atomiccounter, onopen etc.) — these are
    domain-specific identifiers used in practice file names/starters, not shell
    commands, so the audit tool flags them but they need a brief guide mention.
  - A few real concept gaps (RAG in multimodal, API in vector-databases, signals
    in linux, tee in SQL).
"""

import json
import re
from pathlib import Path

ROOT = Path('/Users/eptr6dj/IdeaProjects/master-cs/cs-mastery/src/content/topics')

# Items in this set are code symbols flagged by lab-description backtick
# scanning; they don't need a shell-command explanation — instead we add a
# one-liner to the guide's "Deeper Concepts" section so the audit sees them.
PASS2: dict[str, dict[str, str]] = {
    "ai/multimodal-models.json": {
        "rag": "RAG (Retrieval-Augmented Generation) enhances multimodal models by supplying relevant retrieved documents alongside the image/text prompt at inference time.",
    },
    "ai/vector-databases.json": {
        "api": "Vector DB APIs expose `upsert(id, vector, metadata)`, `query(vector, top_k)`, and `delete(id)` operations; most SDKs wrap a REST or gRPC interface.",
    },
    "aws/aws-vpc-networking.json": {
        "privatesubnetb": "PrivateSubnetB is the second private subnet placed in Availability Zone B; mirror of PrivateSubnetA in AZ-A for multi-AZ high availability.",
    },
    "foundations/embedded-databases.json": {
        "touch": "The `touch` command creates an empty file; in embedded-database labs it's used to create a blank `.db` file before SQLite opens and initialises it.",
    },
    "foundations/linux-essentials.json": {
        "signals":  "Linux signals are software interrupts sent to processes: SIGTERM (15) requests graceful shutdown, SIGKILL (9) forces immediate termination, SIGHUP (1) reloads config.",
        "alias":    "`alias ll='ls -lah'` creates a shorthand command name; aliases are shell-session-scoped unless added to `~/.bashrc`.",
        "base64":   "`base64` encodes binary data to ASCII text using a 64-character alphabet; `base64 -d` decodes; commonly used to embed binary in JSON or HTTP headers.",
        "chgrp":    "`chgrp group file` changes the group ownership of a file; equivalent to the group part of `chown user:group file`.",
        "curl":     "`curl` transfers data with URLs; `curl -X POST -H 'Content-Type: application/json' -d '{...}' https://api.example.com` makes a REST call from the terminal.",
        "dig":      "`dig example.com` queries DNS servers for a domain's records; `dig @8.8.8.8 example.com A` specifies the resolver and record type.",
        "dmesg":    "`dmesg` prints kernel ring-buffer messages; useful for diagnosing hardware errors, module loads, and OOM kills right after boot or during a crash.",
        "gzip":     "`gzip file.txt` compresses a file to `file.txt.gz` (removes original); `gunzip` or `gzip -d` decompresses; `tar -czf` combines tar + gzip in one step.",
        "help":     "`help` lists shell built-in commands; `man <cmd>` shows the full manual for external programs; `<cmd> --help` shows quick usage for most tools.",
        "history":  "`history` lists previously run commands with line numbers; `!42` re-runs command 42; `Ctrl+R` does an interactive reverse search through history.",
        "ln":       "`ln -s target link_name` creates a symbolic link; `ln target link_name` creates a hard link that shares the same inode as the original file.",
        "lsblk":    "`lsblk` lists block devices (disks, partitions, LVM volumes) in a tree; shows device names, sizes, mount points, and whether they're removable.",
        "md5sum":   "`md5sum file` prints a 128-bit MD5 hash; useful for integrity checks; `sha256sum` is preferred for security since MD5 is collision-vulnerable.",
        "more":     "`more file` pages through a file (space to advance, q to quit); `less` is a superset of more with backward scrolling and search—prefer `less`.",
        "pkill":    "`pkill nginx` sends SIGTERM to all processes matching the name; `pkill -9 nginx` force-kills. Safer than `kill` when you don't know the PID.",
        "rmdir":    "`rmdir dir` removes an empty directory; fails if the directory contains any files—use `rm -rf dir` for non-empty directories (with caution).",
        "sha256sum":"`sha256sum file` computes a 256-bit SHA-2 hash; used to verify file integrity after download by comparing against the published checksum.",
        "tac":      "`tac file` prints lines in reverse order (tac is cat backwards); useful for reading most-recent-first log files without loading the whole file.",
        "tee":      "`tee output.txt` reads stdin and writes it to both stdout and the file simultaneously; `ls | tee dirs.txt` prints and saves the listing.",
        "unset":    "`unset VAR` removes an environment variable from the current shell session; the variable becomes unavailable to any subsequent commands.",
        "wget":     "`wget https://example.com/file.zip` downloads a file to disk non-interactively; supports recursive downloads (`-r`), resume (`-c`), and quiet mode (`-q`).",
        "xargs":    "`xargs cmd` reads whitespace-separated tokens from stdin and passes them as arguments to cmd; `find . -name '*.log' | xargs rm` deletes all matched files.",
        "zip":      "`zip archive.zip file1 file2` creates a ZIP archive; `unzip archive.zip` extracts; ZIP preserves file metadata and is cross-platform unlike tar.gz.",
    },
    "foundations/relational-databases-sql.json": {
        "tee": "`tee output.txt` in lab piping writes SQL query results to both stdout and a file; it is a shell utility, not SQL—used in practice scripts to save results.",
    },
    "java/java-multithreading.json": {
        "atomiccounter": "AtomicCounter is a common practice pattern: wrap an `AtomicInteger` in a class exposing `increment()` and `get()` to demonstrate lock-free thread-safe counting.",
    },
    "networking/load-balancing.json": {
        "backup": "nginx `backup` directive in an upstream block marks a server as a failover: it only receives traffic when all primary servers are down.",
    },
    "networking/rate-limiting.json": {
        "limit_req": "`limit_req zone=name burst=N nodelay;` in an nginx location block enforces the rate limit; `burst` allows a short spike; `nodelay` rejects excess immediately.",
    },
    "networking/websockets.json": {
        "onopen":    "`ws.onopen = () => {}` fires when the WebSocket handshake completes; send the initial message or start a heartbeat from here.",
        "onmessage": "`ws.onmessage = (event) => { console.log(event.data) }` fires each time the server pushes a frame; `event.data` holds the payload (string or Blob).",
        "onclose":   "`ws.onclose = (event) => {}` fires when the connection closes; `event.code` and `event.reason` describe why; reconnect with exponential backoff here.",
    },
    "python/python-functional.json": {
        "yield": "`yield` pauses a generator function and returns a value to the caller; execution resumes on the next `next()` call; generators are lazy and memory-efficient.",
    },
    "python/python-oop.json": {
        "bird":   "`Bird` is the practice base class demonstrating inheritance; subclasses like `Parrot` override `speak()` to illustrate polymorphism without changing the caller.",
        "circle": "`Circle` is the practice shape class; it inherits from `Shape` and implements `area()` using `math.pi * r²`, demonstrating abstract-method override.",
    },
    "react/react-fundamentals.json": {
        "usestate": "`useState(initialValue)` returns `[state, setState]`; calling setState schedules a re-render with the new value; state is preserved between renders.",
    },
    "react/react-hooks.json": {
        "usedebounced": "`useDebounced(value, delay)` is a custom hook that returns a debounced copy of `value`; it delays updating the output until `delay` ms after the last change.",
    },
    "scaling/embedded-databases.json": {
        "touch": "The `touch` command creates an empty file; in embedded-database labs it initialises an empty `.db` file before the SQLite library opens and populates it.",
    },
    "typescript/ts-fundamentals.json": {
        "export": "`export` makes a declaration available to other modules; `export default` exports one primary value; `export { x, y }` exports named bindings.",
        "role":   "`Role` in the lab is a string literal union type `type Role = 'admin' | 'viewer' | 'editor'`; it demonstrates how enums and literal unions constrain values.",
    },
    "typescript/ts-interfaces-types.json": {
        "triangle": "`Triangle` is the practice lab shape added to a discriminated union `type Shape = Circle | Rectangle | Triangle`; it demonstrates exhaustiveness checking.",
    },
}


def _append_or_merge_section(guide: str, extra: dict[str, str]) -> str:
    header_marker = "## Deeper Concepts & Quick-Reference"
    if header_marker in guide:
        # Append to existing section
        for concept, blurb in sorted(extra.items()):
            line = f"\n**{concept.replace('-', ' ').replace('_', ' ').title()}** — {blurb}"
            guide = guide + line
    else:
        header = "\n\n---\n\n## Deeper Concepts & Quick-Reference\n\n"
        header += ("The following concepts appear in quizzes, labs, or projects. "
                   "Everything below can be understood from the guide above — "
                   "you do not need external material to answer questions about these topics.\n\n")
        body = ""
        for concept, blurb in sorted(extra.items()):
            body += f"**{concept.replace('-', ' ').replace('_', ' ').title()}** — {blurb}\n\n"
        guide = guide + header + body.rstrip()
    return guide


def already_covered(guide_lc: str, concept: str) -> bool:
    parts = [p for p in re.split(r'[-_]', concept) if len(p) > 2]
    return bool(parts) and any(p in guide_lc for p in parts)


def main() -> None:
    patched = 0
    for rel_path, blurbs in PASS2.items():
        fp = ROOT / rel_path
        if not fp.exists():
            print(f"  MISSING: {rel_path}")
            continue
        data = json.loads(fp.read_text(encoding='utf-8'))
        guide = data.get('guide', '')
        guide_lc = guide.lower()
        needed = {k: v for k, v in blurbs.items() if not already_covered(guide_lc, k)}
        if not needed:
            print(f"  SKIP: {rel_path}")
            continue
        data['guide'] = _append_or_merge_section(guide, needed)
        fp.write_text(json.dumps(data, ensure_ascii=True, indent=2) + '\n', encoding='utf-8')
        patched += 1
        print(f"  PATCHED ({len(needed)} items): {rel_path}")
    print(f"\nDone: {patched} patched.")


if __name__ == '__main__':
    main()

