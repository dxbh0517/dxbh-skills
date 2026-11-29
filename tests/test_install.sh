#!/usr/bin/env bash
# Plain-bash tests for install.sh. No network: skills are local bare git repos,
# HOME is a temp dir, and the manifest is a temp skills.json.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
INSTALL="$ROOT/install.sh"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

export HOME="$WORK/home"
export DXBH_SKILLS_HOME="$HOME/.local/share/dxbh-skills"
export DXBH_SKILLS_GIT_BASE="file://$WORK/remotes"
export DXBH_SKILLS_MANIFEST="$WORK/skills.json"
export GIT_AUTHOR_NAME=test GIT_AUTHOR_EMAIL=test@example.invalid
export GIT_COMMITTER_NAME=test GIT_COMMITTER_EMAIL=test@example.invalid
export GIT_CONFIG_NOSYSTEM=1
mkdir -p "$HOME"
git config --global init.defaultBranch main
git config --global advice.detachedHead false

TARGETS=(.agents .claude .cursor .codex)
pass=0
fail=0
ok() { pass=$((pass + 1)); echo "ok   - $1"; }
not_ok() { fail=$((fail + 1)); echo "FAIL - $1"; }
check() { # description, command...
  local desc="$1"; shift
  if "$@"; then ok "$desc"; else not_ok "$desc"; fi
}
fails() { ! "$@" >/dev/null 2>&1; }
no_relink() { ! grep -q relink <<<"$1" && grep -q "^ok " <<<"$1"; }
link_is() { [ -L "$1" ] && [ "$(readlink "$1")" = "$2" ]; }

make_skill_repo() { # name
  local name="$1" src="$WORK/src/skill-$1"
  mkdir -p "$src/skills/$name"
  printf -- '---\nname: %s\ndescription: test skill %s\n---\n' "$name" "$name" > "$src/skills/$name/SKILL.md"
  git -C "$src" init -q
  git -C "$src" add -A
  git -C "$src" commit -qm init
  mkdir -p "$WORK/remotes/dxbh0517"
  git clone -q --bare "$src" "$WORK/remotes/dxbh0517/skill-$name"
  git -C "$src" remote add origin "$WORK/remotes/dxbh0517/skill-$name"
}

for s in alpha beta gamma; do make_skill_repo "$s"; done
cat > "$DXBH_SKILLS_MANIFEST" <<'JSON'
{
  "$schema": "./schema/skills.schema.json",
  "skills": [
    {"name": "alpha", "repo": "dxbh0517/skill-alpha", "path": "skills/alpha", "visibility": "public"},
    {"name": "beta", "repo": "dxbh0517/skill-beta", "path": "skills/beta", "visibility": "private"},
    {"name": "gamma", "repo": "dxbh0517/skill-gamma", "path": "skills/gamma", "visibility": "public"}
  ]
}
JSON
python3 "$ROOT/tools/check_manifest.py" "$DXBH_SKILLS_MANIFEST" >/dev/null
ok "test manifest passes check_manifest.py"

CO="$DXBH_SKILLS_HOME"
# Pre-existing state: an old symlink (like today's links into a local checkout)
# and a real directory installed some other way.
mkdir -p "$HOME/.claude/skills" "$HOME/.cursor/skills/gamma" "$WORK/old/skills/alpha"
ln -s "$WORK/old/skills/alpha" "$HOME/.claude/skills/alpha"
echo keep > "$HOME/.cursor/skills/gamma/marker"

echo "# install (all public)"
out="$("$INSTALL" 2>&1)"
for t in "${TARGETS[@]}"; do
  check "alpha linked in ~/$t/skills" link_is "$HOME/$t/skills/alpha" "$CO/skill-alpha/skills/alpha"
done
for t in .agents .claude .codex; do
  check "gamma linked in ~/$t/skills" link_is "$HOME/$t/skills/gamma" "$CO/skill-gamma/skills/gamma"
