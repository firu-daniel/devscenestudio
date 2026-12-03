# Live push contract: studio-live.ts and the StudioApi on* members

Part of the Day 1 board data foundations (the "Day 1: board data foundations (browser mode)" parent issue). Builds on the shared domain types, already merged to `dev` as "Shared domain basics: Run, Issue, phases, columnOf": `Run`, `Issue`, `RunPhase`, `columnOf` and the branded `RepoId` in `src/shared/domain/`. That change kept one type per entity: `Run` and `Issue` are also the IPC-facing shape, with no separate `RunView`/`IssueView` (see the header comment of `src/shared/domain/run.ts`), so the live events below carry `Run` and `Issue` and take a `RepoId` for `repo`.

## Goal

Define how live data reaches the renderer: the push message types and the `StudioApi` members that deliver them.

## Scope

- `src/shared/contract/studio-live.ts`: `LiveEvent<T, Id>` with the four message kinds `snapshot` (replaces the mirror), `upsert`, `remove` and `status`; `RunsEvent`, `IssuesEvent`; `LogLine` carrying main's `seq`; `Unsubscribe` (03 §8, 07 §3.5). This is a message type for one channel per topic, not an event bus.
- `StudioApi` (`src/shared/contract/studio-api.ts`) gains `onRunsUpdated(repo, cb)`, `onIssuesUpdated(repo, cb)`, `onLogLines(repo, branch, cb)` and `setVisible(visible)`, each `on*` returning an `Unsubscribe`. Add `runDetail` only if the detail-screen item needs it now.
- The preload (`src/preload/preload.ts`) keeps typechecking until Day 2: subscriptions return a no-op unsubscribe; nothing pretends to have data. The Electron window still opens.
- The browser-mode fixture adapter (`src/renderer/studio/fixture.ts`) implements the new members with no events yet. The "Fixture event player and browser-mode scenarios (300-card busyBoard)" issue fills them in.

## Out of scope

`channels.ts` and the real preload (Day 2), the Zustand store (board item).

## Done when

- `npm run check` and `npm test` pass; `npm start` still opens the window (owner-run).

Sources, all in this repository under `research/architecture-research/`: `07-recommendation.md` §2 rows 6, 16, 17 and §3.5; `03-reactive-data-flow.md` §5, §8; `01-electron-process-model.md` §4.


---

Started from https://github.com/firu-daniel/devscenestudio/issues/11 by @firu-daniel, who applied the label `devscene` at 2026-12-03T17:24:33Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
