#!/usr/bin/env bash
# Builds both renderer modes and runs every direction of the fixture-marker
# check (scripts/check-fixture-marker.mjs; 07 §2 row 14), so an agent can
# exercise it with one plain invocation under the run's permission profile.
# Takes no arguments and prints exactly one verdict line.

# Deliberately no `-e`: the script must outlive a failing step to print its verdict.
set -uo pipefail

# Anchor to the repository root from this script's own location, never the
# caller's directory (the same resolution as test.sh).
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root=""
candidate="$(CDPATH= cd -P -- "$script_dir" 2>/dev/null && pwd -P)"
while [ -n "$candidate" ]; do
  if [ -f "$candidate/devscene.config.json" ] && [ "$(git -C "$candidate" rev-parse --show-toplevel 2>/dev/null)" = "$candidate" ]; then
    repo_root="$candidate"
    break
  fi
  [ "$candidate" != / ] || break
  candidate="${candidate%/*}"
  [ -n "$candidate" ] || candidate=/
done
if [ -z "$repo_root" ]; then
  repo_root="$(git -C "$script_dir" rev-parse --show-toplevel 2>/dev/null)"
fi
if [ -z "$repo_root" ] || ! cd "$repo_root"; then
  echo "fixture-marker-check: could not resolve a repository root from '${script_dir}'" >&2
  exit 1
fi

fail() {
  echo "FAIL: fixture-marker-check ($1)"
  exit 1
}

# step <name> <expected exit> <command...>
step() {
  local name="$1" expected="$2"
  shift 2
  "$@"
  local status=$?
  [ "$status" -eq "$expected" ] || fail "$name: exit $status, expected $expected"
}

step "electron build" 0 npm run build
step "dist/renderer has no marker" 0 node scripts/check-fixture-marker.mjs dist/renderer
step "browser build" 0 npm run build:browser
step "plain check fails on dist/browser" 1 node scripts/check-fixture-marker.mjs dist/browser
step "marker present in dist/browser" 0 node scripts/check-fixture-marker.mjs --expect-present dist/browser

echo "PASS: fixture-marker-check"
exit 0