done
check "old alpha symlink was repointed" grep -q "relink $HOME/.claude/skills/alpha" <<<"$out"
check "real gamma dir left alone" test -f "$HOME/.cursor/skills/gamma/marker" -a ! -L "$HOME/.cursor/skills/gamma"
check "real gamma dir reported as skip" grep -q "skip   $HOME/.cursor/skills/gamma" <<<"$out"
check "private beta not installed by default" test ! -e "$HOME/.agents/skills/beta" -a ! -d "$CO/skill-beta"

echo "# install is idempotent"
out="$("$INSTALL" 2>&1)"
check "second run reports ok, no relink" no_relink "$out"

echo "# install a named (private) skill"
"$INSTALL" beta >/dev/null
check "beta linked when named" link_is "$HOME/.claude/skills/beta" "$CO/skill-beta/skills/beta"
check "unknown skill fails" fails "$INSTALL" nope

echo "# --list"
out="$("$INSTALL" --list)"
check "--list shows alpha installed" grep -Eq '^alpha +public +dxbh0517/skill-alpha +installed' <<<"$out"
check "--list shows private beta" grep -Eq '^beta +private' <<<"$out"

echo "# --update"
src="$WORK/src/skill-alpha"
echo "v2" > "$src/skills/alpha/NEW.md"
git -C "$src" add -A && git -C "$src" commit -qm v2 && git -C "$src" push -q origin HEAD:main
"$INSTALL" --update >/dev/null
check "--update pulled the new commit" test -f "$CO/skill-alpha/skills/alpha/NEW.md"
check "skill visible through the symlink" test -f "$HOME/.agents/skills/alpha/NEW.md"
check "--update of an unknown skill fails" fails "$INSTALL" --update nope

echo "# --uninstall"
ln -sfn "$WORK/old/skills/alpha" "$HOME/.codex/skills/alpha"  # a link we did not make
"$INSTALL" --uninstall alpha gamma >/dev/null 2>&1
for t in .agents .claude .cursor; do
  check "alpha removed from ~/$t/skills" test ! -e "$HOME/$t/skills/alpha" -a ! -L "$HOME/$t/skills/alpha"
done
check "foreign alpha symlink kept" link_is "$HOME/.codex/skills/alpha" "$WORK/old/skills/alpha"
check "gamma symlinks removed" test ! -L "$HOME/.agents/skills/gamma"
check "real gamma dir survives uninstall" test -f "$HOME/.cursor/skills/gamma/marker"
check "checkout kept after uninstall" test -d "$CO/skill-alpha/.git"
check "beta untouched by uninstall" link_is "$HOME/.agents/skills/beta" "$CO/skill-beta/skills/beta"

echo "# piped (curl | bash -s -- name)"
rm -f "$HOME/.claude/skills/alpha"
bash -s -- alpha < "$INSTALL" >/dev/null
check "piped install links alpha" link_is "$HOME/.claude/skills/alpha" "$CO/skill-alpha/skills/alpha"

echo "# a missing repo does not stop later skills"
FH="$WORK/failhome"; mkdir -p "$FH"
cat > "$WORK/fail.json" <<'JSON'
{
  "skills": [
    {"name": "alpha", "repo": "dxbh0517/skill-alpha", "path": "skills/alpha"},
    {"name": "ghost", "repo": "dxbh0517/skill-ghost", "path": "skills/ghost"},
    {"name": "gamma", "repo": "dxbh0517/skill-gamma", "path": "skills/gamma"}
  ]
}
JSON
rc=0
out="$(HOME="$FH" DXBH_SKILLS_HOME="$FH/co" DXBH_SKILLS_MANIFEST="$WORK/fail.json" "$INSTALL" 2>&1)" || rc=$?
check "install exits non-zero when a repo is missing" test "$rc" -ne 0
check "missing repo reported as fail" grep -q "^fail   dxbh0517/skill-ghost" <<<"$out"
check "skill before the missing repo installed" link_is "$FH/.agents/skills/alpha" "$FH/co/skill-alpha/skills/alpha"
check "skill after the missing repo installed" link_is "$FH/.agents/skills/gamma" "$FH/co/skill-gamma/skills/gamma"

echo
echo "$pass passed, $fail failed"
[ "$fail" -eq 0 ]
