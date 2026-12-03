### Task 3 — Keep the preload satisfying `StudioApi` with no-op `on*` subscriptions and a no-op `setVisible`

**Goal:** Keep `src/preload/preload.ts` typechecking against the widened `StudioApi` until Day 2 replaces it with the real IPC-backed preload. The exposed `studioApi` object gains `onRunsUpdated`, `onIssuesUpdated` and `onLogLines`, each returning a no-op `Unsubscribe` and never calling its callback, plus a no-op `setVisible`. The Electron window still opens. This is the **catch-all** task (`general`, the `layers[]` row whose `path` is `"."`), and it ships last: it is the last implementer of `StudioApi`, so the whole-tree typecheck turns green here.

**Depends on:** Task 1 and Task 2.

- **Task 1** declares the contract this task satisfies, in `src/shared/contract/studio-api.ts`, with `Unsubscribe` declared in `src/shared/contract/studio-live.ts` as `() => void`:
  - `readonly onRunsUpdated: (repo: RepoId, cb: (event: RunsEvent) => void) => Unsubscribe`
  - `readonly onIssuesUpdated: (repo: RepoId, cb: (event: IssuesEvent) => void) => Unsubscribe`
  - `readonly onLogLines: (repo: RepoId, branch: string, cb: (lines: readonly LogLine[]) => void) => Unsubscribe`
  - `readonly setVisible: (visible: boolean) => void`
- **Task 2** makes `src/renderer` compile against that contract. After this task, no `StudioApi` implementer is left red.

**Where this task stops.** This task adds no IPC. Everything below is Day 2's, per the task prompt's out-of-scope line, which the story index `## Context` quotes:

- no `ipcRenderer`;
- no `channels.ts` import;
- no `hello`;
- no `src/preload/api.ts` / `makeStudioApi`.

The preload still exposes named, read-only capabilities only (`.claude/context/conventions.md` → `## The general layer`, **Preload**). The no-op functions are not IPC-reachable verbs, so the "When verbs arrive, `src/preload/api.ts` …" shape is not triggered yet.

**How this task's implementer reads the conventions.** The catch-all layer has no single neighbouring layer. Read `.claude/context/conventions.md` → `## The general layer` (**Preload**) for the preload's own rules, and `.claude/context/shared.md` for the contract this file `satisfies`.

### Targets

- `src/preload/preload.ts` — the four members on `studioApi`.

**Work:**

- [ ] **`preload.ts`:** add `import type { Unsubscribe } from "../shared/contract/studio-live";` and a module-level `const unsubscribeNothing: Unsubscribe = () => {};`. Extend the `studioApi` literal, still ending in `satisfies StudioApi`:

  ```ts
  onRunsUpdated: () => unsubscribeNothing,
  onIssuesUpdated: () => unsubscribeNothing,
  onLogLines: () => unsubscribeNothing,
  setVisible: () => {},
  ```

  Omit the unused parameters. Keep `versions: Object.freeze({...})` and the single `contextBridge.exposeInMainWorld("studio", studioApi)` call unchanged.
- [ ] **One comment above the new members.** They subscribe to nothing and never call back, so nothing pretends to have data; Day 2 replaces them with `ipcRenderer`-backed subscriptions through `channels.ts` (07 §2 row 13).

**Verification:**

- `bash devscene-scripts/typecheck.sh`, whole tree: it passes with no error. That is `tsc -b` across every project, then `eslint . --max-warnings 0`. This is the story's "tree left red" risk guard: with Tasks 1–3 landed, every `StudioApi` implementer satisfies the contract, and ESLint now covers Task 1's and Task 2's files too.
- `grep -n "ipcRenderer\|cb(" src/preload/preload.ts` finds nothing: no IPC, and no callback is ever called.
- The owner-run check that `npm start` still opens the window is listed under the story index's `Manual setup required:` and is not run by this task.
- **Deviations from plan:** The `grep -n "ipcRenderer\|cb(" src/preload/preload.ts` check cannot find nothing as written: it matches two comment lines, the pre-existing header comment ("never ipcRenderer or Node APIs") and the Day 2 comment this task's Work bullet requires ("ipcRenderer-backed subscriptions"). It matches no code line and no `cb(`, so there is no IPC and no callback call; the check is met on those terms, not on an empty result.
