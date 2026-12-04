### 1. Exclude root dot-paths except `.github/` from the Prettier check in `.prettierignore`

**File:** `.prettierignore` — the block opening "# DevScene harness: generated and rewritten by `devscene init`" and ending with the line `.github/workflows/devscene-*.yml` (the last line of the file).

**Failing test:** none — typecheck (the formatter check)

**Failure** (from the round-1 log as recorded in this plan's index; ANSI colour codes stripped, absolute paths rewritten to repo-relative form):

```
[error] Unable to read file ".bash_profile":
[error] EACCES: permission denied, open '.bash_profile'
...
[error] Unable to read file ".zshrc":
[error] EACCES: permission denied, open '.zshrc'
All matched files use Prettier code style!
FAIL: typecheck (exit 2)
== run-test-suite.sh: gate typecheck exited 2 ==
```

The same `Unable to read file` / `EACCES` pair is reported for each of: `.bash_profile`, `.bashrc`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.profile`, `.ripgreprc`, `.vscode`, `.zprofile`, `.zshrc`.

**Diagnosis.** Class: first observed in round 1 (no earlier log). `devscene-scripts/typecheck.sh` runs `npm run check` and then `npm run format` (`prettier --check .`), and the gate's status becomes the formatter's when the check passed. `tsc -b` and ESLint printed no diagnostic. `prettier --check .` walks the repository root, where the run's sandbox has placed eleven untracked root dot-paths as `/dev/null` character devices (`nobody:nogroup`, `1, 3`). Prettier is refused when opening them and exits 2, even though every file it could read is formatted. `.prettierignore` holds no pattern covering root dot-paths other than `.claude/`, so nothing stops Prettier from reaching them.

Effect of the authorised patterns on tracked files, checked against `git ls-files`:
- The tracked root dot-paths are `.gitattributes`, `.gitignore`, `.npmrc`, `.prettierignore`, `.claude/` and `.github/`. Prettier has no parser for the first four, so `prettier --check .` never checked them, and excluding them changes nothing. `.claude/` is already ignored.
- `!/.github/` re-includes `.github/`, so `checks.yml`, `linux-packaging.yml` and `publish-main.yml` stay under the check. The `devscene-*.yml` workflows stay excluded by their existing line.

**Authorised by:** devscene/clarifications/fixture_event_player_and_browser_mode_scenarios_300_card_bus/answer_1.md — "(a) Authorised: the typecheck gate's formatter failure on the sandbox-masked root dot-paths (EACCES on .bash_profile … .zshrc). Change .prettierignore on this branch to ignore every root dot-path except .github/, by adding these two lines under the "DevScene harness" block:"

**Fix:**
- [ ] In `.prettierignore`, add these two lines, in this order, at the end of the "DevScene harness" block, directly after the line `.github/workflows/devscene-*.yml`:

  ```
  /.*
  !/.github/
  ```

- [ ] Change nothing else. Leave `devscene-scripts/typecheck.sh` alone, and leave the `format` script in `package.json` (`prettier --check .`) alone, as the authorising answer requires. Leave every existing `.prettierignore` line as it is.
