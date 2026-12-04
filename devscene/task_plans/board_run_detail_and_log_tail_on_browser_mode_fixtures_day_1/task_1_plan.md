### Task 1 — `Result`, `Run.issue`, `RunDetail` and `StudioApi.getRunDetail`

**Goal:** Give `src/shared` the first fallible verb. That means the hand-written `Result` type with `ok` / `err` (07 §3.4 "Result"), the `Run.issue` link to the Issue a run was started from, the `RunDetail` DTO with its closed error codes, and `getRunDetail(repo, branch)` on `StudioApi`.

**Where this layer stops.** This task declares types, the two `Result` constructors and one contract member. It implements no `StudioApi`. Each implementer is a later task: the fixture scenarios' `Run` literals (**Task 4**), the fixture adapter's `getRunDetail` and the `StudioApi` fakes in `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/__tests__/ipc.test.ts` (**Task 5**), `src/renderer/__tests__/App.test.tsx`'s fake (**Task 14**) and the preload stub (**Task 16**). Until those land the whole-tree typecheck is red in those files. That is accepted (`.claude/context/conventions.md` `## Cross-layer flow`, "Creation order for a new verb"), and this task's reviewer checks the contract change, not the red implementers (`.claude/context/shared.md` `## Adding a verb`). No channel, TypeBox schema, main handler or `tests/contract/` check is added. The task prompt keeps `src/main`, IPC handlers and `tests/contract/` out of this item, and they are Day 2's.

### Targets

- `src/shared/domain/result.ts` (new)
- `src/shared/domain/__tests__/result.test.ts` (new)
- `src/shared/domain/run.ts`
- `src/shared/domain/run-detail.ts` (new)
- `src/shared/domain/enums/runs/run-detail-error-codes.ts` (new)
- `src/shared/contract/studio-api.ts`

**Work:**

- [ ] `result.ts`: export `type Result<T, E> = { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E }`, `function ok<T>(value: T): Result<T, never>` and `function err<E>(error: E): Result<never, E>`. Hand-written, no library, about 15 lines, with a header comment citing 07 §3.4 "Result" (expected failures cross IPC as values; `invoke` loses thrown error fields). Imports nothing.
- [ ] `result.test.ts`: `ok(v)` yields `{ ok: true, value: v }`, `err(e)` yields `{ ok: false, error: e }`. Narrowing on `ok` reaches `value` / `error` (a type-level assertion through a `switch` or `if`). Literal inputs only, no mocks (`.claude/context/shared.md` `## Done`).
- [ ] `run.ts`: add `readonly issue: number | null` to `Run`. It is the number of the Issue the run was started from, `null` for a run started from a free-text prompt. The comment cites 07 §6 (the harness ask for this field) and states that Studio's type does not wait for the harness to report it. `columnOf` is unchanged.
- [ ] `run-detail-error-codes.ts` and `run-detail.ts`: per the ledger rule (`devscene/lessons.md` `## Code shape`), declare `RunDetailErrorCode = { NotFound: "not_found", NotImplemented: "not_implemented" } as const` with its same-named union type, in its own file. In `run-detail.ts` (imports `./run`, `./issue`, `./enums/runs/run-detail-error-codes` only), declare `interface RunDetail { readonly run: Run; readonly issue: Issue | null }` and `interface RunDetailError { readonly code: RunDetailErrorCode; readonly message: string }`. A comment says `RunDetail` is, for now, the run plus its linked Issue.
- [ ] `studio-api.ts`: add `readonly getRunDetail: (repo: RepoId, branch: string) => Promise<Result<RunDetail, RunDetailError>>`, with `import type` from `../domain/result` and `../domain/run-detail`. Its comment says it is the first verb that can fail, so it returns a `Result` rather than throwing, and that its reads land in TanStack Query, never in the board store (07 §3.5).

**Verification:**

- `src/shared/domain/__tests__/result.test.ts` passes.
- `src/shared/domain/__tests__/run.test.ts` is untouched and its `columnOf({ phase })` calls still type-check (a `Pick<Run, "phase">` needs no `issue`).
- Every `domain/` file imports only `./`-relative domain modules, and `studio-api.ts` imports only `../domain/*` and `./studio-live` (lint `no-restricted-imports` blocks in `eslint.config.js`). Every new interface property is `readonly`.
- The typecheck's remaining errors name only `Run` literals under `src/renderer/studio/fixtures/` (Task 4), `src/renderer/studio/fixture.ts`, `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/__tests__/ipc.test.ts` (Task 5), `src/renderer/__tests__/App.test.tsx` (Task 14) and `src/preload/preload.ts` (Task 16), which are the implementers those tasks fix.

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck. Ran `bash devscene-scripts/typecheck.sh` from the repo root; verdict `FAIL: typecheck (exit 2)` (Prettier check inside it passed). Every `tsc -b` error is a plan-accepted red implementer outside `src/shared`: TS1360 `getRunDetail` missing in `src/preload/preload.ts` (Task 16); TS2345 `getRunDetail` missing in `src/renderer/__tests__/App.test.tsx` (Task 14); TS2741 `getRunDetail` missing in `src/renderer/studio/__tests__/ipc.test.ts`, `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/fixture.ts` (Task 5); TS2741 `issue` missing on `Run` literals in `src/renderer/studio/fixtures/busy-board.ts`, `parked-run.ts` (three) and `reconnecting.ts` (three) (Task 4). No error names a file under `src/shared`. The Run gates phase's whole-tree typecheck verifies it once Tasks 4, 5, 14 and 16 land.
- Evidence downgrade, lint. `npm run check` is `tsc -b && eslint .`, so ESLint did not run after `tsc -b` failed; the `no-restricted-imports` and `readonly` bullet rests on reading the new files (`domain/` files import only `./`-relative domain modules; `studio-api.ts` imports only `../domain/*` and `./studio-live`; every new property is `readonly`). The Run gates phase's `npm run check` verifies it.
