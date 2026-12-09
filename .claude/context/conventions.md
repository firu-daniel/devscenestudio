# Cross-layer conventions

> **Read this when:** you implement, review or plan **any** change in DevScene Studio — these rules hold in every layer — or you work in the `general` layer: `src/preload`, the root config files, `scripts/`, `build/`, `vm/`, `.github/workflows/`. **Skip when:** never; every layer document assumes this one has been read.

**Purpose.** The rules a change satisfies whichever layer it lands in, the project's vocabulary, the testing bar, and the commit-message policy.

## Stack and vocabulary

- **Stack:** TypeScript on Electron, React 19 renderer built by Vite, main and preload bundled by esbuild, Tailwind CSS 4, Headless UI, lucide-react, React Router (hash routing), Zustand, TanStack Query, TypeBox (main only), Vitest (jsdom for the renderer), Playwright for end-to-end. _(`package.json` devDependencies; `research/architecture-research/07-recommendation.md` §2 rows 3, 11, 19, 23, 24)_
- **07** means `research/architecture-research/07-recommendation.md`, the architecture decision record; "07 §2 row 12" names its section and table row. Code comments cite it that way. `research/` holds research records, never code. _(`src/renderer/main.tsx` header comment; `src/renderer/studio/studio.ts` header comment)_
- **`StudioApi`** — the renderer's one port to the outside world, declared in `src/shared/contract/studio-api.ts`. **Browser mode** — the renderer built with `--mode browser`, backed by the in-memory **fixture** adapter and selected by `?scenario=<name>`. **Composition root** — the one file per process that wires adapters: `src/main/main.ts`, `src/preload/preload.ts`, `src/renderer/main.tsx`. **Verb** — one `StudioApi` member reachable over IPC. _(`src/shared/contract/studio-api.ts` (`StudioApi`); `vite.config.ts` header comment; `src/renderer/studio/fixture.ts` (`createFixtureStudio`); 07 §3.4 "Composition root")_
- **Day N / Issue #N** refer to the Electron validation spike plan (07 §4) and GitHub Issues. _(`README.md`; 07 §4)_

## Layers

| Layer | Path | Owns |
|---|---|---|
| `shared` | `src/shared` | Pure TypeScript: `domain/` (types and pure functions) and `contract/` (the IPC contract). No DOM, Node, Electron or React. |
| `main` | `src/main` | The Electron main process: Node, Electron, every privileged act, the read-model. |
| `renderer` | `src/renderer` | The React UI, its state, and the `StudioApi` adapters (IPC and fixture). |
| `tests` | `tests` | Cross-layer suites only (contract, integration, end-to-end); layout in `.claude/context/tests.md`. |
| `general` | `.` (catch-all) | `src/preload`, root config files, `scripts/`, `build/`, `vm/`, `.github/workflows/`, `README.md`. |

_(`devscene.config.json` → `layers`; `src/shared/tsconfig.json`, `src/main/tsconfig.json`, `src/renderer/tsconfig.json`, `tests/tsconfig.json`, `src/preload/tsconfig.json` header comments; 07 §2 row 10, §3.1)_

## Dependency direction

- **`main`, `preload` and `renderer` never import each other; each may import `src/shared`.** Each is a composite TS project referencing only `src/shared`, so a cross-process import fails `tsc -b` (TS6307). _(`tsconfig.json` header comment and `references`; each `src/*/tsconfig.json` `references`)_
- **`tests` is deliberately not composite**, so its suites may import main, preload and renderer source. _(`tests/tsconfig.json` header comment)_
- **`electron` is imported only in main and the preload; `node:*` built-ins only in main.** Lint enforces both in `shared` and `renderer`. _(`eslint.config.js` (`NO_ELECTRON_OR_NODE`))_
- **Dependencies point at the domain.** The rules inside `src/shared` are owned by `.claude/context/shared.md` (`## Dependencies`). _(07 §3.2)_
- **Boundaries are enforced by tools — project references and ESLint — not by prose.** A new boundary rule lands as a `tsconfig` reference or an `eslint.config.js` block. _(07 TL;DR "Boundaries are enforced by tools, not prose"; `eslint.config.js` header comment)_

