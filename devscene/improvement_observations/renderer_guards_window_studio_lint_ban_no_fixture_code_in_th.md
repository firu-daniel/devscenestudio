## Finding 1 closed without a fix: the write to the conventions document was refused
- **category:** tooling-gap
- **evidence:** commit `8191611`, unit token `Finding 1`. The cause recorded on the commit: "tool-layer guard refused the Edit writes to .claude/context/conventions.md twice and no permission profile entry can lift it". The diagnosis is in the `## Disposition` section of `devscene/code_reviews/renderer_guards_window_studio_lint_ban_no_fixture_code_in_th_code_review/finding_1.md`.
- **cost this run:** the unit was closed without a fix. The Should Fix documentation update to `.claude/context/conventions.md` is left for an operator to apply by hand.

## The branch-reviewer's Pass 0 grep sweep did not run because its sweep-list regexes are an unfilled stub
- **category:** tooling-gap
- **evidence:** the Phase B `branch-reviewer` return (dispatch #2) said: "Grep sweep not run: that half of Pass 0 was disabled because this agent's sweep-list regexes are an unfilled stub." The committed code-review index `devscene/code_reviews/renderer_guards_window_studio_lint_ban_no_fixture_code_in_th_code_review.md` → `## Context` → "Not run, or not applicable" records the same.
- **cost this run:** the Phase B review ran without its grep sweep. Only the new-export caller check half of Pass 0 ran.

## The skeptic-reviewer could not run the build wrapper because Bash was refused
- **category:** tooling-gap
- **evidence:** the Phase C2 `skeptic-reviewer` return (dispatch #7) said: "I could not run the build wrapper to confirm both directions of the check, because Bash was refused in this mode. Those conclusions rest on reading the code."
- **cost this run:** the skeptic review checked the fixture-marker check's two directions by reading the code only, not by running the build.
