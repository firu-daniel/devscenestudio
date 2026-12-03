### Task 1 — Declare the live push contract: `studio-live.ts`, its `as const` enumerations under `domain/enums/live/`, and the four `StudioApi` members

**Goal:** Give `src/shared` the push message types and the `StudioApi` members that deliver them: `LiveEvent<T, Id>`, `RunsEvent`, `IssuesEvent`, `LogLine` and `Unsubscribe` in a new `src/shared/contract/studio-live.ts`, plus `onRunsUpdated`, `onIssuesUpdated`, `onLogLines` and `setVisible` on `StudioApi`. The design comes from 03 §8 (`research/architecture-research/03-reactive-data-flow.md`) and from 07 §2 rows 1, 6, 16 and §3.5 (`research/architecture-research/07-recommendation.md`), typed over the domain `Run`, `Issue` and `RepoId`.

**Where this layer stops.** This task declares types and three `as const` enumeration objects, and nothing else. It implements no member:

- the browser-mode fixture's stubs are **Task 2's** (`src/renderer/studio/fixture.ts`), as are the renderer's `StudioApi` test fakes;
- the preload's stubs are **Task 3's** (`src/preload/preload.ts`).

Once this task lands, `tsc -b` is red in `src/renderer` and `src/preload` until Tasks 2 and 3 land. That is accepted (`.claude/context/conventions.md` → `## Cross-layer flow`, "Creation order for a new verb"; `.claude/context/shared.md` → `## Adding a verb`). This task fixes nothing outside `src/shared`. It also adds no `channels.ts`, `schemas.ts`, `intents.ts` or `runDetail`: the story index `## Context` records why.

### Targets

- `src/shared/domain/enums/live/live-event-kinds.ts` (new) — `LiveEventKind`.
- `src/shared/domain/enums/live/live-sources.ts` (new) — `LiveSource`.
- `src/shared/domain/enums/live/connection-states.ts` (new) — `ConnectionState`.
- `src/shared/contract/studio-live.ts` (new) — `LiveEvent`, `RunsEvent`, `IssuesEvent`, `LogLine`, `Unsubscribe`.
- `src/shared/contract/studio-api.ts` — the four new members.

**Work:**

- [ ] **Three enumeration files under `src/shared/domain/enums/live/`.** Each follows `src/shared/domain/enums/runs/run-phases.ts` exactly: an `export const X = { … } as const;` followed by `export type X = (typeof X)[keyof typeof X];`, with no import. This is the `devscene/lessons.md` → `## Code shape` rule. The wire values are 03 §8's literals, verbatim:
  - `live-event-kinds.ts`: `LiveEventKind = { Snapshot: "snapshot", Upsert: "upsert", Remove: "remove", Status: "status" }`;
  - `live-sources.ts`: `LiveSource = { Watch: "watch", Gh: "gh" }`;
  - `connection-states.ts`: `ConnectionState = { Connecting: "connecting", Live: "live", Reconnecting: "reconnecting", Stale: "stale" }`.

  Each file gets a one-line header comment citing its source: 03 §8 for all three, and 03 §5.2 for the `connecting`/`reconnecting` states.
