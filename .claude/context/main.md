# The `main` layer

> **Read this when:** the change you are implementing or reviewing lands in `src/main` — the Electron main process: app lifecycle, windows, IPC handlers, the read-model, and every privileged act. **Skip when:** it lands in `src/shared`, `src/renderer`, `tests` or the `general` catch-all (which includes `src/preload`); each has its own document, and the rules spanning all layers live in `.claude/context/conventions.md`, which this document assumes has been read.

**Purpose.** The rules the `main` layer's implementer and its reviewer both read before they start.

Rules marked _(07 …)_ are design decisions carried over from `research/architecture-research/07-recommendation.md` ("07"); the code under `src/main` neither confirms nor contradicts them. Rules citing a file were read off that file.

## What this layer is and is not

- **Main owns:** the Electron `app` lifecycle, window creation and hardening, the IPC handlers, the read-model and its subscriptions, polling and scheduling, spawning `gh`/`git`/harness processes, file access, native dialogs, logging. _(`src/main/tsconfig.json` header comment "Node + Electron main process"; 07 §3.1 `main/`)_
- **Main does not own:** UI or anything rendered in the window (`renderer`); the object exposed on `window.studio` (`src/preload`, `general`); types and pure functions another process also needs (`shared`). A pure function or type the renderer also needs goes in `src/shared`, not here. _(07 §3.1; `.claude/context/conventions.md` "Layers")_
- Main renders no UI except native dialogs; UI rules are owned by `.claude/context/conventions.md` (`## UI conventions every layer meets`) and `.claude/context/renderer.md`. Main's part of navigation is that the window never navigates (below).

## Dependencies

- **The `main` project references `src/shared` only, has Node types and no DOM** (`lib: ["ES2024"]`, `types: ["node"]`). The cross-process ban and its enforcement are owned by `.claude/context/conventions.md` "Dependency direction". _(`src/main/tsconfig.json`)_
- **Runtime `import … from "electron"` only in `src/main/main.ts` and `src/main/window/**`;** everywhere else `import type`. `dialog`, `shell` and `ipcMain` are injected by the composition root into `adapters/electron/` and `ipc/register.ts`, so those modules unit-test in Vitest without Electron. _(07 §2 row 12, §3.2)_
- Inside main _(07 §3.2)_:
  - `app/` imports only `ports/` and `src/shared`;
  - `child_process` only in `adapters/transport/`, and only `process/runner.ts` imports `adapters/transport/`; no `process.getBuiltinModule`;
  - `ipcMain` reaches only `ipc/register.ts`; no `setAsDefaultProtocolClient`;
  - `node:fs` only in `adapters/fs/`, `log/` and `perf/`; no `*Sync` call after bootstrap;
  - `ipc/`, `app/` and `adapters/` never import `window/`, except `window/csp.ts`;
  - `app/scheduler.ts` imports no Electron; `main.ts` feeds window `show`/`hide`/`minimize` and the `setVisible` verb into `scheduler.setActivity`.
- These bans are lint rules by design. _(07 §3.2 "Enforced by" column)_

## Layout and composition root

- **`src/main/main.ts` is the composition root:** hand-wired, it creates the services and injects their dependencies (Electron objects, `APP_ORIGINS` computed once from `app.isPackaged` and the dev URL, the log directory from `app.getPath("logs")`, the resolved executable paths). _(07 §2 rows 9, 12, 22, §3.4 "Composition root, hand-wired")_
- **Main's logger is a plain module in `src/main/log/`, not a port**, and `main.ts` injects its directory (`app.getPath("logs")`). The port rule below does not apply to it. _(07 §2 rows 12, 22; §3.1 `log/` "logger (plain module, not a port; log dir injected by main.ts)"; `.claude/context/conventions.md` "Logging and error handling")_
- **Folders follow 07 §3.1:** `app/` (services per area), `ports/`, `adapters/{gh,git,harness,transport,fs,electron}/`, `process/`, `ipc/`, `window/`, `log/`, `perf/`. A port is added only where a second implementation or a test fake exists (owned by `.claude/context/conventions.md` "Where new code goes"). _(07 §3.1)_
- **Generated harness types live in `src/main/adapters/harness/schema/` and are never hand-edited.** Raw harness and `gh` JSON is mapped to `src/shared/domain` types in its adapter; the cross-layer wire rule is owned by `.claude/context/conventions.md` "Wire surface". _(07 §2 row 2)_
- File naming (kebab-case `.ts`, `__tests__/`) is owned by `.claude/CLAUDE.md` "File naming conventions".