## Cross-layer flow

- **The renderer reaches the outside world only through `getStudio()`**, never through `window.studio` or an IPC call directly. `StudioApi` is implemented by the preload (`window.studio`) and by the browser-mode fixture. The adapter is picked by build mode, never by whether `window.studio` exists, and a missing preload throws rather than falling back to fixtures. _(`src/renderer/main.tsx` (`createStudio`); `src/renderer/studio/ipc.ts` (`createIpcStudio`); `src/shared/contract/studio-api.ts` header comment; `eslint.config.js` "Reach StudioApi through getStudio()")_
- **A verb main serves over IPC is registered through `register(verb, schema, fn)` in `src/main/ipc/register.ts`**, the one module `ipcMain` reaches, which checks the sender, validates the schema and caps the bytes. _Design decision carried over from 07, not read off code: `src/main/main.ts` imports only `app` and `BrowserWindow` from `"electron"`. (07 §2 row 12, §3.1 `ipc/`, §3.2 "Every IPC handler goes through `register`…")_
- **Wire surface.** `StudioApi` and the types under `src/shared/contract/` are the wire shape: their property names are the names that cross IPC, with no renaming layer. Contract properties are `readonly`, and values handed across are frozen; a pushed DTO is never mutated. Raw harness and `gh` JSON never crosses IPC: main's adapters map it to domain types first. _(`src/shared/contract/studio-api.ts` (`StudioApi`); `src/shared/domain/versions.ts` (`RuntimeVersions`); `src/preload/preload.ts` (`Object.freeze`); 07 §1 Q6 "remappers", §2 row 2, §3.2 "Pushed DTOs are never mutated")_
- **Shared constants are owned by `shared/contract`:** channel names in `channels.ts`, intents in `intents.ts`, IPC schemas in `schemas.ts` (runtime use in main only). Every process imports them from there rather than restating a literal. _(07 §2 row 1, §3.1 `contract/`)_
- **Live state's source of truth is a read-model in main.** Main pushes `snapshot` on subscribe, then one-entity `upsert`/`remove`/`status`; the renderer mirrors it into a Zustand store, where `snapshot` replaces the mirror and `upsert`/`remove` replace one entity. Pushed data lives only in Zustand; requested data (`invoke` reads, commands) lives only in TanStack Query. The one bridge: an `upsert`/`remove` of run X invalidates X's `runDetail` query. Main is the only poller. _Design decision carried over from 07, not read off code: `src/main/main.ts` (`createMainWindow`) creates and loads the window and nothing more. (07 §3.5 "The rule between them", §2 row 16)_
- **Expected failures cross IPC as `Result` values, never as thrown errors** (`invoke` loses thrown error fields). _(07 §3.4 "Result")_
- **Security-relevant confirmations (starting a run, and any later act `research/product-startup-research/10-recommendation.md` §6 lists) are native dialogs shown by main**; every other dialog is a Headless UI dialog in the renderer. _(07 §2 row 25)_
- **A new verb touches every layer:** its type in `shared/contract`, a schema and a handler registered through `register(verb, schema, fn)` in main, its member in the preload's object, its fixture behaviour in `src/renderer/studio/fixtures/`, and a check in `tests/contract/`. The fixture is typed against the contract, so a contract change breaks it at `tsc -b`, and the whole-tree typecheck stays red until every implementer of `StudioApi` has the verb. _(`src/renderer/studio/fixtures/index.ts` header comment; 07 §3.2 "Every IPC handler goes through `register`…", §3.3)_
- **Creation order for a new verb follows the layer map's bottom-up ship order, catch-all last:** the contract type (and its channel and schema) in `src/shared/contract/` first, then main's handler through `register`, then the renderer's fixture behaviour, then the `tests/contract/` check, and the preload member (`general`) last. Every later task compiles against the contract the first one landed. Between the contract task and the last implementer `tsc -b` is red; that is accepted, not a defect. _(07 §3.3 "Order is the bottom-up ship order, catch-all last" and "a new verb leaves the whole-tree typecheck red until the main, renderer and preload tasks land"; `src/renderer/studio/fixtures/index.ts` "Typed against the contract")_

