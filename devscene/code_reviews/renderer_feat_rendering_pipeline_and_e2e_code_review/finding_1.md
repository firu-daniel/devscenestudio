### 1. Two fixture source comments cite plan task numbers ("Task 9's", "Task 10's") instead of the spec files they mean

**File:** `src/renderer/studio/fixtures/busy-board.ts` (the comment above `function issueBody`) — "Task 9's Playwright spec asserts all three."
**File:** `src/renderer/studio/fixtures/xss-corpus.ts` (header comment) — "played by Task 10's Playwright spec"

Both are durable code comments. "Task 9" and "Task 10" are numbers from this branch's story plan (`devscene/story_plans/renderer_feat_rendering_pipeline_and_e2e_story_plan.md`), which is a run artifact. The numbers mean nothing outside this run, and the next branch's plan will reuse them for unrelated work. Someone editing `issueBody` later, for example to drop the inline code span, cannot tell from the comment which spec depends on the body's shape. They then either break `tests/e2e/browser/screens.spec.ts`, which asserts `strong`, `code` and an `https:` link inside `run-detail-issue-body`, or have to search for it. Both comments should name the spec file directly.

**Fix:** replace each task reference with the repo-relative spec path. No logic changes.

In `src/renderer/studio/fixtures/busy-board.ts`, replace the two-line comment above `function issueBody(n: number): string {` with:

```ts
// The logged run's Issue body must carry a `strong`, an `https:` link and inline `code`:
// tests/e2e/browser/screens.spec.ts asserts all three.
```

In `src/renderer/studio/fixtures/xss-corpus.ts`, change the first line of the header comment from

```ts
// The 05 §7 corpus scenario, played by Task 10's Playwright spec: one run per corpus row and
```

to

```ts
// The 05 §7 corpus scenario, played by tests/e2e/browser/xss-corpus.spec.ts: one run per corpus row and
```

Then re-wrap that comment paragraph to the file's line width if Prettier asks for it. Prettier leaves comment text alone, so the re-wrap is manual and optional. This fix changes no test file, so it runs no test.

**Deviations from plan:**
- Evidence downgrade: whole-tree typecheck `bash devscene-scripts/typecheck.sh` (configured `commands.typecheck`) ended `FAIL: typecheck (exit 1)`. `tsc -b` and `prettier --check .` passed. The one failing check was `eslint . --max-warnings 0`: `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` 82:23 `@typescript-eslint/no-base-to-string` on `renderMarkdown(payload)`. That is outside this change: this fix edits only comment text in `busy-board.ts` and `xss-corpus.ts` and does not touch that test file or anything it imports. The Run gates phase's whole-tree typecheck run will check it.