## Window and renderer security

- **The window's `webPreferences` set `contextIsolation: true`, `sandbox: true`, `nodeIntegration: false`, `webSecurity: true`,** and load the bundled preload. _(`src/main/main.ts` (`createMainWindow`); 07 §3.1 `window/` `hardening.ts` (`secureWebPreferences`))_
- **Until 07 §4.2 step 2 lands, the window is created in `src/main/main.ts` (`createMainWindow`)**, which writes its `webPreferences` inline and calls `loadFile` with the meta CSP. A window change before then edits it there; 07's `window/` rules (`new BrowserWindow` only in `window/`, `secureWebPreferences` in `window/hardening.ts`, `app://` via `protocol.registerSource` with the CSP as a header) bind from that step on. _(07 §3.1 note under the tree, §3.2, §4.2 step 2; `src/main/main.ts` (`createMainWindow`); `src/main/window/csp.ts` "Day 2 serves it from app:// and drops the meta")_
- **The renderer never opens windows or navigates away from the app's own page:** `setWindowOpenHandler` returns `{ action: "deny" }` and `will-navigate` is prevented. _(`src/main/main.ts` comment "The renderer never opens windows or navigates away from the app's own page.")_
- **The renderer's Content-Security-Policy is the `CSP` string constant in `src/main/window/csp.ts`, and that file has no imports** — `vite.config.ts` imports it into the renderer build. _(`src/main/window/csp.ts` header comment "No imports: build tooling reads this file too."; `vite.config.ts` `import { CSP }`; 07 §2 row 21)_
- **Security-relevant confirmations are native dialogs shown by main** (owned by `.claude/context/conventions.md` "Cross-layer flow"). Act services take a `Confirmed<ActPreview>`; argv repo slots take `TrustedRepo`/`BranchName`, and no argv slot takes `FreeText`; main mints these brands. _(07 §3.2, §3.4 "Branded types")_
- **Every spawn goes through `process/argv.ts` builders and `process/runner.ts`** (environment allowlist, `KnownExe` paths resolved at startup, cwd `$HOME`). _(07 §3.4 "One argv builder", §2 row 22)_
- `log/` and `perf/` only append to Studio's own files under the injected directory, never a repository path. _(07 §2 row 22)_
- `perf/sampler.ts` is active only with `STUDIO_PERF=1`. _(07 §3.1 `perf/`)_

## IPC, live state and the read-model

The cross-layer rules — `register(verb, schema, fn)`, `Result` values, the read-model as source of truth and the push vocabulary — are owned by `.claude/context/conventions.md` "Cross-layer flow". Main's own consequences _(07 §2 rows 4–8, 16, 17, 19; §3.5)_:

- `ipc/register.ts` checks the sender (origin, main frame, null), validates with the verb's TypeBox schema from `src/shared/contract/schemas.ts`, applies a byte cap, and returns closed error codes. Channel names come from `src/shared/contract/channels.ts`, never a literal.
- Subscriptions are keyed `(webContents.id, topic, key)`; `subscribe` is idempotent; `hello`, `render-process-gone` and `destroyed` drop a webContents' subscriptions. The `hello` and `subscribe` handlers update the registry synchronously before any `await` _(07 §2 row 4 "Rule: main's `hello` and `subscribe` handlers update the registry synchronously before any `await`")_.
- A source runs while it has a subscriber. The first `subscribe` snapshot awaits the `gh` fetch started at `ready`; no `getBoard` verb is added.
- Log lines are sent as `log:lines` batches of at most 500 lines, flushed every 50 ms visible and every 1 s hidden; each line carries main's `seq`. Main's ring holds 10k lines per run. No `reset` message type is added.
- Polling: visible uses the focused cadence; hidden slows to about 5 min with PRs off. Main slows itself; its timers are never throttled.

## Build and runtime

