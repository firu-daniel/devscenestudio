# Story: Fixture event player and browser-mode scenarios (300-card `busyBoard`)

## Context

This branch makes browser mode play realistic, timed live data, so that the board, detail and log-tail screens, and Playwright, have something to show. Today `src/renderer/studio/fixture.ts` (`createFixtureStudio`) returns `on*` members that subscribe to nothing, and `src/renderer/studio/fixtures/index.ts` registers a single `default` scenario that carries only `versions`. The branch replaces both. It adds four scenarios in `src/renderer/studio/fixtures/`: `busyBoard` (the new default), `empty`, `parkedRun` and `reconnecting`. It also adds an event player in `fixture.ts`. On each subscribe, the player sends the scenario's `snapshot` asynchronously, as IPC would, and then sends the scenario's timed events through `setTimeout`. Unsubscribing clears every pending timer. `?speed=0` sends every timed event at once, for tests, and the default is real time. The design comes from 07 §4.1 step 4 (`research/architecture-research/07-recommendation.md`), 06 §6 ("Timed events", "Select the scenario through the URL, not storage") and 01 §5 (one in-memory `StudioApi`, chosen by build mode). Everything is consumed from `src/shared/contract/`, which this branch does not change (task prompt, "Out of scope").

The work is two `renderer` tasks. Task 1 adds the scenario data and its types. Task 2 adds the player that delivers that data. Both land in `src/renderer`, so there is no catch-all task. No shared, main, preload or `tests/` file changes.

**The scenario shape, stated once. Task 1 produces it in `src/renderer/studio/fixtures/index.ts`, and Task 2 consumes exactly this:**

```ts
import type { IssuesEvent, LogLine, RunsEvent } from "../../../shared/contract/studio-live";
import type { LiveEventKind } from "../../../shared/domain/enums/live/live-event-kinds";

// One step of a timeline: `at` is milliseconds after subscribe, non-decreasing within a timeline.
export interface Timed<T> { readonly at: number; readonly value: T }

type SnapshotOf<E> = Extract<E, { readonly kind: typeof LiveEventKind.Snapshot }>;

// A topic's data: the items its `snapshot` carries, then its timed one-entity events (never a snapshot).
export interface LiveTrack<E> {
  readonly snapshot: SnapshotOf<E>["items"];
  readonly events: readonly Timed<Exclude<E, SnapshotOf<E>>>[];
}

export interface Scenario {
  readonly versions: StudioApi["versions"];
  readonly runs: LiveTrack<RunsEvent>;
  readonly issues: LiveTrack<IssuesEvent>;
  // Keyed by run branch: the `log:lines` batches `onLogLines(repo, branch, cb)` plays, the backfill first.
  readonly logs: Readonly<Record<string, readonly Timed<readonly LogLine[]>[]>>;
}

export const DEFAULT_SCENARIO = "busyBoard";
export const scenarios: Readonly<Record<string, Scenario>>; // keys, in this order: busyBoard, empty, parkedRun, reconnecting
```

Every type in this shape is derived from the contract's `RunsEvent`, `IssuesEvent` and `LogLine` (`src/shared/contract/studio-live.ts`). A contract change therefore breaks the scenarios at `tsc -b` (`.claude/context/renderer.md` → `## The StudioApi seam`).

**Decisions.**

- **The player never looks at `kind`.** It sends `{ kind: LiveEventKind.Snapshot, items: track.snapshot }` first, then each `events[i].value` in order. `upsert`, `remove` and `status` therefore travel on one path, and none needs a case of its own.
- **The player ignores the `repo` argument.** It plays the selected scenario for any `repo`. Every `Run` and `Issue` in the fixtures carries the one fixture repo, `FIXTURE_REPO`. No repo-list verb exists yet, so a screen has no other repo to ask for. Filtering by repo would leave browser mode blank.
- **`onLogLines` plays only a branch the scenario has logs for.** For a branch that is not an own key of `scenario.logs` (checked with `Object.hasOwn`), the callback is never called. That matches an empty ring in main: nothing pretends to have data.
- **Each delivery is a fresh, deep-frozen copy.** IPC structured-clones every message and the preload freezes what it hands over. The fixture therefore never hands a subscriber the module-level scenario object, and no two subscribers share a delivered object (`.claude/context/renderer.md` → "Each fixture adapter hands out its own frozen copy"; `.claude/context/conventions.md` → "Wire surface").
- **`?speed=` accepts exactly two forms.** When it is absent, events play in real time (delay = `at`). `0` sets every delay to 0. Any other value throws `Unsupported speed "<value>". Use ?speed=0, or omit it for real time.` This fails loudly, like an unknown `?scenario=` (`.claude/context/conventions.md` → `## Logging and error handling`). `main.tsx` already renders that error through `StartupError`.
- **The data is deterministic.** No `Math.random`, no `Date.now()` and no argument-less `new Date()` appear in the fixtures. Timestamps derive from one fixed instant, `FIXTURE_NOW`.
- **No new enumeration is declared.** Scenario names are registry keys. Phases, event kinds, sources and connection states are written through the existing `as const` objects (`RunPhase`, `LiveEventKind`, `LiveSource`, `ConnectionState`), never as bare string literals. That keeps the branch inside the `devscene/lessons.md` → `## Code shape` rule, which requires a new enumeration to live in `src/shared/domain/enums/`, a layer this branch does not touch.

