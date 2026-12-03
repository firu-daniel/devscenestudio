# shared review — ### 1. Move the run-phase and board-column enumerations out of `run.ts` into enum files under `src/shared/domain/enums/` — iteration 0

Confirmation note: `npx tsc -b`, `npx eslint src/shared/domain`, `npx prettier --check src/shared/domain` and `npx vitest run src/shared/domain/__tests__/run.test.ts` were all refused by the tool layer ("don't ask mode"), so none of them was executed. The checks below rest on reading `src/shared/domain/run.ts`, `src/shared/domain/enums/runs/run-phases.ts`, `src/shared/domain/enums/runs/board-columns.ts`, `src/shared/domain/__tests__/run.test.ts`, `eslint.config.js` (the `src/shared/domain/**/*.ts` block, regex `^(?!\./)`, `__tests__` ignored) and `.claude/context/conventions.md` `## Code shape (every layer)` / `## Where new code goes`. An `awk` length scan found no code line over 80 columns in the touched files. The only lines over 80 columns are comments, and Prettier does not wrap comments.

## Should Fix
1. **The header comment in `run.ts` now says the columns are copied here, but they are declared elsewhere** — `src/shared/domain/run.ts` (file header) — "Columns are copied from research/product-startup-research/05-harness-integration.md"
   After the move, the column literals live in `src/shared/domain/enums/runs/board-columns.ts`. What `run.ts` takes from 05 "Status → board column" is the phase-to-column **mapping** in `columnOf`. Someone looking for where the column values come from is sent to `run.ts`, which no longer declares any, and `board-columns.ts` itself has no provenance comment.
   **Fix:** Reword the comment to "The phase → column mapping in `columnOf` is copied from research/product-startup-research/05-harness-integration.md "Status → board column"." Optionally, add a one-line provenance comment above `BoardColumn` in `board-columns.ts` that cites the same section, matching `run-phases.ts`.

## Nice to Have
1. **The spread copy is no longer needed now that the test uses `Object.values`** — `src/shared/domain/__tests__/run.test.ts` (`describe("columnOf")`) — "[...Object.values(RunPhase)].sort()" and "[...Object.values(BoardColumn)].sort()"
   The spread was there to copy the old `readonly` tuples before calling `.sort()`. `Object.values(...)` already returns a new mutable array, so the copy does nothing.
   **Fix:** Write `Object.values(RunPhase).sort()` and `Object.values(BoardColumn).sort()`.
