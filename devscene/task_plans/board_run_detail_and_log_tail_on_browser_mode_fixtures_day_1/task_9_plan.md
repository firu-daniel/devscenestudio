### Task 9 — `useLogTail` with per-frame rendering, and the renderer perf hooks on `window.__perf`

**Goal:** Feed a log tail from `onLogLines`. One `LogRing` per mounted tail, lines ingested on arrival, React re-rendered at most once per animation frame through the ring's version counter (07 §2 rows 6–7, §3.5; `.claude/context/renderer.md` `## State`). Also add the renderer's two perf hooks from 07 §4.1 step 10: the `board-populated` mark and a log-tail frame counter on `window.__perf`, with no IPC channel.

**Depends on:** **Task 2**, `src/shared/domain/log-ring.ts`:

- `class LogRing<T extends { readonly seq: number }>` with `constructor(capacity = LOG_RING_CAPACITY)` (10 000);
- `push(items: readonly T[])`, which appends in order, drops non-increasing `seq` and evicts the oldest;
- getters `size` and `version` (+1 per push that appended);
- `at(index)`, 0 = oldest.

This hook instantiates it as `LogRing<LogLine>`.

**Where this layer stops.** The hook owns the subscription, the ring and the frame scheduling. Rendering rows, virtualisation, the follow toggle and `skipped` markers are **Task 10's** `LogTail`. `markBoardPopulated()` is created here (this is the first task to create `src/renderer/state/perf.ts`, placed in `src/renderer/state/` beside its main writer `use-log-tail.ts` because `.claude/context/renderer.md` `## Layout and naming` allows no new top-level renderer module, and `features/board` may import from `state/`) but called by **Task 13's** `BoardScreen`. This task does not call it.

### Targets

- `src/renderer/state/perf.ts` (new)
- `src/renderer/global.d.ts`
- `src/renderer/state/use-log-tail.ts` (new)
- `src/renderer/state/__tests__/use-log-tail.test.ts` (new)

**Work:**

- [ ] `state/perf.ts`: `markBoardPopulated(): void` calls `performance.mark("board-populated")` only when `performance.getEntriesByName("board-populated", "mark")` is empty. That keeps it once per page with no module state. `countLogTailFrame(): void` does `(window.__perf ??= { logTailFrames: 0 }).logTailFrames += 1`. A header comment cites 07 §4.1 step 10: read by Playwright through `page.evaluate`, no `perf:mark` IPC channel.
- [ ] `global.d.ts`: add `__perf?: { logTailFrames: number }` to `Window`, with a comment naming `src/renderer/state/perf.ts` as its only writer. The existing `studio` declaration is unchanged.
- [ ] `use-log-tail.ts`, `useLogTail(repo: RepoId, branch: string): { ring: LogRing<LogLine>; version: number }`:
  - an effect keyed on `repo` and `branch` creates a **new, empty** `LogRing<LogLine>` and subscribes `getStudio().onLogLines(repo, branch, lines => …)`;
  - each batch is pushed into the ring immediately; if no frame is pending, one is requested with `requestAnimationFrame`, whose callback sets React state to `ring.version` and calls `countLogTailFrame()`;
  - cleanup unsubscribes, cancels a pending frame and drops the ring.
  - So any number of batches between two frames cause one re-render, and nothing renders while the page is hidden (rAF stops, 07 §2 row 8).
- [ ] `use-log-tail.test.ts`, `renderHook` with a fake `StudioApi` installed via `installStudio(fake)`, whose `onLogLines` captures the callback and returns a spy unsubscribe, and `requestAnimationFrame` driven by Vitest fake timers. Cases:
  - subscribes with `repo` and `branch`;
  - three batches before a frame give one render, `ring.size` equal to the lines pushed, and `window.__perf.logTailFrames` up by exactly 1;
  - a batch after the frame schedules another;
  - a `skipped` line is held in the ring;
  - changing `branch` unsubscribes the old one and starts an empty ring;
  - unmount unsubscribes and cancels a pending frame.
  - Reset `window.__perf` in `afterEach`.

**Verification:**

- `src/renderer/state/__tests__/use-log-tail.test.ts` passes.
- `src/renderer/state/perf.ts` is the only module that writes `window.__perf` or calls `performance.mark` (`git grep -n "__perf\|performance.mark" -- src/renderer` hits are confined to `src/renderer/state/perf.ts`, `src/renderer/global.d.ts` and test files).
- No new top-level module under `src/renderer`: `src/renderer/perf.ts` does not exist.

**Deviations from plan:**

- `useLogTail` also requests one frame right after subscribing, publishing the new empty ring; without it a changed `branch` kept rendering the previous branch's ring until the new branch's first batch arrived. A batch that appends nothing (every `seq` dropped) schedules no frame. The branch-change test therefore asserts the empty ring after one frame.
- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` ended `FAIL: typecheck (exit 2)`. `tsc -b` reported two errors, both outside this unit's change: `src/preload/preload.ts(20,3)` TS1360 and `src/renderer/__tests__/App.test.tsx(8,19)` TS2345, each a `StudioApi` object literal missing `getRunDetail` (a verb added by an earlier task; neither file nor that symbol is touched here). `tsc -b` reported no error in any file this unit wrote. Because `check` is `tsc -b && eslint …`, ESLint did not run, so lint of this unit's files is unverified; a direct `npx eslint` call was refused. The Run gates phase's whole-tree typecheck run verifies both.
- The `git grep` verification bullet sees only tracked files, so it was run as `grep -rn "__perf\|performance.mark" src/renderer`: hits are confined to `src/renderer/state/perf.ts`, `src/renderer/global.d.ts` and `src/renderer/state/__tests__/use-log-tail.test.ts`.
