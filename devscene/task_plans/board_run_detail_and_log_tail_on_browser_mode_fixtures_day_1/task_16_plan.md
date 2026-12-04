### Task 16 — Preload: `getRunDetail` stub returning `err` until Day 2

**Goal:** Keep the preload satisfying `StudioApi` after Task 1 added `getRunDetail`. Add a stub that returns `err` with "not implemented until Day 2", as the task prompt decides. This closes the whole-tree typecheck that has been red since Task 1.

**Depends on:** **Task 1**:

- `StudioApi.getRunDetail: (repo: RepoId, branch: string) => Promise<Result<RunDetail, RunDetailError>>`;
- `err` from `src/shared/domain/result.ts`;
- `RunDetailErrorCode.NotImplemented = "not_implemented"` from `src/shared/domain/enums/runs/run-detail-error-codes.ts`.

This is the catch-all task and ships last, because it is the last implementer of the contract the earlier tasks built against (`.claude/context/conventions.md` `## Cross-layer flow`, "Creation order for a new verb").

**Where this layer stops.** No `ipcRenderer`, no channel, no `src/preload/api.ts`. The real preload with `makeStudioApi({ invoke, on, off })` and the main handler are Day 2's, which the task prompt keeps out of this item. The rendered app shows this `err` through the detail screen's error state (Task 11) when run in Electron.

### Targets

- `src/preload/preload.ts`

**Work:**

- [ ] `preload.ts`: add `getRunDetail: () => Promise.resolve(err({ code: RunDetailErrorCode.NotImplemented, message: "getRunDetail is not implemented until Day 2." }))` to the `studioApi` literal. Import `err` and `RunDetailErrorCode` from `../shared/domain/...`. They are bundled by esbuild into the one CommonJS file, which `.claude/context/conventions.md` `## The general layer` allows. Extend the existing "Day 2 replaces them" comment to name this member. The literal still `satisfies StudioApi`, exposes nothing else, and the `versions` freeze is unchanged.

**Verification:**

- The whole-tree typecheck passes with no remaining error from Task 1's contract change.
- `preload.ts` still imports only `electron` and `src/shared` modules, and exposes exactly one object through `contextBridge.exposeInMainWorld("studio", …)`.

**Deviations from plan:**

- Evidence downgrade — whole-tree typecheck failed outside this unit's change. Command run as written from the repo root: `bash devscene-scripts/typecheck.sh`. Verdict line: `FAIL: typecheck (exit 1)`. `tsc -b` passed: it printed no error and the script went on to ESLint, so Task 1's contract change no longer leaves a type error. The one failing check is ESLint `@typescript-eslint/switch-exhaustiveness-check` at `src/renderer/features/board/ConnectionStatus.tsx` 8:11 (`tone`): "Switch is not exhaustive. Cases not matched: "connecting" | undefined". It is outside this change because that file is in the `renderer` layer, was last touched by commit `e0051f4` (Task 13), and does not import `src/preload`. This unit edited only `src/preload/preload.ts`. Prettier `--check` passed. The Run gates phase's whole-tree `bash devscene-scripts/typecheck.sh` run checks it again.
