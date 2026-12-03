### 1. Move the run-phase and board-column enumerations out of `run.ts` into enum files under `src/shared/domain/enums/`

**File:** `src/shared/domain/run.ts` (`RUN_PHASES`, `RunPhase`, `BOARD_COLUMNS`, `BoardColumn`) — "export const RUN_PHASES = [" and "export const BOARD_COLUMNS = ["
**Review comments:** 4787011125, 4787034348

**Problem.** `run.ts` declares the two enumerations of this domain inline, next to the `Run` model and `columnOf`. They are `as const` string arrays with a derived union type: `RUN_PHASES` / `RunPhase` (nine harness phases) and `BOARD_COLUMNS` / `BoardColumn` (`todo`, `inProgress`, `done`). The reviewer asks for three things:

- each enumeration declared as an enum;
- the enum hosted in the domain layer, inside an `enums/` folder split into feature folders (their example is `domain/enums/runs/runPhases.ts`);
- `BoardColumn` in particular reachable from outside `run.ts`, because they expect other code to use it later.

**Constraint the fix must respect.** The project cannot use TypeScript's `enum` keyword:

- `tsconfig.base.json` sets `"erasableSyntaxOnly": true`, commented "No enums or namespaces: esbuild and Vite transpile one file at a time".
- `.claude/context/conventions.md` → `## Code shape (every layer)` states "No enums, namespaces or other non-erasable TypeScript".

An `enum` declaration fails `tsc -b`. The fix therefore uses the erasable enum idiom: a `const` object declared `as const` whose members are the literal values, plus a same-named union type. Callers get `RunPhase.Queued` member access, as with an enum, and the compiled output stays plain JavaScript.

**Naming.** Files follow the `.claude/CLAUDE.md` "File naming conventions" table, which requires lower-case kebab-case for a TS module. The reviewer's example `runPhases.ts` is therefore written `run-phases.ts`.

**Fix.**

- [ ] Create `src/shared/domain/enums/runs/run-phases.ts`. Keep the provenance comment currently above `RUN_PHASES` in `run.ts`: the phase literals come from `research/product-startup-research/05-harness-integration.md` "Status → board column", and `park_loop` is the harness's spelling. The file imports nothing.

  ```ts
  export const RunPhase = {
    Queued: "queued",
    Running: "running",
    Paused: "paused",
    Parked: "parked",
    ParkLoop: "park_loop",
    Failed: "failed",
    Completed: "completed",
    Stopped: "stopped",
    Done: "done",
  } as const;
  export type RunPhase = (typeof RunPhase)[keyof typeof RunPhase];
  ```

- [ ] Create `src/shared/domain/enums/runs/board-columns.ts`. It imports nothing.

  ```ts
  export const BoardColumn = {
    Todo: "todo",
    InProgress: "inProgress",
    Done: "done",
  } as const;
  export type BoardColumn = (typeof BoardColumn)[keyof typeof BoardColumn];
  ```

  The literal values stay exactly as they are today (`"park_loop"`, `"inProgress"`, and the rest). `Run` is also the IPC-facing shape, so the strings are the wire values. Only the declaration's form changes.

- [ ] In `src/shared/domain/run.ts`:
  - Delete `RUN_PHASES`, `RunPhase`, `BOARD_COLUMNS` and `BoardColumn`.
  - Import the two enums with `import { RunPhase } from "./enums/runs/run-phases";` and `import { BoardColumn } from "./enums/runs/board-columns";`. These are value imports, because `columnOf` uses the members. Each import path must start with `./`, because the `src/shared/domain/**` block in `eslint.config.js` rejects any import that does not match `^\./`.
  - Keep `readonly phase: RunPhase` on `Run`.
  - Rewrite every `case` in `columnOf` to use members, e.g. `case RunPhase.Queued: return BoardColumn.Todo;`. Keep the switch without a `default`, so `switch-exhaustiveness-check` still catches a phase added without a column.
  - Trim the file's header comment so it no longer describes the phase literals that moved out.
  - Do not re-export the enums from `run.ts`. Barrel and re-export files are banned (`.claude/context/conventions.md` → `## Where new code goes`), so consumers import each enum from its own file.

- [ ] In `src/shared/domain/__tests__/run.test.ts`:
  - Import `RunPhase` from `"../enums/runs/run-phases"`, `BoardColumn` from `"../enums/runs/board-columns"`, and `columnOf` from `"../run"`.
  - Replace `RUN_PHASES` with `Object.values(RunPhase)` and `BOARD_COLUMNS` with `Object.values(BoardColumn)`. The four existing assertions stay as they are, including the literal `EXPECTED: Record<RunPhase, BoardColumn>` map spelled with string values.

- [ ] Confirm nothing else still imports the removed names: `grep -rn "RUN_PHASES\|BOARD_COLUMNS" src tests` returns nothing.

**Deviations from plan:**
- The test inlines `Object.values(RunPhase)` / `Object.values(BoardColumn)` at each use rather than binding them to local `RUN_PHASES` / `BOARD_COLUMNS` constants, so the step-5 grep returns nothing (confirmed: no output).
- Evidence downgrade: Prettier formatting of the four touched files was not executed — `npx prettier --check …` was refused by the tool layer ("don't ask mode"). The long test lines were wrapped by hand to Prettier's default 80-column style; the claim rests on reading, and the Run gates phase's `npm run format` verifies it.
