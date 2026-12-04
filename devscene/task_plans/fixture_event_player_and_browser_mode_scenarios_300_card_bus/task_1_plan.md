### Task 1 — Declare the `Scenario` timeline types and the four browser-mode scenarios (`busyBoard` with 300 deterministic cards as the default, `empty`, `parkedRun`, `reconnecting`)

**Goal:** Give browser mode its data. Widen `Scenario` in `src/renderer/studio/fixtures/index.ts` with timed `runs`, `issues` and `logs` tracks that are typed against the contract. Write the four scenarios the task prompt names, and make `busyBoard` the default.

**Where this layer stops.** This task is data and types only. It does **not** deliver anything to a callback. It does not read `?speed=`, schedule a timer, copy or freeze a value, or touch `src/renderer/studio/fixture.ts`. All of that is **Task 2's** player, which consumes the `Scenario` shape below exactly as written. Do not edit or run `src/renderer/studio/__tests__/fixture.test.ts`. It is Task 2's, and it is red at runtime between the two tasks (story index `## Context`, "The red window").

### Targets

- `src/renderer/studio/fixtures/index.ts`: the `Timed`, `LiveTrack` and `Scenario` types, `DEFAULT_SCENARIO` and the `scenarios` registry.
- `src/renderer/studio/fixtures/common.ts` (new): the values every scenario shares.
- `src/renderer/studio/fixtures/busy-board.ts` (new): `busyBoard`.
- `src/renderer/studio/fixtures/empty.ts` (new): `empty`.
- `src/renderer/studio/fixtures/parked-run.ts` (new): `parkedRun`.
- `src/renderer/studio/fixtures/reconnecting.ts` (new): `reconnecting`.
- `src/renderer/studio/fixtures/__tests__/scenarios.test.ts` (new): the scenarios' invariants.

File names are kebab-case and scenario names are camelCase registry keys (`.claude/CLAUDE.md` → `## File naming conventions`; task prompt). Imports are extensionless and relative, type-only imports use `import type`, and exports are named (`.claude/context/conventions.md` → `## Code shape (every layer)`).

**Work:**

- [ ] **`index.ts`.** Replace the file with the shape in the story index `## Context`, written exactly as stated there:
  - `Timed<T>`, `LiveTrack<E>` (with the private `SnapshotOf<E>` helper type), `Scenario` with `versions`, `runs`, `issues` and `logs`;
  - `DEFAULT_SCENARIO = "busyBoard"`;
  - `scenarios: Readonly<Record<string, Scenario>> = { busyBoard, empty, parkedRun, reconnecting }`, in exactly that key order, because Task 2's unknown-scenario message lists the keys in that order.

  Import the four scenario values from their modules. The `default` scenario is removed. Rewrite the header comment: scenarios are selected with `?scenario=<name>`, they are typed against the contract so a contract change breaks them at `tsc -b`, `at` is milliseconds after subscribe, and Task 2's player in `fixture.ts` plays them. Drop the sentence "Timed live events and the 300-card board arrive with #12."
- [ ] **`common.ts`.** Export the values the scenario modules share. They live here, not in `index.ts`, because `index.ts` imports every scenario module, and a value import back from it would be a runtime import cycle. A scenario module imports from `index.ts` only with `import type`. Export:
  - `FIXTURE_REPO = "devscene/fixture" as RepoId`, which casts because `RepoId` has no mint function (`src/shared/domain/repo.ts`);
  - `FIXTURE_VERSIONS: StudioApi["versions"] = { electron: "fixture", chrome: "fixture", node: "fixture" }`, the current `default` values;
  - `FIXTURE_NOW = Date.UTC(2026, 10, 30, 12, 0, 0)`;
  - `isoMinutesBefore(minutes: number): string`, which returns `new Date(FIXTURE_NOW - minutes * 60_000).toISOString()` (ISO-8601 with the `Z` offset, as `Run.updatedAt` and `status.since` require);
  - `issueUrl(n: number): string` and `pullUrl(n: number): string`, which return `https://github.invalid/devscene/fixture/issues/${n}` and `…/pull/${n}`. That is a reserved, unresolvable host, so no fixture link can reach the network (task prompt, "Out of scope"). They are two functions rather than one taking a `"issues" | "pull"` parameter, so the branch declares no inline literal union (`devscene/lessons.md` → `## Code shape`).
