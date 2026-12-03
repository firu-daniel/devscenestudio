# Code Review: live_push_contract_studio_live_ts_and_the_studioapi_on_membe

## Context

**Branch:** `live_push_contract_studio_live_ts_and_the_studioapi_on_membe`
**Date:** 2026-12-03
**Reviewed:** the whole branch diff against the default branch `dev`. The local checkout has no `dev` branch, so the diff base was `origin/dev`. What the diff contains, by task:

- **Task 1 (`shared`):** the new `src/shared/contract/studio-live.ts` (`LiveEvent`, `RunsEvent`, `IssuesEvent`, `LogLine`, `Unsubscribe`); the three `as const` enumerations under `src/shared/domain/enums/live/` (`LiveEventKind`, `LiveSource`, `ConnectionState`); and the four new `StudioApi` members in `src/shared/contract/studio-api.ts`.
- **Task 2 (`renderer`):** the subscribe-to-nothing members in `src/renderer/studio/fixture.ts`, with their test, and the three renderer `StudioApi` test fakes.
- **Task 3 (`general`):** the no-op members in `src/preload/preload.ts`.

6 run-artifact files were excluded from the reviewed diff.

**Headline conclusions:**

- **Contract shape.** The contract matches the story index's stated contract and 03 §8's sketch:
  - the four `kind` literals and the `watch`/`gh` source literals;
  - the four connection-state literals;
  - `RunsEvent = LiveEvent<Run, string>`, keyed by `Run.branch`, and `IssuesEvent = LiveEvent<Issue, number>`, keyed by `Issue.number`;
  - `LogLine` with main's `seq`;
  - every property `readonly`.

  The enumerations follow the `devscene/lessons.md` → `## Code shape` rule and the `run-phases.ts` pattern. `shared/contract` imports only `shared/domain`, always with `import type`.
- **Implementers.** The fixture and the preload never call a callback, so nothing pretends to have data. Every `StudioApi` literal under `src/renderer`, including the three test fakes, has the new members.
- **Tests.** Task 2's fixture test asserts that no callback fires, that unsubscribe can be called twice, and that `setVisible` accepts both values. This review ran no suite and no formatter. Whether `npm run check`, `npm test` and `npm run format` pass is for the Run gates phase.
- **Deferred required-set items.** The rest of the per-verb set in `.claude/context/conventions.md` → `## Cross-layer flow` is absent: main's `register` handler, a `channels.ts` entry, `src/preload/api.ts` and the `tests/contract/` check. The task prompt defers `channels.ts` and the real preload to Day 2, and I confirmed it says so in its `## Out of scope`. `.claude/context/tests.md` → `## The required set that accompanies a new unit` defines the contract check against `register` and the channel table. I confirmed that neither exists in the tree: `src/main` holds only `main.ts` and `window/csp.ts`, and `tests/` has no `contract/`. These items are not filed as findings.
- **Parity.** `phases.parity` is `false`, so no parity cross-check was done.
- **Pass 0.** The grep sweep (half a) did not run because its regex list is still the unfilled stub. I read the added lines by hand for its escape classes and found no console call, no styling or timing literal, and no cast outside a test fixture. The caller check (half b) found these references outside the defining file:
  - `Unsubscribe` in `studio-api.ts`, `fixture.ts` and `preload.ts`;
  - `RunsEvent`, `IssuesEvent` and `LogLine` in `studio-api.ts`;
  - `LiveEventKind`, `LiveSource` and `ConnectionState` in `studio-live.ts`.

  `LiveEvent` is referenced only inside `studio-live.ts`, through `RunsEvent` and `IssuesEvent`. That is raised as a question to the caller, not filed here.
- **Pass 2.** The per-unit findings root `devscene/task_plan_point_reviews/live_push_contract_studio_live_ts_and_the_studioapi_on_membe_task_plan/` does not exist, so Pass 2 carried nothing over.

Two Should Fix findings remain. Both are comment-only changes in the `shared` layer.

---

## Phase 2 Readiness — Ordered Fix List

1. [x] **Finding 1** — Say in the `StudioApi` comment that `onLogLines` delivers `log:lines` batches, not a `snapshot` _(layer: shared)_
2. [ ] **Finding 2** — Cite 07 §1 row 6 and 03's TL;DR, not 07 §2 row 16, in the `studio-live.ts` header _(layer: shared)_

---

## Must Fix

_None._

---

## Should Fix

### 1. The `StudioApi` comment says every `on*` member delivers a `snapshot` on subscribe, but `onLogLines` delivers line batches
→ [finding_1.md](live_push_contract_studio_live_ts_and_the_studioapi_on_membe_code_review/finding_1.md)

### 2. The `studio-live.ts` header cites "07 §2 row 16" for "not an event bus", which that row does not say
→ [finding_2.md](live_push_contract_studio_live_ts_and_the_studioapi_on_membe_code_review/finding_2.md)

---

## Nice to Have

_None._

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference implementation to diverge from, and this section has no entries.