## Where new code goes

- Follow 07 §3.1's folder tree; it is what the code is built towards. A responsibility that fits no folder there goes in the layer whose process runs it, never in a new top-level `src/api/` or `src/handlers/`. _(07 §3.1 and its "Avoid a top-level `src/api/`" sentence)_
- **Add a port only where a second implementation or a test fake exists.** No DI container, no use-case-per-file classes, no global event bus, no IPC library, no barrel (re-export-only) files. _(07 §1 Q2, Q3; §3.2 "no barrel files")_
- Composition roots are hand-wired; there is one per process. _(07 §3.4 "Composition root, hand-wired")_

## Code shape (every layer)

- **No enums, namespaces or other non-erasable TypeScript**, and type-only imports are written `import type`: esbuild and Vite transpile one file at a time. _(`tsconfig.base.json` (`erasableSyntaxOnly`, `verbatimModuleSyntax`) and its comment; `src/renderer/main.tsx` `import type { StudioApi }`)_
- Strictness beyond `strict`: `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch`. A `switch` over a union is exhaustive (`@typescript-eslint/switch-exhaustiveness-check` is an error). _(`tsconfig.base.json`; `eslint.config.js`)_
- **Lint warnings fail the gate** (`eslint . --max-warnings 0`), on `recommendedTypeChecked`. _(`package.json` `check` and `lint` scripts; `eslint.config.js`)_
- **Modules under `src/` use named exports**; default exports appear only where a tool requires one (root `*.config.ts`, `eslint.config.js`). _(`src/renderer/App.tsx` (`App`), `src/renderer/ui/StartupError.tsx` (`StartupError`); `vite.config.ts`, `vitest.config.ts` `export default`)_
- **Relative imports under `src/` and `tests/` are extensionless**; root `*.config.ts` files import with the `.ts` extension because Vite loads them natively. _(`src/renderer/main.tsx` `"./studio/ipc"`; `tsconfig.tools.json` header comment; `vitest.config.ts` `"./vite.config.ts"`)_
- `moduleResolution` is `bundler` in every project. _(`tsconfig.base.json` and its comment; 07 §2 row 18)_

## Logging and error handling

- Main's logger is owned by `.claude/context/main.md` (`## Layout and composition root`).
- A renderer startup failure renders `StartupError` instead of a blank window. _(`src/renderer/main.tsx` `catch` rendering `StartupError`)_
- Fail loudly on a broken seam: `getStudio()` throws before an adapter is installed, `createIpcStudio()` throws when the preload did not load, and an unknown `?scenario=` throws naming the known ones. _(`src/renderer/studio/studio.ts` (`getStudio`); `src/renderer/studio/ipc.ts` (`createIpcStudio`); `src/renderer/studio/fixture.ts` (`createFixtureStudio`))_

## UI conventions every layer meets

- **Elements a test locates carry a `data-testid` attribute**, written inline in JSX; Testing Library's `getByTestId` and Playwright's default test-id locator both read it. _(`src/renderer/App.tsx` `data-testid="versions"`; `src/renderer/ui/StartupError.tsx` `data-testid="startup-error"`; `src/renderer/__tests__/App.test.tsx` (`getByTestId`))_
- Where shared components, routes and screens live, and what they may import, is owned by `.claude/context/renderer.md`.
- HTML reaches the DOM only through `SafeMarkdown`; `innerHTML`-family sinks and `dangerouslySetInnerHTML` elsewhere fail lint. _(`eslint.config.js` (`HTML_SINKS`))_

## Testing bar

