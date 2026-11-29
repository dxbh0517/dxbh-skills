#!/usr/bin/env bash
# dxbh-skills installer: clone each skill repo listed in skills.json and
# symlink its skill folder into the agent skill directories.
#
# Usage:
#   ./install.sh                     install every public skill
#   ./install.sh ship council        install only the named skills
#   ./install.sh --list              list the catalog and what is installed
#   ./install.sh --update [name...]  git pull installed skill repos
#   ./install.sh --uninstall name... remove the symlinks this installer made
#
# Piped:
#   curl -fsSL https://raw.githubusercontent.com/dxbh0517/dxbh-skills/main/install.sh | bash -s -- ship
#
# Environment:
#   DXBH_SKILLS_HOME      where repos are cloned (default ~/.local/share/dxbh-skills)
#   DXBH_SKILLS_MANIFEST  skills.json path or URL (default: next to this script,
#                         else fetched from GitHub)
#   DXBH_SKILLS_GIT_BASE  clone base; a repo is cloned from <base>/<owner>/<name>
#                         (default https://github.com)
set -euo pipefail

MANIFEST_URL="https://raw.githubusercontent.com/dxbh0517/dxbh-skills/main/skills.json"
GIT_BASE="${DXBH_SKILLS_GIT_BASE:-https://github.com}"
GIT_BASE="${GIT_BASE%/}"
SKILLS_HOME="${DXBH_SKILLS_HOME:-$HOME/.local/share/dxbh-skills}"
SKILLS_HOME="${SKILLS_HOME%/}"
case "$SKILLS_HOME" in /*) ;; *) SKILLS_HOME="$PWD/$SKILLS_HOME" ;; esac
TARGETS=("$HOME/.agents/skills" "$HOME/.claude/skills" "$HOME/.cursor/skills" "$HOME/.codex/skills")

die() { echo "install.sh: $*" >&2; exit 1; }

usage() {
  cat <<'USAGE'
Usage:
  install.sh                     install every public skill
  install.sh <name>...           install only the named skills
  install.sh --list              list the catalog and what is installed
  install.sh --update [name...]  git pull installed skill repos
  install.sh --uninstall name... remove the symlinks this installer made

Environment: DXBH_SKILLS_HOME, DXBH_SKILLS_MANIFEST, DXBH_SKILLS_GIT_BASE
USAGE
}

for bin in git python3; do
  command -v "$bin" >/dev/null 2>&1 || die "$bin is required"
done

tmpdir=""
cleanup() { if [ -n "$tmpdir" ]; then rm -rf "$tmpdir"; fi; }
trap cleanup EXIT

fetch() { # url dest
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$1" -o "$2"
  elif command -v wget >/dev/null 2>&1; then
    wget -qO "$2" "$1"
  else
    die "curl or wget is needed to download $1"
  fi
}

resolve_manifest() {
  local src="${DXBH_SKILLS_MANIFEST:-}" here=""
  if [ -z "$src" ]; then
    # BASH_SOURCE is empty when the script is piped into bash.
    if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then
      here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
      [ -f "$here/skills.json" ] && src="$here/skills.json"
    fi
    [ -n "$src" ] || src="$MANIFEST_URL"
  fi
  case "$src" in
    http://*) echo "install.sh: warning: manifest fetched over plain http: $src" >&2 ;;
  esac
  case "$src" in
    http://*|https://*)
      tmpdir="$(mktemp -d)"
      fetch "$src" "$tmpdir/skills.json" || die "could not download $src"
      MANIFEST="$tmpdir/skills.json"
      ;;
    *)
      [ -f "$src" ] || die "manifest not found: $src"
      MANIFEST="$src"
      ;;
  esac
}

# Fill CAT_NAME/CAT_REPO/CAT_PATH/CAT_VIS from the manifest.
load_catalog() {
  CAT_NAME=(); CAT_REPO=(); CAT_PATH=(); CAT_VIS=()
  local name repo path vis
  while IFS=$'\t' read -r name repo path vis; do
    CAT_NAME+=("$name"); CAT_REPO+=("$repo"); CAT_PATH+=("$path"); CAT_VIS+=("$vis")
  done < <(python3 -I - "$MANIFEST" <<'PY'
import json, re, sys
try:
    with open(sys.argv[1], encoding="utf-8") as f:
        skills = json.load(f)["skills"]
except (OSError, ValueError, KeyError, TypeError) as e:
    sys.exit("install.sh: cannot read manifest: %s" % e)
safe = re.compile(r"^[A-Za-z0-9_./-]+$")
for s in skills:
    row = [s["name"], s["repo"], s["path"], s.get("visibility", "public")]
    for v in row:
        if not isinstance(v, str) or not safe.match(v) or ".." in v.split("/"):
            sys.exit("bad manifest entry: %r" % (s,))
    print("\t".join(row))
PY
  )
  [ "${#CAT_NAME[@]}" -gt 0 ] || die "no skills in $MANIFEST"
}

index_of() { # name -> prints index, returns 1 if unknown
  local i
  for i in "${!CAT_NAME[@]}"; do
    if [ "${CAT_NAME[$i]}" = "$1" ]; then echo "$i"; return 0; fi
  done
  return 1
}

checkout_of() { echo "$SKILLS_HOME/${CAT_REPO[$1]##*/}"; }

