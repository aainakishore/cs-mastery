"""Shared helpers for per-folder practice generators.

Every folder generator under scripts/practice_gen/ imports these utilities
and exports a single `generate(topic_id, title, summary)` function that
returns a `PracticeJson` dict in the exact shape the runtime grader in
src/content/practice.ts compiles.

Schema (mirrors src/content/schema.ts):

    PracticeJson = { intro: str, labs: [LabJson, ...] }

    LabJson = {
        id, title, description,
        setup?: { scratchDir, files: { name: content, ... } },
        challenges: [ChallengeJson, ...],
    }

    ChallengeJson = {
        id, prompt,
        hint?: str,
        expectCommand?: str | [str, ...],      # regex source(s)
        expectOutput?:  str | [str, ...],
        expectFs?:      FsCheck,               # declarative DSL
        reward?: int,
    }

    FsCheck (discriminated union — see schema.ts):
        cwd, fileExists, fileMissing, dirExists, dirMissing,
        fileContent (regex), filePerms, fileOwner,
        envHas, envMissing, and, or, not.

The helpers below are tiny constructors so each folder generator stays
readable instead of writing nested dict literals everywhere.
"""
from __future__ import annotations
from typing import Any


# ---------------------------------------------------------------------------
# FsCheck constructors
# ---------------------------------------------------------------------------
def cwd(path: str) -> dict:        return {"kind": "cwd",        "path": path}
def file_exists(path: str) -> dict: return {"kind": "fileExists", "path": path}
def file_missing(path: str) -> dict: return {"kind": "fileMissing", "path": path}
def dir_exists(path: str) -> dict:  return {"kind": "dirExists",  "path": path}
def dir_missing(path: str) -> dict: return {"kind": "dirMissing", "path": path}
def file_content(path: str, matches: str, flags: str | None = None) -> dict:
    out: dict[str, Any] = {"kind": "fileContent", "path": path, "matches": matches}
    if flags: out["flags"] = flags
    return out
def file_perms(path: str, perms: str) -> dict: return {"kind": "filePerms", "path": path, "perms": perms}
def file_owner(path: str, owner: str) -> dict: return {"kind": "fileOwner", "path": path, "owner": owner}
def env_has(name: str) -> dict:    return {"kind": "envHas",     "name": name}
def env_missing(name: str) -> dict: return {"kind": "envMissing", "name": name}
def fs_and(*checks: dict) -> dict: return {"kind": "and", "checks": list(checks)}
def fs_or(*checks: dict) -> dict:  return {"kind": "or",  "checks": list(checks)}
def fs_not(check: dict) -> dict:   return {"kind": "not", "check": check}


# ---------------------------------------------------------------------------
# Challenge / Lab / Practice constructors
# ---------------------------------------------------------------------------
def challenge(
    cid: str,
    prompt: str,
    *,
    hint: str | None = None,
    expect_command: str | list[str] | None = None,
    expect_output: str | list[str] | None = None,
    expect_fs: dict | None = None,
    reward: int | None = None,
) -> dict:
    """Build a single challenge dict.  At least one expectCommand /
    expectOutput / expectFs must be provided — the runtime grader rejects
    a challenge that defines no checks."""
    if expect_command is None and expect_output is None and expect_fs is None:
        raise ValueError(f"challenge {cid!r} has no checks")
    out: dict[str, Any] = {"id": cid, "prompt": prompt}
    if hint:           out["hint"] = hint
    if expect_command: out["expectCommand"] = expect_command
    if expect_output:  out["expectOutput"]  = expect_output
    if expect_fs:      out["expectFs"]      = expect_fs
    if reward:         out["reward"]        = reward
    return out


def lab(
    lab_id: str,
    title: str,
    description: str,
    challenges: list[dict],
    *,
    scratch_dir: str | None = None,
    files: dict[str, str] | None = None,
) -> dict:
    """Build one lab.  setup is auto-attached when scratch_dir is provided."""
    out: dict[str, Any] = {"id": lab_id, "title": title, "description": description}
    if scratch_dir is not None:
        out["setup"] = {"scratchDir": scratch_dir, "files": files or {}}
    out["challenges"] = challenges
    return out


def practice(intro: str, labs: list[dict]) -> dict:
    """Build the top-level practice block."""
    return {"intro": intro, "labs": labs}

