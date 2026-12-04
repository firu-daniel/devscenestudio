### Task 2 — Play scenarios in `createFixtureStudio`: async `snapshot` on subscribe, timed events through `setTimeout`, `?speed=0`, timers cleared on unsubscribe

**Goal:** Turn the browser-mode adapter's live members into an event player. On each subscribe, `onRunsUpdated` and `onIssuesUpdated` send the scenario's `snapshot` asynchronously and then its timed events. `onLogLines` sends the branch's `log:lines` batches. `?speed=0` sends every timed event at once, and the default is real time. The returned `Unsubscribe` clears every pending timer.

**Depends on:** Task 1. Task 1 rewrites `src/renderer/studio/fixtures/index.ts` to export exactly the following, and this task consumes it unchanged:

- `Timed<T> = { readonly at: number; readonly value: T }`. `at` is milliseconds after subscribe, and it is non-decreasing within a timeline.
- `LiveTrack<E> = { readonly snapshot: <E's snapshot items>; readonly events: readonly Timed<E minus snapshot>[] }`.
- `Scenario`, with these fields:
  - `versions`;
  - `runs: LiveTrack<RunsEvent>`;
  - `issues: LiveTrack<IssuesEvent>`;
  - `logs: Readonly<Record<string, readonly Timed<readonly LogLine[]>[]>>`, keyed by run branch.
- `DEFAULT_SCENARIO = "busyBoard"`.
- `scenarios`, with keys in the order `busyBoard, empty, parkedRun, reconnecting`.

`RunsEvent`, `IssuesEvent`, `LogLine` and `Unsubscribe` come from `src/shared/contract/studio-live.ts`. `LiveEventKind` comes from `src/shared/domain/enums/live/live-event-kinds.ts`. The `StudioApi` members this task implements are unchanged (`src/shared/contract/studio-api.ts`):

- `onRunsUpdated(repo: RepoId, cb: (event: RunsEvent) => void): Unsubscribe`;
- `onIssuesUpdated(repo: RepoId, cb: (event: IssuesEvent) => void): Unsubscribe`;
- `onLogLines(repo: RepoId, branch: string, cb: (lines: readonly LogLine[]) => void): Unsubscribe`;
- `setVisible(visible: boolean): void`.

**Where this layer stops.**

- This task writes no scenario data and changes no file under `src/renderer/studio/fixtures/`, which is Task 1's.
- No screen, store or `visibilitychange` wiring consumes these members on this branch.
- `src/renderer/main.tsx`, `src/renderer/studio/ipc.ts`, the preload and the other `StudioApi` test fakes are untouched.

### Targets

- `src/renderer/studio/fixture.ts`: the event player and `?speed=` parsing.
- `src/renderer/studio/__tests__/fixture.test.ts`: rewrite for the new default scenario and the player.

**Work:**

- [ ] **`fixture.ts`: parse the URL.**
  - Keep the `?scenario=` lookup, the `Object.hasOwn` guard and the `Unknown scenario "<name>". Known scenarios: <keys joined by ", ">.` error exactly as they are.
  - After them, read `?speed=`:
    - absent → real time (delay = `at`);
    - exactly `"0"` → every delay 0;
    - anything else → `throw new Error(`Unsupported speed "${value}". Use ?speed=0, or omit it for real time.`)`.
  - Keep `versions: Object.freeze({ ...scenario.versions })` and `setVisible: () => {}`.
  - Remove `unsubscribeNothing`, and rewrite the header comment's last sentence to describe the player: snapshot sent asynchronously on subscribe, then timed events through `setTimeout`; `?speed=0` sends every timed event at once (07 §4.1 step 4; 06 §6 "Timed events"); unsubscribe clears the timers.
- [ ] **`fixture.ts`: the player.** Write a module-local `play<T>(steps: readonly { readonly delay: number; readonly value: T }[], cb: (value: T) => void): Unsubscribe`.
  - It schedules one `setTimeout(() => cb(freezeCopy(step.value)), step.delay)` per step, in array order. Equal delays fire in scheduling order, so the snapshot, whose delay is 0 and which is scheduled first, always arrives first.
  - It returns a closure that `clearTimeout`s every timer it scheduled. Calling that closure twice is safe and returns `undefined`.
  - Write a module-local `freezeCopy<T>(value: T): T` that returns a fresh recursive copy of arrays and plain objects, each `Object.freeze`d, and returns primitives as they are. Each delivery therefore gets its own deep-frozen object, as IPC's structured clone plus the preload's freeze would give (story index `## Context`, "Each delivery is a fresh, deep-frozen copy").
  - The player never inspects `kind`.
