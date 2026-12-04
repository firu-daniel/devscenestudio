# Fixture event player and browser-mode scenarios (300-card busyBoard)

Part of #14 "Day 1: board data foundations (browser mode)". Needs #11 "Live push contract: studio-live.ts and the StudioApi on* members" (done).

## Goal

Make browser mode play realistic, timed data, so the board, detail and log-tail screens and Playwright have something to show.

## Scope

- An event player in `src/renderer/studio/fixture.ts`: on each subscribe, send the scenario's `snapshot` asynchronously (like IPC), then its timed `upsert`/`remove`/`status`/`log:lines` events through `setTimeout`. Unsubscribing clears the timers.
- `?speed=0` sends every timed event at once (for tests); the default is real time.
- Scenarios in `src/renderer/studio/fixtures/`, typed against `src/shared/contract/`:
  - `busyBoard` (default): 300 deterministic cards across the three columns, one timed column move, `log:lines` batches for one running run
  - `empty`
  - `parkedRun`: a run moves to parked / needs input
  - `reconnecting`: `status` goes live → reconnecting → live
- Issues channel (`onIssuesUpdated`): `busyBoard` sends a `snapshot` of a few hand-written fixture `Issue`s; every other scenario sends an empty `snapshot`.

## Out of scope

- The screens themselves.
- Real GitHub or `gh` calls, and any network access: browser mode is an in-memory `StudioApi`, and every `Issue` and `Run` is hand-written fixture data.
- `tests/contract/` (Playwright item).
- Main-side NDJSON stubs in `tests/stubs/` (Day 2).
- Changes to `src/shared/contract/` (the contract is finished; this issue only consumes it).

## Done when

- Every registered scenario, created through `createFixtureStudio("?scenario=<name>&speed=0")` and subscribed on all three live members, plays to the end without throwing.

Owner check, not a harness gate: `npm run dev:browser` with `?scenario=<name>&speed=0` loads each scenario without console errors.

Sources: `research/architecture-research/07-recommendation.md` §4.1 step 4; `research/architecture-research/06-testing-and-tooling.md` §6; `research/architecture-research/01-electron-process-model.md` §5.





---

Started from https://github.com/firu-daniel/devscenestudio/issues/12 by @firu-daniel, who applied the label `devscene` at 2026-12-04T08:13:38Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