- [ ] **`busy-board.ts`.** Export `busyBoard: Scenario`, built at module load by a plain loop with no randomness:
  - **`runs.snapshot`: 300 `Run`s.** Card `i` (0-based) has branch `` `fixture/card-${String(i + 1).padStart(3, "0")}` ``. Its phase is `PHASE_CYCLE[i % PHASE_CYCLE.length]`, from a module-local explicit array of the existing `RunPhase` values in this order: `Queued, Running, Paused, Parked, ParkLoop, Failed, Completed, Stopped, Done`. That gives all three `columnOf` columns cards. Card 0 is queued and card 1 is running. The other fields are:
    - `updatedAt`: `isoMinutesBefore(i)`;
    - `openQuestions`: `1 + (i % 3)` for `Parked`/`ParkLoop`, otherwise `0`;
    - `pr`: `{ number: 1000 + i, url: pullUrl(1000 + i), merged: phase === RunPhase.Done }` for `Completed`/`Done`, otherwise `null`;
    - `repo`: `FIXTURE_REPO`.
  - **`runs.events`: exactly one timed column move.** `{ at: 1500, value: { kind: LiveEventKind.Upsert, item: { ...card0, phase: RunPhase.Running, updatedAt: isoMinutesBefore(0) } } }`. It is a new object, and the snapshot's card 0 is not mutated. It moves card 0 from `todo` to `inProgress`.
  - **`issues`.** The `snapshot` holds four hand-written `Issue`s on `FIXTURE_REPO` with distinct numbers (for example 101–104), short plain-text titles about the Studio board, and `url: issueUrl(n)`. `events` is `[]`.
  - **`logs`.** One key: card 1's branch, which is the running run. Its value is a backfill batch `{ at: 0, value: <lines seq 1..200> }` followed by 10 batches of 25 lines each at `at` 500, 1000, …, 5000. `seq` is contiguous from 1 across all batches. Each line is `{ seq, text }` with deterministic text naming the branch and `seq`. Every batch is within main's 500-line cap (`.claude/context/main.md` → `## IPC, live state and the read-model`).
  - **`versions`.** `FIXTURE_VERSIONS`.
- [ ] **`empty.ts`, `parked-run.ts` and `reconnecting.ts`.** Each exports one `Scenario`, with `versions: FIXTURE_VERSIONS`:
  - **`empty`.** Both snapshots are `[]`, both event lists are `[]`, and `logs` is `{}`.
  - **`parkedRun`.** Three hand-written runs: `fixture/needs-input` (`Running`, `openQuestions: 0`), one `Queued` and one `Done`. There is one event: `{ at: 1000, value: { kind: LiveEventKind.Upsert, item: { ...needsInput, phase: RunPhase.Parked, openQuestions: 2, updatedAt: isoMinutesBefore(0) } } }`. `issues` has an empty snapshot and no events, and `logs` is `{}`.
  - **`reconnecting`.** Three hand-written runs, one per column. There are three `status` events with `source: LiveSource.Watch`, in this order: `ConnectionState.Live` at 500, `ConnectionState.Reconnecting` at 2000 and `ConnectionState.Live` at 4000. Each `since` comes from `isoMinutesBefore`, and is non-decreasing in time. `issues` has an empty snapshot and no events, and `logs` is `{}`.

  Write every `kind`, phase, source and state through its `as const` object, never as a bare string (story index `## Context`, "No new enumeration is declared").
