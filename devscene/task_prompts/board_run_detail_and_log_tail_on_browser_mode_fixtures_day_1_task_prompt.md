# Board, run detail and log tail on browser-mode fixtures (Day 1)

Studio's first real screens, in browser mode on the fixture adapter: a board of Issues and runs in three columns, a run detail screen and a live log tail with a 10k-line ring buffer and frame-batched appends, built on the state layer that `research/architecture-research/07-recommendation.md` §3.5 specifies. The placeholder `App.tsx` (versions only) goes away, and the versions line moves to a footer.

It is the Day 1 board item of *Validation spike (Issue #1 item 1a): checklist* (#4). It builds on *Day 1: board data foundations (browser mode)* (#14), which is done: `Run`, `Issue`, phases and `columnOf` in `src/shared/domain/`, the live push contract (`studio-live.ts`, `StudioApi`'s `on*` members), the fixture event player with its scenarios, `busyBoard` included, and the renderer guards (the `window.studio` lint ban and the fixture-marker build check) are all on `dev`.

Who owns the board's columns was settled by *Research: board columns are Studio's, roles are GitHub's, enforcement is the harness's* (#28, merged). Its decisions are in 07 §2 row 26 and §7 "Role-dependent board layout"; read those two rows, not the Issue.

## Decided

- **Columns and placement are Studio's, and data-driven** (07 §2 row 26, §7). The board is built from an ordered column list (`{ id, title }[]`: To Do, In Progress, Done) and one placement function, both constants in `src/shared/domain/`. Nothing else lists the three columns by hand. The column id stays a closed enum for now. Role-dependent layouts come later and must not need the screens to change.
- **An Issue that already has a run is not a separate card.** An open Issue with no run goes to To Do; a run goes to `columnOf(run)` and shows its Issue's number.
- **`Run.issue: number | null`** links a run to the Issue it was started from (`null` for a free-text prompt). Studio's type does not wait for the harness to report it (07 §6 records the ask).
- **`Result` / `err`** in `src/shared/domain/`, hand-written (07 §3.4 "Result", ≈ 15 lines, no library). `getRunDetail(repo, branch)` on `StudioApi` is the first verb that can fail and returns a `Result`. `RunDetail` is, for now, the `Run` plus its linked `Issue` or `null`.
- **Pushed data goes in Zustand, requested data in TanStack Query, never the other way round** (07 §3.5), with the bridge that invalidates a run's detail query when that run is upserted or removed. One `QueryClient` with `research/architecture-research/03-reactive-data-flow.md`'s defaults (`networkMode: 'always'`, `retry: 1`, `staleTime: 30_000`).
- **React Router 8 with hash routes**: `#/` for the board and `#/run/:branch` for the detail. `?scenario=` stays before the `#` (`/?scenario=x#/run/…`; 07 §2 row 24 left this "check on Day 1").
- **The log tail** keeps lines in a fixed-capacity ring (10k lines, keyed by the wire `seq`, keeping `skipped` markers) and re-renders at most once per animation frame. Rendering is virtualised with TanStack Virtual, fixed 16 px rows, plain text only.
- **Card fields are provisional**: show what `Run` and `Issue` already carry (the branch may be added). No new domain fields and no card polish; the final card content is settled later.
- **Nothing in `src/main`.** The preload keeps satisfying `StudioApi` with a `getRunDetail` stub that returns an `err` ("not implemented until Day 2").
- **`busyBoard` keeps 300 cards**, now about 30–50 open Issues with no run plus runs, some of them linked to Issues that are in the Issues snapshot. Its existing guarantees hold: one timed column move, logs on one running run, and the scenario tests from #12 (*Fixture event player and browser-mode scenarios*) still pass.

## Leads

_Starting points, not requirements. The planning session decides what holds._

- **Where things go.** 07 §3.1's tree: `LogRing` and `Result` in `src/shared/domain/`, the board store in `src/renderer/state/`, and features in `src/renderer/features/board/`, `run-detail/` and `log-tail/`. 07 §4.1 steps 5, 6 and 10 are the build order this item comes from.
- **The board store** (Zustand vanilla, normalised by id) with `applyRunsEvent` / `applyIssuesEvent` (07 §3.5): `snapshot` replaces the mirror, `upsert` / `remove` replace one entity and leave every other entity's object identity alone, and `status` sets the connection state for that source.
- **Hooks**, as 07 §3.1, §3.5 and §4.1 step 5 name them: `useBoardLive(repo)` (subscribe, unsubscribe on unmount, report `document.visibilityState` through `setVisible`), `useColumn(id)` with a stable identity while the column is unchanged, `useBoardItem(id)` (07's `useRunCard`, widened to Issues), `useLogTail(repo, branch)` and `useRunDetail(repo, branch)`, whose `queryFn` unwraps the `Result` and throws on `err`.
- **The fixture adapter** answers `getRunDetail` for every scenario asynchronously, like IPC, and returns `err` for an unknown branch. The other scenarios get matching small changes.
- **Rendering cost** (`research/architecture-research/04-performance.md` §3.1): cards `memo` by id with `contain: content`. Board virtualisation is not needed below ≈ 2,000 cards (07 §7).
- **The board screen**: Issue cards and run cards look different; a run card shows phase, open questions, PR and the linked Issue number, and links to its detail screen. An Issue card's link to GitHub renders as a plain, non-navigating link, since external links are a Day 2 concern. A connection status indicator.
- **The detail screen**: run fields and the linked Issue's number and title from `useRunDetail`, with loading and error states, and the log tail embedded. The log tail has a follow toggle (auto-scroll to the end while on, off when the user scrolls up) and renders `skipped` markers.
- **Perf hooks** (07 §4.1 step 10): `performance.mark('board-populated')` once the first runs and Issues snapshots have both rendered, and a log-tail frame counter on `window.__perf`. No IPC channel.
- **Test hooks:** stable `data-testid`s on columns, cards, the detail screen, the log tail and its follow toggle, so the later Playwright item can drive every screen.
- **03** §3.1 and §6 ("Open issues (To Do)") for the data flow behind the board.

## Out of scope

- The markdown pipeline (markdown-it, DOMPurify, Trusted Types) and the ANSI parser: the next #4 item. No HTML sink here.
- Playwright e2e specs, `tests/contract/` and the XSS corpus: later #4 items.
- Creating or editing Issues from the board, starting runs, and any other command or `useMutation`.
- Role-dependent layouts and a layout sent by main (07 §7). Permissions are not Studio's, and there are no approval columns (07 §2 row 26).
- The real preload, IPC handlers and anything in `src/main`: Day 2.
- Board virtualisation.

## Done when

- Unit tests cover `LogRing` (wrap-around, capacity, ordering, version), `Result`, placement (including "an Issue with a run is not a separate item"), each `applyRunsEvent` / `applyIssuesEvent` kind, the `getRunDetail` fixture, and the Query invalidation bridge.
- A component test on `busyBoard` with `?speed=0` renders 300 cards across the three columns. After the timed upsert, the card has moved to In Progress, and **only the two affected columns' item lists change identity**: every other column list and every other card keeps its identity.
- A component test on the log tail: after the backfill and the appends, the last line is shown while follow is on, and the rendered row count is bounded (virtualised).

Owed by the owner after the run, not a harness gate: `npm run dev:browser`, then open `/?scenario=busyBoard#/`. The board fills, card 001 moves to In Progress at ≈ 1.5 s, the detail screen of the logging run streams lines with follow on, and the console shows no errors.



---

Started from https://github.com/firu-daniel/devscenestudio/issues/29 by @firu-daniel, who applied the label `devscene` at 2026-12-04T20:41:22Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
