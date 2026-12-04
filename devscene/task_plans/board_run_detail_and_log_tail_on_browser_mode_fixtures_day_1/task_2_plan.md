### Task 2 — `LogRing<T>`: the fixed-capacity, seq-keyed log ring

**Goal:** Add the ring buffer 07 §3.1 and §3.4 ("Ring buffer") place in `src/shared/domain/`. It is a fixed-capacity, arrival-ordered store of seq-keyed items with a version counter, so the renderer can ingest log lines on arrival and render them at most once per animation frame (07 §3.5 "Log tail").

**Where this layer stops.** The ring is generic over `T extends { readonly seq: number }` and knows nothing of `LogLine`. `src/shared/domain` may not import `src/shared/contract` (`.claude/context/shared.md` `## Dependencies`), and `LogLine` (both its `text` and its `skipped` form) satisfies the bound as declared in `src/shared/contract/studio-live.ts`. Subscribing, frame scheduling and rendering are **Task 9's** (`useLogTail`) and **Task 10's** (`LogTail`). This task touches no timer, DOM or React (the layer has no such globals, `src/shared/tsconfig.json`).

### Targets

- `src/shared/domain/log-ring.ts` (new)
- `src/shared/domain/__tests__/log-ring.test.ts` (new)

**Work:**

- [ ] `log-ring.ts`: export `const LOG_RING_CAPACITY = 10_000` (07 §2 row 7) and `class LogRing<T extends { readonly seq: number }>`. Use `#`-private fields only, no parameter properties (`erasableSyntaxOnly`). Members:
  - `constructor(capacity: number = LOG_RING_CAPACITY)`: throws a `RangeError` for a capacity that is not a positive integer.
  - read-only getters `capacity`, `size` and `version`.
  - `push(items: readonly T[]): void`: appends in arrival order. It drops any item whose `seq` is not greater than the newest held `seq`, so `seq` stays a unique, increasing React key. It evicts the oldest item once `size` would pass `capacity`, and increments `version` by exactly 1 when at least one item was appended (never for an empty or fully-dropped push).
  - `at(index: number): T | undefined`: index 0 is the oldest held item, `undefined` outside `0 … size - 1`.
  - `toArray(): T[]`: a new array, oldest first.
- [ ] `log-ring.ts` storage: a preallocated array with a head index (true wrap-around, no `shift()`), so a push costs O(items pushed) regardless of capacity. A header comment cites 07 §2 rows 6–7 and §3.5, and states that a mounted log tail owns one ring and a new subscription starts with an empty ring.
- [ ] `log-ring.test.ts`, literal inputs only:
  - **capacity**: the default is 10 000. Construction rejects 0, a negative number and a non-integer.
  - **wrap-around**: capacity 3, push seq 1–5 in two batches, `toArray()` is seq 3, 4, 5 and `at(0)` is seq 3.
  - **ordering**: across several wraps `toArray()` stays oldest-first and `at(i)` agrees with it.
  - **seq dedupe**: a push repeating or going below the newest seq drops those items.
  - **version**: +1 per push that appended, unchanged by `[]` and by an all-dropped push.
  - **skipped markers**: an item `{ seq, skipped: 42 }` is held like any other.

**Verification:**

- `src/shared/domain/__tests__/log-ring.test.ts` passes.
- `log-ring.ts` imports nothing and references no runtime global beyond ES2024 (`.claude/context/shared.md` `## Done`, review bar).

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck. `bash devscene-scripts/typecheck.sh` (the configured `commands.typecheck`) ended `FAIL: typecheck (exit 2)`. Every failure is `tsc -b`, none in a file this unit touched: TS1360 in `src/preload/preload.ts` and TS2345/TS2741 in `src/renderer/__tests__/App.test.tsx`, `src/renderer/studio/__tests__/ipc.test.ts`, `src/renderer/studio/__tests__/studio.test.ts`, `src/renderer/studio/fixture.ts` (missing `getRunDetail` on `StudioApi`), plus TS2741 in `src/renderer/studio/fixtures/busy-board.ts`, `parked-run.ts`, `reconnecting.ts` (missing `Run.issue`). All of them come from Task 1's contract change (commit `b52fa59`), the accepted red until the implementers' follow-up tasks land. No error names `src/shared`, so `tsc -b` compiled `log-ring.ts` under the layer's `lib: ["ES2024"]` / `types: []` without error. ESLint did not run because `tsc -b && eslint` short-circuits, so the lint check on the two new files rests on reading them. The `prettier --check .` step of the same script passed. The Run gates phase's whole-tree typecheck run verifies this.