- [ ] **`fixture.ts`: the three live members.** Each one subscribes independently, and each call replays from the start:
  - **`onRunsUpdated: (repo, cb) => play(trackSteps(scenario.runs), cb)`.** Do the same for `onIssuesUpdated` with `scenario.issues`. `trackSteps` builds `[{ delay: 0, value: { kind: LiveEventKind.Snapshot, items: track.snapshot } }, ...track.events.map(e => ({ delay: speedZero ? 0 : e.at, value: e.value }))]`.
  - **`onLogLines: (repo, branch, cb)`.** When `Object.hasOwn(scenario.logs, branch)`, it is `play` over that branch's batches, with the same delay rule. Otherwise it returns a no-op `Unsubscribe` and never calls `cb`.
  - **The `repo` argument.** Every member ignores it (story index `## Context`, "The player ignores the `repo` argument"). Keep it as the contract's first parameter and do not read it. `no-unused-vars` does not flag an unused parameter that comes before a used one.
- [ ] **`__tests__/fixture.test.ts`: rewrite.**
  - Keep the existing cases' intent, but read the default through `scenarios[DEFAULT_SCENARIO]`, not `scenarios.default`.
  - Assert `DEFAULT_SCENARIO === "busyBoard"`.
  - Expect the unknown-scenario message `Unknown scenario "nope". Known scenarios: busyBoard, empty, parkedRun, reconnecting.`
  - Keep the `toString` case and the frozen-`versions` case.
  - Add a case: `createFixtureStudio("?speed=fast")` throws `Unsupported speed "fast". Use ?speed=0, or omit it for real time.`
  - Replace the "subscribes to nothing" case.
  - Use `vi.useFakeTimers()` in `beforeEach` and `vi.useRealTimers()` in `afterEach`, and cast the repo as `"owner/repo" as RepoId`.

  Add these player cases:
  - **Plays to the end (the task prompt's "Done when").** For every key of `scenarios`, call `createFixtureStudio(`?scenario=${name}&speed=0`)`. Subscribe `onRunsUpdated`, `onIssuesUpdated`, and `onLogLines` with the scenario's first `logs` key, or `"fixture/no-logs"` when it has none. Then `await vi.runAllTimersAsync()`, which must not throw. The runs callback received `1 + runs.events.length` calls, the first a `snapshot` whose `items` length equals `runs.snapshot.length`. The rest equal `runs.events[i].value` in order, by `toEqual`. Issues are checked the same way. The logs callback received `logs[branch]?.length ?? 0` calls.
  - **Asynchronous snapshot.** Immediately after `onRunsUpdated(...)` returns, the callback has not been called. After `await vi.advanceTimersByTimeAsync(0)` it has received only the snapshot.
  - **Real time.** On the default scenario without `?speed=`, find the first run event's `at` from the data. Advancing to `at - 1` delivers no event beyond the snapshot. Advancing to `at` delivers that event.
  - **Unsubscribe clears timers.** Unsubscribe before the first tick: no call ever arrives and `vi.getTimerCount()` is 0. Unsubscribe mid-play on `busyBoard` in real time: no later call arrives and `vi.getTimerCount()` is 0. Each unsubscribe called twice returns `undefined`.
  - **Frozen, independent copies.** Take two subscriptions' snapshot events. Each event, its `items` array and its first item are `Object.isFrozen`. The two events are `toEqual` but `not.toBe`, and neither is `scenarios[...].runs.snapshot`.
  - **Unknown log branch.** `onLogLines` for a branch absent from `logs` never calls back, even after `vi.runAllTimersAsync()`.
  - **`setVisible`.** The existing case is kept.
- [ ] **No other file changes.** In particular, `src/renderer/studio/fixtures/**` stays exactly as Task 1 left it.

**Verification:**

- Run the rewritten test file with `bash devscene-scripts/test.sh src/renderer/studio/__tests__/fixture.test.ts`. It passes, including the "plays to the end" case for every registered scenario. That case is the story's Done-when check, and its `vi.getTimerCount()` assertions are the first `Top risks:` guard in the story index.
- Run `bash devscene-scripts/typecheck.sh` on the whole tree. It is green: this task closes the story's red window, and no error names a file under `src/renderer`.
- Run `grep -n "unsubscribeNothing\|scenarios.default" src/renderer/studio/fixture.ts src/renderer/studio/__tests__/fixture.test.ts`. It has no hits.
- Run `git diff --name-only HEAD` and `git ls-files --others --exclude-standard`. Their output lists only paths in `### Targets` above (⊆ that list).

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` printed `FAIL: typecheck (exit 2)`. `tsc -b && eslint . --max-warnings 0` passed and Prettier printed `All matched files use Prettier code style!`. The exit-2 comes from Prettier's `EACCES: permission denied` on `.bash_profile`, `.bashrc`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.profile`, `.ripgreprc`, `.vscode`, `.zprofile` and `.zshrc` at the repository root. These are run-sandbox mount placeholders that this unit did not create or edit, so the failure lies outside the change. The Run gates phase's whole-tree typecheck verifies it.
- `git ls-files --others --exclude-standard` also lists those placeholders plus `.claude/{agents,commands,hooks,launch.json,loop.md,output-styles,routines,scheduled_tasks.json,skills,workflows}` and `devscene/.mcp.json`. They are the same sandbox artifacts, not this unit's files. `git diff --name-only HEAD` lists only the two `### Targets` paths.
