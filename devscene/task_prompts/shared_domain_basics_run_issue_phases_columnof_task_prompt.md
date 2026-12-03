# Shared domain basics: Run, Issue, phases, columnOf

Part of the Day 1 board data foundations (the "Day 1: board data foundations (browser mode)" parent issue). Builds on the `getStudio()` seam, already merged to `dev` as "feat(renderer): getStudio() seam with browser-mode fixture (Day 1)" (`src/renderer/studio/studio.ts`, `src/shared/contract/studio-api.ts`).

## Goal

Add the pure domain types the board, the detail screen and the fixtures share, in `src/shared/domain/`.

## Scope

- `Run` and `Issue` types, a `RunPhase` union, and `columnOf(run): 'todo' | 'inProgress' | 'done'` (02 §2, 07 §3.1).
- A branded `RepoId` type.
- **Decide where the IPC-facing shape lives:** a `RunView`/`IssueView` in `src/shared/contract/` (what crosses IPC) next to `Run`/`Issue` in `domain/`, or a single type in `domain/`. 07 §1 Q6 keeps domain types apart from wire DTOs; record the choice in the PR.
- Unit tests in `src/shared/domain/__tests__/` for `columnOf` (every phase maps to exactly one column).

## Out of scope

`Result` (comes with the first verb that can fail, Day 2), `LogRing` (log-tail item), the run trust rules (which GitHub data a run's state may be read from; a later data-layer task), the branch-name regex (Day 2).

## Done when

- `npm run check` and `npm test` pass.
- `src/shared/domain/` imports nothing outside itself (lint already enforces this).

Sources, all in this repository under `research/architecture-research/`: `07-recommendation.md` §1 Q6 and §3.1, `02-layered-architecture.md` §2, `03-reactive-data-flow.md` §7.


---

Started from https://github.com/firu-daniel/devscenestudio/issues/10 by @firu-daniel, who applied the label `devscene` at 2026-12-03T14:56:13Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
