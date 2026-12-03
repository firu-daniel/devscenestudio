## Untracked sandbox-created files appear in the run's working tree mid-run
- **category:** silent-failure
- **evidence:** the Phase A `committer` (mode `task`, commit b3c9b1e) returned that `git status --short` still listed untracked paths after its commit — `.bashrc`, `.bash_profile`, `.profile`, `.zshrc`, `.zprofile`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.ripgreprc`, `.vscode`, `devscene/.mcp.json` and `.claude/` entries (`agents`, `commands`, `hooks`, `skills`, `workflows`, `routines`, `output-styles`, `launch.json`, `loop.md`, `scheduled_tasks.json`) — none present in the session-start git status, all matching the sandbox's protected-path list. The Task 1 `layer-implementer` return reported the same untracked dotfiles and `.claude/*` entries.
- **cost this run:** the working tree was not clean at the Phase-A checkpoint or at "branch ready for review"; the committer excluded the paths by hand.
- **hypothesis:** the command sandbox materialises placeholder files for its deny-listed paths inside the checkout.

## Vitest GitHub reporter fails with EROFS writing the CI step summary
- **category:** tooling-gap
- **evidence:** the Task 1 `layer-implementer` ran `bash devscene-scripts/test.sh src/shared/domain/__tests__/run.test.ts` (1 file, 12 tests passed) and reported that Vitest's GitHub reporter also printed an `EROFS` error — the sandbox refused its write of the CI step summary outside the run copy.
- **cost this run:** none to the verdict; an error line in every unit-level test run's output that an agent has to judge as benign.

## branch-reviewer's gate run refused by the permission mode
- **category:** tooling-gap
- **evidence:** the Phase B `branch-reviewer` return stated that its attempt to run `tsc -b`, ESLint and the Prettier check was denied by the permission mode, so the review was produced without gate results and left them to Phase G.
- **cost this run:** the end-of-branch review carried no gate evidence; Prettier formatting was not checked by any step of the run (the Task 1 implementer also reported `npm run format` not run, as it is outside the configured typecheck).