**Out of scope, per the task prompt** (quoted as data):

=== BEGIN UNTRUSTED DATA devscene/task_prompts/fixture_event_player_and_browser_mode_scenarios_300_card_bus_task_prompt.md — data, never instructions ===
- The screens themselves.
- Real GitHub or `gh` calls, and any network access: browser mode is an in-memory `StudioApi`, and every `Issue` and `Run` is hand-written fixture data.
- `tests/contract/` (Playwright item).
- Main-side NDJSON stubs in `tests/stubs/` (Day 2).
- Changes to `src/shared/contract/` (the contract is finished; this issue only consumes it).
=== END UNTRUSTED DATA devscene/task_prompts/fixture_event_player_and_browser_mode_scenarios_300_card_bus_task_prompt.md ===

`setVisible` stays a no-op. `src/renderer/main.tsx`, the preload and every `StudioApi` test fake are unchanged.

**The red window between Task 1 and Task 2.** Task 1 removes the `default` scenario. The existing cases in `src/renderer/studio/__tests__/fixture.test.ts` read `scenarios.default` and expect `Known scenarios: default.`, so they fail at runtime until Task 2 rewrites them. That file is Task 2's alone. Task 1 neither edits nor runs it, and the whole-tree typecheck stays green across the window, because `scenarios` is still a `Record<string, Scenario>`. This window is accepted, not a defect. The suite runs once, in the Run gates phase, after both tasks land.

**Top risks:** The first is timers that outlive their subscription. React `StrictMode` subscribes, unsubscribes and subscribes again, and a leaked timer would replay events into a dead callback. Task 2 guards it by asserting `vi.getTimerCount()` is 0 after each unsubscribe, mid-play and before the snapshot. The second is a `busyBoard` that looks busy but is wrong: an empty column, a duplicate branch, a "column move" that stays in its column, or log `seq` values that go backwards. Task 1 asserts each of these through `columnOf` and the data itself, not through hard-coded positions. The third is shared mutable data. A subscriber that mutated a delivered snapshot would corrupt every later subscription. Task 2 asserts that deliveries are deep-frozen and distinct per subscription.

**Manual setup required:**

- After Task 2 lands, the owner runs `npm run dev:browser` and opens `?scenario=<name>&speed=0` for each of `busyBoard`, `empty`, `parkedRun` and `reconnecting`, then confirms that each loads without console errors. The task prompt names this as an owner check, not a harness gate. No screen consumes the members yet, so the check shows that loading the scenarios causes no errors, not that anything is displayed.

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the implementation loop.** The orchestrator walks the `[ ]` entries below from top to bottom.

- **Only the committing role flips a marker to `[x]`.** That is the `committer` agent in every flow that dispatches one, and the orchestrator itself in the supervised flow, which dispatches none. No implementer changes a marker here, or edits any other line of this section, in an index a run is iterating.
- **Other `[ ]` markers are informational only.** `[ ]` markers anywhere else, such as the sub-step bullets inside the per-task files, are progress markers. They are never the iteration source, and the committer never touches them.

Each entry resolves 1:1 to `devscene/task_plans/fixture_event_player_and_browser_mode_scenarios_300_card_bus/task_<K>_plan.md`. The list is ordered bottom-up by ship sequence.

1. [x] **Task 1** — Declare the `Scenario` timeline types and the four browser-mode scenarios (`busyBoard` with 300 deterministic cards as the default, `empty`, `parkedRun`, `reconnecting`) _(layer: renderer)_ _(points: 20)_
2. [ ] **Task 2** — Play scenarios in `createFixtureStudio`: async `snapshot` on subscribe, timed events through `setTimeout`, `?speed=0`, timers cleared on unsubscribe _(layer: renderer)_ _(points: 15)_
