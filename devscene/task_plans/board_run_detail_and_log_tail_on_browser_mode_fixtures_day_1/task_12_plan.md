### Task 12 — Board cards and column: `BoardCard`, `RunCard`, `IssueCard`, `BoardColumn`

**Goal:** Render one board column and its cards. Issue cards and run cards look different. A run card shows phase, open questions, PR and the linked Issue number, and links to its detail screen. Cards are `memo`'d by id with `contain: content`, so a card re-renders only when its own entity changes (`research/architecture-research/04-performance.md` §3.1; 07 §4.1 step 6). Card fields are provisional: only what `Run` and `Issue` already carry, plus the branch.

**Depends on:**

- **Task 8**, `src/renderer/state/board-hooks.ts`:
  - `useColumn(id: BoardColumn): readonly BoardItemId[]`, the same array while the column is unchanged;
  - `useBoardItem(id: BoardItemId)`, which returns `{ kind: BoardItemKind.Run, run: Run } | { kind: BoardItemKind.Issue, issue: Issue } | undefined`, the same object while the entity is unchanged.
- **Task 11**:
  - `runDetailPath(branch)` from `src/renderer/features/run-detail/paths.ts`, the only way to build a detail link, which encodes the branch's `/`;
  - `ExternalLink({ href, children })` from `src/renderer/ui/ExternalLink.tsx`, a plain non-navigating link.
- **Task 3**: `BoardColumnSpec = { id: BoardColumn; title: string }`, ``BoardItemId = `run:${string}` | `issue:${number}` ``.

**Where this layer stops.** This task renders one column given its spec. Iterating `BOARD_COLUMNS`, the connection indicator and the `board-populated` mark are **Task 13's** `BoardScreen`. No card offers a command (start, edit Issue): commands and `useMutation` are out of scope.

### Targets

- `src/renderer/features/board/BoardCard.tsx` (new)
- `src/renderer/features/board/RunCard.tsx` (new)
- `src/renderer/features/board/IssueCard.tsx` (new)
- `src/renderer/features/board/BoardColumn.tsx` (new)
- `src/renderer/features/board/__tests__/BoardColumn.test.tsx` (new)

**Work:**

- [ ] `BoardCard.tsx`: `export const BoardCard = memo(function BoardCard({ id }: { id: BoardItemId }) { … })`. It calls `useBoardItem(id)` and renders `RunCard` or `IssueCard` by `kind` (exhaustive `switch`), or nothing when the item is `undefined`. The card root carries `data-testid="board-card"`, `data-card-id={id}`, `data-card-kind` (`run` | `issue`) and the Tailwind arbitrary property `[contain:content]`.
- [ ] `RunCard.tsx`: `RunCard({ run }: { run: Run })` shows:
  - the branch;
  - the phase;
  - open questions when above 0;
  - the PR as `#<number>` through `ExternalLink` (with a merged marker when `merged`);
  - the linked Issue as `#<issue>` when `run.issue !== null`.

  The card is a React Router `Link` to `runDetailPath(run.branch)`, and the PR link stops propagation so it does not also navigate to the detail. Its styling is visibly distinct from an Issue card (e.g. a phase badge and border colour).
- [ ] `IssueCard.tsx`: `IssueCard({ issue }: { issue: Issue })` shows `#<number>` and the title as plain text, and links to `issue.url` through `ExternalLink`. It has no detail link: an Issue with no run has no run detail.
- [ ] `BoardColumn.tsx`: `BoardColumn({ column }: { column: BoardColumnSpec })` renders a section with `data-testid={`board-column-${column.id}`}`, the column's `title` and item count, and `useColumn(column.id).map(id => <BoardCard key={id} id={id} />)`. There is no virtualisation (07 §7: not needed below ≈ 2,000 cards).
- [ ] `BoardColumn.test.tsx`, a fresh `createBoardStore()` filled with `applyRunsEvent` / `applyIssuesEvent` snapshots of literal data (no fixture import; the lint ban on `studio/fixture*` covers `features/`), provided through `BoardStoreContext` inside a `MemoryRouter`. Cases:
  - the To Do column renders one Issue card (`data-card-kind="issue"`) and one queued run card (`data-card-kind="run"`);
  - the run card shows its phase and linked Issue number and its `href` ends with `runDetailPath(branch)`;
  - an open Issue linked by a run renders no Issue card;
  - the Issue card's link does not navigate on click;
  - after an upsert of another column's run, this column's `BoardCard` for an unchanged run is not re-rendered (count renders through a `Profiler` `onRender` or a spy on `useBoardItem`'s consumer).

**Verification:**

- `src/renderer/features/board/__tests__/BoardColumn.test.tsx` passes.
- No file here lists the three columns or their titles. `git grep -n "inProgress\|In Progress" -- src/renderer/features` has no hit outside tests.

**Deviations from plan:**

- Plan specified the run card *is* a React Router `Link`, with the PR link stopping propagation. That nests an `<a>` (PR `ExternalLink`) inside an `<a>` (the `Link`), which is invalid HTML and makes React warn. Implemented the card as an `<article>` whose `Link` (`data-testid="run-card-link"`, the branch text) is stretched over the whole card with `after:absolute after:inset-0`. The PR link sits above it (`relative z-10`), so a click on it never reaches the detail link and needs no `stopPropagation`. The card is still clickable anywhere to open the detail.
- The memo case is tested twice. The plan's case (upsert of another column's run → the column's `Profiler` `onRender` is not called) passes even without `memo`, because the column list keeps its identity. A second case upserts a new run into the **same** column, so `BoardColumn` re-renders, and it counts the unchanged `RunCard`'s renders through a getter on its `openQuestions`. Mutation check: with `memo` replaced by an identity wrapper, that case failed (`expected 2 to be 1`). It passed again after the revert.
- Evidence downgrade, whole-tree `<typecheck_cmd>`: `bash devscene-scripts/typecheck.sh` returned `FAIL: typecheck (exit 2)`. The `tsc -b` errors were `src/preload/preload.ts(20,3)` TS1360 and `src/renderer/__tests__/App.test.tsx(8,19)` TS2345, both because the `StudioApi` member `getRunDetail` is missing. Both lie outside this unit's change: neither file was touched, and the error is the accepted red window for a new verb whose preload member has not yet landed. `tsc -b` reported no error in `src/renderer/features/board/`, and `prettier --check .` passed ("All matched files use Prettier code style!"). `eslint` is chained after `tsc -b` with `&&`, so it **did not run**. A direct `npm run lint` on the new files was refused. The lint result for these files therefore rests on nothing executed. The Run gates phase's whole-tree `<typecheck_cmd>` run verifies both.
