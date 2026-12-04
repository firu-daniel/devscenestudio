# Code Review: fixture_event_player_and_browser_mode_scenarios_300_card_bus

## Context

**Branch:** `fixture_event_player_and_browser_mode_scenarios_300_card_bus`
**Date:** 2026-12-04
**Reviewed:** the whole branch diff against the default branch `dev`, read through the remote-tracking ref `origin/dev` because this checkout has no local `dev`. It covers:

- Task 1: the `Timed` / `LiveTrack` / `Scenario` types, the `busyBoard` (default), `empty`, `parkedRun` and `reconnecting` scenarios, `fixtures/common.ts`, and `fixtures/__tests__/scenarios.test.ts`.
- Task 2: the event player in `src/renderer/studio/fixture.ts` and its rewritten `__tests__/fixture.test.ts`.

9 source files changed, all in the `renderer` layer. 5 run-artifact files excluded from the reviewed diff.

**Headline.**

- **Tests.** Both tasks ship their accompanying tests. The task prompt's "Done when" (every scenario at `?speed=0`, subscribed on all three live members, plays to the end) is the `it.each` case in `fixture.test.ts`. The story's three top risks are each asserted from the data: timers cleared on unsubscribe, a wrong `busyBoard`, and shared mutable deliveries. Whether the tests pass is for the Run gates phase to establish; this review runs no suite.
- **Conventions.**
  - No new enumeration: kinds, phases, sources and states go through the existing `as const` objects, per `devscene/lessons.md` → `## Code shape`.
  - The data is deterministic.
  - Scenarios are selected by URL, never storage, with `Object.hasOwn`.
  - Each delivery is a fresh deep-frozen copy.
  - No module outside `studio/` and `main.tsx` imports the fixtures.
  - No test reads a tree of files, so no `treeGuards` registration is owed.
- **Callers.** Every new export has a caller outside its defining file, except `FIXTURE_NOW`, which is used only inside `common.ts`. The story index names it as an export. Its layer is the top consumer, so no "un-wired feature" rule applies.
- **Parity.** `phases.parity` is `false`, so nothing was cross-checked against a reference implementation.
- **Pass 2.** It was a no-op: the supplied `per_task_findings_root` holds no `task_<N>/` folders, because per-unit review was off.

The two findings below are what remains.

---

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the per-item fix loop.** The orchestrator walks the `[ ]` entries below top-to-bottom; the committing role flips each one to `[x]` as that fix's commit lands. `[ ]` markers anywhere else are informational only.

Each entry resolves to `devscene/code_reviews/fixture_event_player_and_browser_mode_scenarios_300_card_bus_code_review/finding_<K>.md` via its `**Finding K**` reference.

1. [x] **Finding 1** — Name the unsupported `?speed=` beside the unknown `?scenario=` in `StartupError`'s header comment. _(layer: renderer)_
2. [x] **Finding 2** — Shift `busyBoard`'s snapshot `updatedAt` back one minute so the column-move `upsert` is strictly newer. _(layer: renderer)_

---

## Must Fix

_None._

---

## Should Fix

### 1. `StartupError`'s header comment still lists an unknown `?scenario=` as browser mode's only startup failure, but `?speed=` can now fail too
→ [finding_1.md](fixture_event_player_and_browser_mode_scenarios_300_card_bus_code_review/finding_1.md)

---

## Nice to Have

### 2. `busyBoard`'s column-move `upsert` carries the same `updatedAt` as the snapshot card it replaces
→ [finding_2.md](fixture_event_player_and_browser_mode_scenarios_300_card_bus_code_review/finding_2.md)

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`: there is no reference implementation to diverge from, so this section is empty.