- **Runner:** Vitest, with two projects — `node` (shared, main, preload, `tests/contract`, `tests/integration`) and `dom` (jsdom, the renderer, with `tests/setup-dom.ts`). Test APIs are imported from `"vitest"` explicitly; globals are off. _(`vitest.config.ts` (`projects`); `src/renderer/studio/__tests__/ipc.test.ts` `import { afterEach, describe, expect, it } from "vitest"`)_
- **Placement:** a unit or component test lives in a `__tests__/` folder beside the code it tests, inside the same layer, named `*.test.ts` or `*.test.tsx`; a test file under `src/` outside `__tests__/` fails lint. The root `tests/` folder is for cross-layer suites only; Playwright specs are `tests/e2e/{browser,electron}/**/*.spec.ts`. _(`eslint.config.js` "test placement (owner decision 2026-11-26)"; `vitest.config.ts` `include`; `playwright.config.ts` `testMatch`)_
- **Mocking idiom:** fakes go in through the same seam production uses (`installStudio(fake)`), not module mocks; module state is reset with `vi.resetModules()` and a fresh dynamic import; browser globals jsdom lacks are stubbed with `vi.stubGlobal` in `tests/setup-dom.ts`. _(`src/renderer/studio/__tests__/studio.test.ts` (`load`); `src/renderer/__tests__/App.test.tsx` `installStudio`; `tests/setup-dom.ts` (`ResizeObserverStub`); 07 §2 row 20 "Tests call `installStudio(fake)`")_
- **Done means:** `npm run check` (`tsc -b` + ESLint), `npm test` and `npm run format` (Prettier check, default options) all pass — the CI `checks` job runs those three on Node 22 and 24. `research/`, `docs/` and the harness-owned files are outside Prettier. _(`.github/workflows/checks.yml`; `.prettierignore`)_
- **One test file on its own:** `bash devscene-scripts/test.sh <repo-relative test file>`, run from the repository root. The wrapper forwards the path to `npm test`, which is `vitest run`. A unit runs the test files it wrote this way. _(`package.json` `test` script; `devscene.config.json` → `commands.test`)_
- **Tree guards:** a test that reads a tree of this repository's files as text — rather than one module or one fixed file — is registered in `devscene.config.json` → `treeGuards`, with `test` spelled as the path the single-file command takes and `covers` as the repo-relative glob it reads. A task confined to one layer cannot edit `devscene.config.json`; it names the task that registers the guard. _(skeleton rule restated; `devscene.config.json`)_
- Playwright is outside the harness test gate: the end-to-end suites run in CI's `e2e` job in `.github/workflows/checks.yml`, which runs `npm run test:e2e` (`playwright test --project=browser`) — the `browser` project, against the browser-mode build served by `vite preview`. _(`.github/workflows/checks.yml` (`e2e` job) and its header comment; `package.json` `test:e2e` script; `playwright.config.ts` header comment and `webServer`; 07 §3.3)_

## The `general` layer

**Preload** (`src/preload/preload.ts`)

- The preload exposes exactly one object, through `contextBridge.exposeInMainWorld("studio", …)`, written as an explicit object literal that `satisfies StudioApi`. It exposes named, read-only capabilities only — never `ipcRenderer`, never a Node API — and freezes the values it hands over. _(`src/preload/preload.ts` (`studioApi`) and its comment)_
- It is sandboxed and bundled to one CommonJS file by esbuild, because a sandboxed preload can `require` only `electron`; its project has the DOM lib, no ambient types, and references `src/shared` only. _(`scripts/build-main.mjs` comment; `src/preload/tsconfig.json`)_
- When verbs arrive, `src/preload/api.ts` exports `makeStudioApi({ invoke, on, off })` as the explicit literal and `preload.ts` stays the `contextBridge` entry that also sends `hello`; a preload that outgrows that shape is the trigger for its own layer row. _(07 §2 row 13, §7 "A `preload` layer row")_

**Build, packaging and release**

- Vite builds the renderer (`dist/renderer`, browser mode to `dist/browser`); `scripts/build-main.mjs` bundles main and preload as `.cjs` with `electron` external. `package.json` is `"type": "module"` while main and preload ship as CommonJS. _(`vite.config.ts` `build.outDir`; `scripts/build-main.mjs` (`common`))_
- **Browser mode and fixture code never ship:** `dist/browser/**` and source maps are excluded from packaging. _(`electron-builder.yml` `files` and its comment)_
- Root config files may import `src/main/window/csp.ts` only because that file has no imports; the `main` layer document owns it. _(`src/main/window/csp.ts` header comment; `vite.config.ts` `import { CSP }`)_
- **Signing and notarization material never enters the repository.** The identity comes from `CSC_NAME` and `APPLE_KEYCHAIN_PROFILE` in a private env file, and `npm run dist:mac` refuses to run without them. _(`.gitignore` "Signing and notarization material never belongs in this repo"; `README.md` "Signed macOS builds"; `scripts/require-signing-env.mjs` (`required`))_