- [ ] **`studio-live.ts` declares `LiveEvent<T, Id>`** as a discriminated union of four `readonly`-property object types, keyed on `kind`, with each `kind` typed as the matching `typeof LiveEventKind.<Member>`:
  - `snapshot` with `items: readonly T[]`;
  - `upsert` with `item: T`;
  - `remove` with `id: Id`;
  - `status` with `source: LiveSource`, `state: ConnectionState` and `since: string`. Comment `since` as ISO-8601 with an offset, matching `Run.updatedAt`.

  Then `export type RunsEvent = LiveEvent<Run, string>`, with a comment that the id is the run's `branch`, and `export type IssuesEvent = LiveEvent<Issue, number>`, with a comment that the id is the Issue `number`.

  The header comment states three things: that `snapshot` replaces the mirror and `upsert`/`remove` replace one entity (07 §3.5); that this is the message type for one channel per topic, **not an event bus** (07 §2 row 16; `.claude/context/conventions.md` → `## Where new code goes`, "no global event bus"); and that the payloads are the domain `Run`/`Issue` with no `RunView` (pointing at `src/shared/domain/run.ts`'s header).
- [ ] **`studio-live.ts` also declares `LogLine` and `Unsubscribe`:**
  - `export type LogLine = { readonly seq: number; readonly text: string } | { readonly seq: number; readonly skipped: number }`. Comment that `seq` is main's per-run line number, which keeps keys stable across backfill and appends (07 §3.5). Comment that the `skipped` form is the truncation marker main sends when a batch goes over the 500-line cap (03 §5.3), and that there is no `reset` message (07 §2 row 6).
  - `export type Unsubscribe = () => void`.

  Imports are `import type` from `../domain/run`, `../domain/issue` and `../domain/repo` where used, plus value-free `import type` of the enumeration types from `../domain/enums/live/…`. Nothing else: the contract lint block permits only `./` and `../domain/`.
- [ ] **`studio-api.ts` adds four `readonly` function-typed properties to `StudioApi`**, alongside `versions`:
  - `readonly onRunsUpdated: (repo: RepoId, cb: (event: RunsEvent) => void) => Unsubscribe;`
  - `readonly onIssuesUpdated: (repo: RepoId, cb: (event: IssuesEvent) => void) => Unsubscribe;`
  - `readonly onLogLines: (repo: RepoId, branch: string, cb: (lines: readonly LogLine[]) => void) => Unsubscribe;`
  - `readonly setVisible: (visible: boolean) => void;`

  Use the property form, never method syntax: contract properties are `readonly` (`.claude/context/conventions.md` → `## Cross-layer flow`, "Wire surface"). Add a short comment above the `on*` group: each delivers `snapshot` on subscribe and then one-entity events (07 §3.5), and returns the closure that ends the subscription (07 §3.4, "Observer as `subscribe → unsubscribe`"). Add another above `setVisible`: the renderer's visibility report, which main's scheduler alone reads (07 §2 row 5; 03 §6). Import the new types with `import type` from `./studio-live` and `../domain/repo`.
- [ ] **No other file changes.** Do not add a test file: the module carries types and three literal-only objects, `.claude/context/shared.md` → `## Not determined` leaves the obligation open, and the `enums/runs/` files shipped without one.

**Verification:**

- `bash devscene-scripts/typecheck.sh`, whole tree. No `tsc -b` error names a file under `src/shared`. Every remaining error names `src/renderer/**` or `src/preload/preload.ts` and a missing `onRunsUpdated` / `onIssuesUpdated` / `onLogLines` / `setVisible`; that is the accepted red, recorded as an evidence downgrade. The script runs `tsc -b && eslint …`, so ESLint does not run while the tree is red. Lint on these files is first exercised by Task 3's green typecheck and by the Run gates round.
- `grep -rn "from \"" src/shared/domain/enums/live/` prints nothing, so the enumeration files import nothing. `grep -n "from \"" src/shared/contract/studio-live.ts src/shared/contract/studio-api.ts` lists only `./` and `../domain/` specifiers, each on an `import type` line.
- Each union member of `LiveEvent`, both `LogLine` members and every new `StudioApi` property are `readonly` (read the diff). No `enum` or `namespace` keyword appears in any target.
- The four `kind` values, the two `source` values and the four `state` values equal 03 §8's literals character for character.

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` was run from the repo root; verdict line `FAIL: typecheck (exit 2)`, from `tsc -b`. No error names a file under `src/shared`. The five failing checks are all the accepted red, each a missing `onRunsUpdated, onIssuesUpdated, onLogLines, setVisible` on a `StudioApi` implementer outside this layer: `src/preload/preload.ts` (TS1360, Task 3), `src/renderer/studio/fixture.ts` (TS2739, Task 2), and the renderer test fakes `src/renderer/__tests__/App.test.tsx` (TS2345), `src/renderer/studio/__tests__/ipc.test.ts` (TS2739) and `src/renderer/studio/__tests__/studio.test.ts` (TS2739), all Task 2. ESLint did not run because `tsc -b` failed first. The Run gates phase's whole-tree typecheck verifies all of it.
- Evidence downgrade, formatting: `npx prettier --check src/shared` and a direct `npx eslint` on `src/shared` were both refused by the session's permission mode. No `printWidth` override was found in the repo, so the new code was formatted by hand to Prettier's default 80-column output. `npm run format` in the Run gates phase verifies it.
