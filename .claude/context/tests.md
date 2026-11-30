# The `tests` layer

> **Read this when:** the change adds, moves or rewrites a file under `tests/` — a contract check, an integration suite, a Playwright spec, a stub, or `tests/setup-dom.ts` — or changes behaviour a suite there protects. **Skip when:** the change is a unit or component test beside its code in a `__tests__/` folder (that test belongs to its own layer's task and document), or only the machinery around testing — `vitest.config.ts`, `playwright.config.ts`, CI workflows — which is the `general` layer's.

**Purpose.** What lives in `tests/`, what a suite here may reach, and what "done" means for a task in this layer. The runner, placement, mocking idiom and testing bar that hold in every layer are owned by `.claude/context/conventions.md` (`## Testing bar`); this document states the `tests` layer's own consequences of them.

## What this layer owns, and what it does not

- **`tests/` holds cross-layer suites only:** `contract/` (IPC contract checks), `integration/` (main's adapters against stubs), `e2e/browser/` and `e2e/electron/` (Playwright), `stubs/` (`bin/`, `gh/`, `streams/` — stand-ins for the harness CLI, `gh` and log streams), and `setup-dom.ts`. The shared document owns the placement rule. _(`.claude/context/conventions.md` `## Layers` and "Placement"; 07 §2 row 10, §3.1 `tests/` line)_
- **Not here:** a unit or component test of one module. It lives in a `__tests__/` folder beside that module, inside that module's layer, and is written by that layer's implementer. A suite that exercises one layer alone has drifted into this layer by mistake. _(`.claude/context/conventions.md` "Placement"; 07 §2 row 10)_
- **Not here:** renderer fixtures and scenarios. They live in `src/renderer/studio/fixtures/` and belong to the `renderer` layer; an e2e spec selects them with `?scenario=<name>`. _(`.claude/context/conventions.md` `## Stack and vocabulary` "Browser mode"; 07 §3.1 `studio/` line)_
- **`tests/setup-dom.ts` is the `dom` Vitest project's setup file**, so it runs before every renderer test, not before any suite under `tests/`. A change to it changes every renderer component test; its reviewer reads it as a renderer-wide change. It registers the jest-dom matchers, runs Testing Library's `cleanup()` after each test, and stubs browser globals jsdom lacks with `vi.stubGlobal`. A further jsdom gap is filled here, the same way, with a comment naming what needs it. _(`tests/setup-dom.ts` (`ResizeObserverStub`, `afterEach`, `"@testing-library/jest-dom/vitest"`, comment "jsdom lacks these"); owner: `.claude/context/conventions.md` "Runner")_

## Dependencies

- **`tests` is deliberately not a composite TS project, so its suites may import `src/main`, `src/preload` and `src/renderer` source** as well as `src/shared`; it is the one place a cross-process import is allowed. The project references `src/shared` only and emits nothing. _(`tests/tsconfig.json` header comment, `"noEmit": true`, `references`; `.claude/context/conventions.md` `## Dependency direction`)_
- The project has both the DOM lib and Node types, plus the jest-dom matcher types. _(`tests/tsconfig.json` `lib`, `types`)_

## Naming and layout

- **Vitest suites under `tests/` live in `tests/contract/` and `tests/integration/` and run in the `node` project** — no jsdom, no `setup-dom.ts`. _(owner: `.claude/context/conventions.md` "Runner", "Placement")_
- **Playwright specs are `tests/e2e/browser/**/*.spec.ts` (the renderer in browser mode on `vite preview`) and `tests/e2e/electron/**/*.spec.ts` (the real app).** _(owner: `.claude/context/conventions.md` "Placement")_
- Imports are relative and extensionless, test APIs are imported from `"vitest"` (globals are off), and the stack's names are the shared document's. _(owner: `.claude/context/conventions.md` "Runner", `## Code shape (every layer)`)_

## What a suite may reach

- **A suite here fakes main's services behind a port** (`src/main/ports/`), wired the way the composition root wires the real adapter; the renderer seam and the rest of the mocking idiom are the shared document's. _(owner: `.claude/context/conventions.md` "Mocking idiom"; 07 §3.4 "services unit-test with fakes", "tests wire fakes the same way"; attributed to 07)_
- **A new main adapter's integration suite drives it against a stub in `tests/stubs/`.** _(07 §3.1 `stubs/{bin,gh,streams}/`; 07 §4.2 row 6 "`tests/stubs/` + one integration test per adapter"; attributed to 07)_
- **An e2e spec locates elements by `data-testid`** (Playwright's default test-id locator), the attribute the shared document mandates. A browser-mode spec that waits on timed fixture events loads the scenario with `?speed=0`, which fires events at once. _(`.claude/context/conventions.md` `## UI conventions every layer meets`; 07 §4.1 row 4 "`?speed=0` … events fire at once, for tests"; attributed to 07)_

## The required set that accompanies a new unit

- **A new `StudioApi` verb gets a check in `tests/contract/`**: it goes through `register(verb, schema, fn)`, it has a schema, and the preload's keys equal the channel table. The shared document owns the verb's full cross-layer set and its order, in which this check follows the renderer's fixture behaviour. _(`.claude/context/conventions.md` "A new verb touches every layer", "Creation order for a new verb"; 07 §3.2 enforcement table, "IPC contract test (`tests/contract/`)")_
- **A new main adapter gets one integration test in `tests/integration/` against a stub in `tests/stubs/`.** _(07 §4.2 row 6; attributed to 07)_
- **A new screen is driven by a Playwright `browser` spec.** _(07 §4.1 row 8 "Playwright drives every screen"; attributed to 07)_

## Done

- **One test file on its own:** the owner's single-file command, given a `tests/contract/<name>.test.ts` or `tests/integration/<name>.test.ts` path. _(owner: `.claude/context/conventions.md` "One test file on its own")_
- **Playwright specs run outside the harness test gate.** An e2e spec's task says so rather than claiming a gate run. _(owner: `.claude/context/conventions.md` "Playwright is outside the harness test gate"; 07 §7 "Playwright in `commands.test`" deferred)_
- Then the shared bar: `npm run check`, `npm test`, `npm run format`. _(owner: `.claude/context/conventions.md` "Done means")_

## Example — the shape a rule takes here

> `tests/setup-dom.ts` stubs what jsdom lacks once, for every renderer test: `vi.stubGlobal("ResizeObserver", ResizeObserverStub)` and a `matchMedia` that never matches, under the comment "jsdom lacks these; components that measure layout or read media queries need them." A component test that stubbed `ResizeObserver` itself would pass while another component's test failed on the same gap; the gap is closed here, and a reviewer of this file reads every stub as a change to all renderer tests.

## Not determined

- Case naming (`it` strings, `describe` grouping), where suite-shared helpers and fixtures live under `tests/` besides `stubs/`, and whether an integration suite may use the real filesystem, the real clock, the network, or the real `gh`, harness CLI or a live stream instead of a stub: neither the tree nor 07 states a rule for them (07 §4.2 row 6 names `tests/stubs/` but states no prohibition). Settled by the owner recording each here, or by the first suites setting the pattern and this document being updated from them.
- Whether a cross-layer Vitest suite may need a DOM: `tests/tsconfig.json` has the DOM lib and `"jsx": "react-jsx"`, but `vitest.config.ts` collects only `.test.ts` under `tests/contract` and `tests/integration`, in the `node` environment. Settled by the owner either widening the collection or stating that cross-layer Vitest suites are node-only.
- Whether `tests/contract/` runs only against the fixture or also against main's `register` table: 07 §4.1 row 8 says "run (a) against the fixture", implying a second target it does not name. Settled by an owner decision recorded here.

_Provenance: existing mode. Rules rest on every file under `tests/` (`setup-dom.ts`, `tsconfig.json`), the harvested `README.md` and `research/architecture-research/07-recommendation.md` (§2 rows 10 and 20, §3.1, §3.2 enforcement table, §4, §7), and `.claude/context/conventions.md` as owner of the cross-layer rules this layer cites. Rules attributed to 07 are design decisions carried over from it; the code neither confirms nor contradicts them. A fix pass applied the single document review's findings; a corpus fix pass replaced a restated mocking idiom with a citation of its owner._