- **Every `uses:` in `.github/workflows/` pins the action to a full commit SHA**, never a tag or a branch, which can move. A hand-written workflow names the release in a trailing `# vX.Y.Z` comment; the harness-generated `devscene-*.yml` workflows keep it on their own comment line and are re-pinned only by `devscene init --force`. _(owner decision 2026-11-30; `.github/workflows/checks.yml`, `linux-packaging.yml`; `devscene-run.yml` comment "A sha, not a tag")_

**Dependencies**

- Every package is a `devDependency` (everything is bundled; no `node_modules` ship in the asar). Versions are pinned exactly (`save-exact=true`) at the npm `latest` tag, holding back only for a compatibility constraint, which the commit states. Install scripts are off; the install command is `npm ci --ignore-scripts`. _(`package.json`; `.npmrc`; 07 §1 Q5 "Bundling"; commit `0a1d851` body "Every package on its npm `latest` tag, except…"; `devscene.config.json` → `commands.depInstall`)_
- Node `^22.22.2 || ^24.15.0`; CI tests both lines. _(`package.json` `engines`; `.github/workflows/checks.yml` `matrix.node`)_

**Scripts and tooling**

- Plain JavaScript (`scripts/*.mjs`, `eslint.config.js`) is linted without type information; root `*.config.ts` files are type-checked by `tsconfig.tools.json`. _(`eslint.config.js` "Plain JS … is in no tsconfig"; `tsconfig.tools.json` `include`)_
- In `eslint.config.js` the last block setting a rule for a file wins, so a block that sets `no-restricted-imports` restates the shared bans it still needs. _(`eslint.config.js` header note and (`rendererImports`))_

## Commit-message policy

_Imported from the DevScene harness repository's own policy (that repository's `.claude/context/conventions.md` → `## Commit-message policy`) by owner decision, 2026-11-30. Commits before that date use the earlier `<type>(<scope>): <lowercase subject>` form with `build`, `ci` and `test` prefixes; new commits do not._

- **Subject form:** `<prefix>: <Description>`, with no scope, at most 72 bytes.
- **Prefix vocabulary — closed:** `feat`, `fix`, `refactor`, `docs`, `chore`, `research`. Any other token is not a legal `commit_prefix`.
- **Prefix per commit class:**

  | Commit class | Prefix |
  |---|---|
  | New work — a story task's commit | The token derived from the branch name. It yields only `feat`, `fix`, `refactor` or `chore`, so a task on a `docs_` or `research_` branch commits as `chore`. |
  | A fix to existing work — the review-fix loops' commits | `fix` |
  | A user-review fix item | The token its severity mapping names. |
  | Restructuring existing work with no behaviour change | `refactor` |
  | A change confined to documentation prose, other than a research record | `docs` |
  | A research or measurement record under `research/` | `research` |
  | Build tooling, configuration, dependencies, CI workflows, tests-only changes and other housekeeping outside the flow | `chore` |
  | A run artifact the flow emits on its own behalf | Its fixed form below. |

  `none` never arises: every class above carries a token.