# Repos already cloned or pulled in this run (several skills may share one).
SYNCED=" "
sync_repo() { # index
  local repo="${CAT_REPO[$1]}" dir
  dir="$(checkout_of "$1")"
  case "$SYNCED" in *" $dir "*) return 0 ;; esac
  if [ -d "$dir/.git" ]; then
    echo "pull   $repo"
    git -C "$dir" pull -q --ff-only || return 1
  else
    echo "clone  $repo"
    mkdir -p "$SKILLS_HOME"
    git clone -q --depth 1 "$GIT_BASE/$repo" "$dir" || return 1
  fi
  SYNCED="$SYNCED$dir "
}

link_skill() { # index
  local name="${CAT_NAME[$1]}" src t dest old
  src="$(checkout_of "$1")/${CAT_PATH[$1]}"
  if [ ! -f "$src/SKILL.md" ]; then
    echo "skip   $name: no SKILL.md at $src" >&2
    return 1
  fi
  for t in "${TARGETS[@]}"; do
    mkdir -p "$t"
    dest="$t/$name"
    if [ -L "$dest" ]; then
      old="$(readlink "$dest")"
      if [ "$old" = "$src" ]; then
        echo "ok     $dest"
      else
        ln -sfn "$src" "$dest"
        echo "relink $dest -> $src (was $old)"
      fi
    elif [ -e "$dest" ]; then
      echo "skip   $dest: exists and is not a symlink" >&2
    else
      ln -s "$src" "$dest"
      echo "link   $dest -> $src"
    fi
  done
}

cmd_install() {
  local idx=() i name failed=0
  if [ "$#" -eq 0 ]; then
    for i in "${!CAT_NAME[@]}"; do
      if [ "${CAT_VIS[$i]}" = "public" ]; then idx+=("$i"); fi
    done
    # bash 3.2 (macOS) treats "${idx[@]}" on an empty array as unbound under set -u.
    [ "${#idx[@]}" -gt 0 ] || { echo "no public skills in $MANIFEST"; return 0; }
  else
    for name in "$@"; do
      i="$(index_of "$name")" || die "unknown skill: $name (try --list)"
      idx+=("$i")
    done
  fi
  for i in "${idx[@]}"; do
    sync_repo "$i" || { echo "fail   ${CAT_REPO[$i]}" >&2; failed=1; continue; }
    link_skill "$i" || failed=1
  done
  return "$failed"
}

cmd_list() {
  local i state dest
  printf '%-16s %-8s %-36s %s\n' NAME VIS REPO STATE
  for i in "${!CAT_NAME[@]}"; do
    state="-"
    dest="$HOME/.agents/skills/${CAT_NAME[$i]}"
    if [ -L "$dest" ]; then
      case "$(readlink "$dest")" in
        "$SKILLS_HOME"/*) state="installed" ;;
        *) state="linked elsewhere" ;;
      esac
    elif [ -e "$dest" ]; then
      state="local copy"
    fi
    printf '%-16s %-8s %-36s %s\n' "${CAT_NAME[$i]}" "${CAT_VIS[$i]}" "${CAT_REPO[$i]}" "$state"
  done
}

cmd_update() {
  local idx=() i name failed=0
  if [ "$#" -eq 0 ]; then
    for i in "${!CAT_NAME[@]}"; do
      if [ -d "$(checkout_of "$i")/.git" ]; then idx+=("$i"); fi
    done
    [ "${#idx[@]}" -gt 0 ] || { echo "nothing installed under $SKILLS_HOME"; return 0; }
  else
    for name in "$@"; do
      i="$(index_of "$name")" || die "unknown skill: $name (try --list)"
      [ -d "$(checkout_of "$i")/.git" ] || die "$name is not installed"
      idx+=("$i")
    done
  fi
  for i in "${idx[@]}"; do
    sync_repo "$i" || { echo "fail   ${CAT_REPO[$i]}" >&2; failed=1; continue; }
  done
  return "$failed"
}

cmd_uninstall() {
  [ "$#" -gt 0 ] || die "--uninstall needs at least one skill name"
  local name t dest target
  for name in "$@"; do
    case "$name" in */*|.*|"") die "bad skill name: $name" ;; esac
    for t in "${TARGETS[@]}"; do
      dest="$t/$name"
      if [ -L "$dest" ]; then
        target="$(readlink "$dest")"
        case "$target" in
          "$SKILLS_HOME"/*) rm "$dest"; echo "remove $dest" ;;
          *) echo "skip   $dest: points to $target, not into $SKILLS_HOME" >&2 ;;
        esac
      elif [ -e "$dest" ]; then
        echo "skip   $dest: not a symlink" >&2
      fi
    done
  done
  echo "Checkouts stay in $SKILLS_HOME; delete them by hand if you want."
}

main() {
  case "${1:-}" in
    -h|--help) usage; return 0 ;;
    --uninstall) shift; cmd_uninstall "$@"; return ;;
  esac
  resolve_manifest
  load_catalog
  case "${1:-}" in
    --list) cmd_list ;;
    --update) shift; cmd_update "$@" ;;
    -*) die "unknown option: $1 (see --help)" ;;
    *) cmd_install "$@" ;;
  esac
}

main "$@"