- [ ] **`__tests__/scenarios.test.ts`.** Write it in the Vitest `dom` project, with `import { describe, expect, it } from "vitest"`, importing `../index` and `columnOf` from `src/shared/domain/run.ts`. It asserts:
  - **Registry.** The keys are `["busyBoard", "empty", "parkedRun", "reconnecting"]` and `DEFAULT_SCENARIO` is `"busyBoard"`.
  - **Every scenario.** In both tracks, `at` is non-decreasing and ≥ 0, and no event in `events` has `kind` `snapshot`. In each scenario's `logs`, every key is the branch of a run in that scenario's `runs.snapshot`, and every batch has at most 500 lines with `seq` strictly increasing across that key's batches. Run branches are unique, and every `Run` and `Issue` has `repo === FIXTURE_REPO`.
  - **`busyBoard`.** The snapshot length is 300. Every `BoardColumn` value is `columnOf` of at least one snapshot run. Exactly one event is an `upsert`, its `item.branch` is in the snapshot, and its `columnOf` differs from that snapshot run's. `logs` has exactly one key, and its snapshot run's phase is `RunPhase.Running`. The issues snapshot is non-empty, with unique numbers.
  - **`empty`.** Everything is empty.
  - **`parkedRun`.** Its one upsert ends in `RunPhase.Parked` with `openQuestions > 0`, for a branch whose snapshot run was not parked.
  - **`reconnecting`.** Its `status` states, in order, are `[live, reconnecting, live]`.

  Derive every expected position from the data rather than hard-coding an index.

**Verification:**

- Run the new test file with `bash devscene-scripts/test.sh src/renderer/studio/fixtures/__tests__/scenarios.test.ts`. It passes.
- Run `bash devscene-scripts/typecheck.sh` on the whole tree. No error names a file under `src/renderer/studio/fixtures/`.
- Run `grep -rnE "Math\.random|Date\.now|new Date\(\)" src/renderer/studio/fixtures/`. It has no hits: the data is deterministic.
- Run `grep -rnE "kind: \"|phase: \"|state: \"|source: \"" src/renderer/studio/fixtures/`. It has no hits: no bare enumeration literal.
- Run `git diff --name-only HEAD` and `git ls-files --others --exclude-standard`. Their output lists only paths in `### Targets` above (⊆ that list): `fixture.ts` and `fixture.test.ts` are untouched.

**Deviations from plan:**

- `SnapshotOf<E>` as written in the story index `## Context` (`Extract<E, { readonly kind: typeof LiveEventKind.Snapshot }>`) fails `tsc -b` with `TS2536: Type '"items"' cannot be used to index type 'Extract<E, { readonly kind: "snapshot"; }>'`, because `E` is generic inside `LiveTrack<E>`. Implemented as `Extract<E, { readonly kind: typeof LiveEventKind.Snapshot; readonly items: unknown }>`. For `RunsEvent` and `IssuesEvent` it selects the same member, so `LiveTrack`, `Scenario` and everything Task 2 consumes are unchanged.
- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` exited 2 with `FAIL: typecheck (exit 2)`. Its `tsc -b && eslint . --max-warnings 0` step printed no error, and its `prettier --check .` step printed `All matched files use Prettier code style!`. The only failures are Prettier `EACCES: permission denied` reads of `.bash_profile`, `.bashrc`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.profile`, `.ripgreprc`, `.vscode`, `.zprofile` and `.zshrc` at the repository root. They lie outside this unit's change: these are paths the run's sandbox denies reads on, not files this unit touched, and `git ls-files --others` lists them as untracked mount placeholders. The Run gates phase's whole-tree `<typecheck_cmd>` run verifies it.
- Verification item `git ls-files --others --exclude-standard`: besides the six Targets files, it also lists the same sandbox placeholders (`.bash_profile`, `.bashrc`, `.claude/agents`, `.claude/commands`, `.claude/hooks`, `.claude/launch.json`, `.claude/loop.md`, `.claude/output-styles`, `.claude/routines`, `.claude/scheduled_tasks.json`, `.claude/skills`, `.claude/workflows`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.profile`, `.ripgreprc`, `.vscode`, `.zprofile`, `.zshrc`, `devscene/.mcp.json`), which this unit did not create. Restricted to `src/`, the output is ⊆ `### Targets`.