- **Main is bundled by esbuild into one CommonJS file, `dist/main/main.cjs`** (platform `node`, target `node24`, `electron` external). The `main` project is `noEmit`: `tsc` only type-checks it. _(`scripts/build-main.mjs` (`common`, `entryPoints: { main: … }`); `package.json` `main`; `src/main/tsconfig.json` `noEmit`)_
- **Paths to the other bundles are built from `__dirname` against the `dist/` layout** — `../preload/preload.cjs` and `../renderer/index.html`. Changing an `outdir` in `scripts/build-main.mjs` or `outDir` in `vite.config.ts` changes these paths too. _(`src/main/main.ts` (`createMainWindow`); `scripts/build-main.mjs` `outdir`; `vite.config.ts` `build.outDir`)_
- The window is created with `show: false` and shown on `ready-to-show`. _(`src/main/main.ts` (`createMainWindow`))_
- The app quits when every window is closed, except on macOS, and `activate` recreates the window when none is open. _(`src/main/main.ts` `window-all-closed`, `activate`)_
- A promise main does not await is marked `void` (`void app.whenReady()`, `void window.loadFile(…)`). _(`src/main/main.ts`)_

## Done

- **Tests:** unit tests in `src/main/**/__tests__/<module>.test.ts`, run in Vitest's `node` project. Fakes are injected through the same parameters the composition root uses; the runner and mocking idiom are owned by `.claude/context/conventions.md` "Testing bar". _(`vitest.config.ts` `include` `src/{shared,main,preload}/**/*.test.ts`; 07 §2 row 12)_
- **One test file on its own:** the command is owned by `.claude/context/conventions.md` `## Testing bar` ("One test file on its own"); for this layer the path takes the form `src/main/<path>/__tests__/<module>.test.ts`.
- **Gates:** `npm run check`, `npm test`, `npm run format` (owned by `.claude/context/conventions.md` "Testing bar").
- **A new adapter:** its integration test is owned by `.claude/context/tests.md` `## The required set that accompanies a new unit`. Main's part: the adapter is written so a stub in `tests/stubs/` can drive it. _(07 §4.2 row 6 "`tests/stubs/` + one integration test per adapter")_
- **A new verb:** main's part is the handler registered through `register` with its schema; the full set across layers and its order are owned by `.claude/context/conventions.md` "Cross-layer flow".
- **Commit messages:** owned by `.claude/context/conventions.md` "Commit-message policy".

## Example — the shape a rule takes here

> The renderer never opens a window or navigates away from the app's own page. `src/main/main.ts` (`createMainWindow`) denies every `window.open` through `setWindowOpenHandler(() => ({ action: "deny" }))` and calls `preventDefault()` on `will-navigate`. A window created without both hands renderer content a way out of the sandboxed, CSP-bound page.

## Not determined

- How a main dependency ban is enforced before its `eslint.config.js` block exists: 07 §3.2 gives "Lint" for every main row and the `eslint.config.js` header says "Main's rules arrive with the Day 2 main-process work."; neither states the interim. Settled when main's `eslint.config.js` blocks land or the owner states it.
- Whether the composition root may export anything: `src/main/main.ts` exports nothing as observed, and neither 07 nor the tree states a rule. Settled by an owner decision recorded here.
- Logger call shape: 07 fixes where the logger lives and how its directory arrives, but neither 07 nor the tree states its API (levels, fields) or whether `console` is allowed in main meanwhile. Settled by the logger module or an owner decision recorded here.
- Unawaited-promise handling: `void` is observed; whether a rejected promise must be logged or caught is not stated. Settled by an owner decision recorded here.
- Storage keys and settings: 07 §7 defers the `Settings` port and `adapters/fs/settings.ts` to the first persisted setting; key naming and ownership are unsettled. Settled when that setting lands.
- Reviewer finding not applied — (3) the `hello`/`subscribe` "synchronously before any `await`" sentence is unattributed; reason: 07 §2 row 4 states it verbatim ("Rule: main's `hello` and `subscribe` handlers update the registry synchronously before any `await` [inferred]"), so the sentence stays and now cites that row directly; settled by the reviewer re-reading 07 §2 row 4.

_Provenance: existing mode. This pass read every file under `src/main`, `scripts/build-main.mjs`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`, `package.json`, `tsconfig.json`, `tsconfig.base.json`, `electron-builder.yml`, `README.md`, `research/architecture-research/07-recommendation.md` §2, §3, §4.2 and §7, and `.claude/context/conventions.md` as the vocabulary anchor; the corpus fix pass read `.claude/context/tests.md` and `.claude/context/renderer.md` as the findings' evidence. An owner-decision pass on 2026-11-30 turned the window-code conflict into the interim rule under `## Window and renderer security`, after 07 §3.1 gained the matching note._
