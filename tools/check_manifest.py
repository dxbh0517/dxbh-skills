#!/usr/bin/env python3
"""Validate skills.json against schema/skills.schema.json by hand (stdlib only).

Usage: python3 tools/check_manifest.py [path/to/skills.json]
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
REPO_RE = re.compile(r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+$")
PATH_RE = re.compile(r"^[A-Za-z0-9_.-]+(/[A-Za-z0-9_.-]+)*$")
SKILL_KEYS = {"name", "repo", "path", "visibility"}
VISIBILITY = {"public", "private"}


def check(data):
    errors = []
    if not isinstance(data, dict):
        return ["top level must be an object"]
    extra = set(data) - {"$schema", "skills"}
    if extra:
        errors.append(f"unknown top-level keys: {sorted(extra)}")
    if "$schema" in data and not isinstance(data["$schema"], str):
        errors.append("$schema must be a string")
    skills = data.get("skills")
    if not isinstance(skills, list) or not skills:
        errors.append("skills must be a non-empty array")
        return errors
    seen = set()
    for i, s in enumerate(skills):
        where = f"skills[{i}]"
        if not isinstance(s, dict):
            errors.append(f"{where}: must be an object")
            continue
        missing = SKILL_KEYS - set(s)
        if missing:
            errors.append(f"{where}: missing {sorted(missing)}")
        extra = set(s) - SKILL_KEYS
        if extra:
            errors.append(f"{where}: unknown keys {sorted(extra)}")
        for key, rx in (("name", NAME_RE), ("repo", REPO_RE), ("path", PATH_RE)):
            v = s.get(key)
            if key in s and (not isinstance(v, str) or not rx.match(v)):
                errors.append(f"{where}.{key}: invalid value {v!r}")
        if "path" in s and isinstance(s["path"], str) and ".." in s["path"].split("/"):
            errors.append(f"{where}.path: must not contain '..'")
        if "visibility" in s and s["visibility"] not in VISIBILITY:
            errors.append(f"{where}.visibility: must be one of {sorted(VISIBILITY)}")
        name = s.get("name")
        if isinstance(name, str):
            if name in seen:
                errors.append(f"{where}.name: duplicate {name!r}")
            seen.add(name)
    return errors


def main(argv):
    path = Path(argv[1]) if len(argv) > 1 else ROOT / "skills.json"
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        print(f"FAIL {path}: {e}", file=sys.stderr)
        return 1
    errors = check(data)
    for e in errors:
        print(f"FAIL {path}: {e}", file=sys.stderr)
    if errors:
        return 1
    print(f"ok {path}: {len(data['skills'])} skills")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