- **Capitalisation:** the first word after the prefix is capitalised (`fix: Add foo`, not `fix: add foo`).
- **Body:** optional; wrapped prose or `- ` bullets saying what changed and why, citing 07 sections and Issues. _(`git log` bodies of `0a1d851`, `5a3ee7e`)_
- **The ` (#N)` suffix** on `dev` subjects comes from the GitHub squash merge; a branch commit does not write one. _(`git log`: squashed branch subjects in merge bodies carry none)_
- **Attribution trailers are forbidden:** no `Co-Authored-By:`, no `Claude-Session:`, no trailer naming an agent, a model or a session.
- **Merge commits** that `devscene-scripts/refresh-branch.sh` writes are bound by the trailer ban only: the message is `Merge branch '<base>' into <branch>` or `Merge remote-tracking branch 'origin/<base>' into <branch>`, as git spells it.
- **Fixed-form subjects** are passed byte-for-byte by the commit point that owns them and are exempt from the capitalisation rule and from the length cap (`<branch>`, `<entry-id>` and `K` are substituted, nothing else varies):
  - `chore: add code review for <branch>`
  - `chore: Mark UI test K passing for <branch>`
  - `chore: Add task plan for <branch>`
  - `chore: Add UI-test plan for <branch>`
  - `chore: Add flow-progress ledger for <branch>`
  - `chore: Flow progress <entry-id> for <branch>`
  - `chore: Add branch statistics for <branch>`
  - `chore: Update branch statistics for <branch>`
  - `chore: Add user-review fix plan for <branch>`
  - `chore: Record lessons for <branch>`
  - `chore: Log dispatch additions for <branch>`
  - `chore: Log improvement observations for <branch>`
  - `chore: Record clarification digest for <branch>`
  - `chore: Commit re-screened input edit for <branch>`
  - `chore: add user review for <branch>`
  - `chore: add task prompt for <branch>`
  - `chore: add docs checklist for <branch>`

  _Provenance: the fixed-subject probe run over the harness plugin tree and `devscene-scripts`. Omitted on purpose: `chore: add qa review for <branch>` — the surrounding text forbids emitting it (`plan_orchestration_instructions_core.md`, "do **not** ask the committer to emit"); `chore: Flow progress A1.5f for <branch>` — a worked example (`autonomous_pause_and_ledger.md`, "e.g."); `chore: Mark UI test N passing for <branch>` — a prose restatement of the committer's `K` form (`plan_orchestration_instructions_core.md`); the `chore: Add branch statistics for ${branch}` line in `hooks/autonomous-script-allowlist-guard.sh` — a worked example in a guard comment, its subject already listed. A fixed subject carrying no `<branch>`, `<entry-id>` or `K passing` token falls outside the probe, so adding one means widening it._

## Parity

Single implementation: no reference implementation, `phases.parity` is off. _(`devscene.config.json` → `phases.parity`)_

## Example — the shape a rule takes here

> The renderer reaches the outside world only through `getStudio()`. `src/renderer/main.tsx` picks the `StudioApi` adapter by `import.meta.env.MODE`, loads the fixture with a dynamic import so the Electron build carries no fixture code, and installs it once before the first render; `src/renderer/studio/ipc.ts` throws "Preload failed: window.studio is missing." instead of falling back to fixtures. A component that read `window.studio` itself would work in Electron and break browser mode, Playwright and every test that installs a fake.

## Not determined

- Localization, theming tokens, sizing accessors, storage-key constants, a shared helper that applies `data-testid`, and renderer-side logging: neither the tree nor 07 states a rule for any of them. Settled by an owner decision recorded here or in `.claude/context/renderer.md`.

_Provenance: existing mode. This pass read `devscene.config.json`, `package.json`, `.npmrc`, `.gitignore`, `.gitattributes`, `.prettierignore`, the root and every per-project `tsconfig*.json`, `eslint.config.js`, `vite.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `electron-builder.yml`, `scripts/`, `.github/workflows/checks.yml` and `linux-packaging.yml`, every source file under `src/` and `tests/`, `README.md`, `research/architecture-research/07-recommendation.md`, the git history's subjects and bodies, and the fixed-subject probe output over the harness plugin and `devscene-scripts`. Rules attributed to 07 are design decisions carried over from it; the code neither confirms nor contradicts them. A corpus fix pass re-read `src/main/main.ts`, `src/preload/preload.ts`, `src/shared/contract/studio-api.ts` and 07 §2–§3.5, and marked main's IPC registration and read-model rules as 07 design decisions rather than code shape. A later corpus fix pass reduced the shared-internal dependency, main-logger and renderer-layout rules to pointers at the layer documents that own them; a further corpus fix pass reduced the `tests` row of `## Layers` to a pointer at `.claude/context/tests.md`, which owns that folder's layout. An owner-decision pass on 2026-11-30 imported the commit-message policy from the DevScene harness repository, recorded SHA pinning for workflow actions, and dropped the 07 version entry after 07 was updated._
