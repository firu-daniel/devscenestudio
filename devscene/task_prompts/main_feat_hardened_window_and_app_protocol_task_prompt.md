# main feat_hardened_window_and_app_protocol

The first Electron-side branch of Day 2 in *Validation spike (Issue #1 item 1a): checklist*. It gives the main process its skeleton and moves the window to the hardened shape 05 and 07 settled: every window is created in `src/main/window/` with one set of secure `webPreferences` and one session policy, and the renderer is served from a confined `app://studio` origin with the `CSP` constant as a response header. The meta CSP and `loadFile` go. Two Playwright `_electron` specs prove the packaged-shape app launches, exposes only `window.studio`, and refuses path traversal on `app://`. The IPC and preload work, the process runner and the live sources build on this. It covers the window half of the Day 2 line "Preload with intent verbs only; `contextIsolation`, `sandbox`, the fuse set, and a confined `app://` handler…" (the fuse set itself is a later Day 2 branch).

It builds on *renderer feat_rendering_pipeline_and_e2e*, now on `dev`. `src/main/window/csp.ts` holds the 05 §4 policy with Trusted Types; `vite preview` serves it as a header, and the production build still carries it in a `<meta>` tag added by the `studio-csp-meta` plugin in `vite.config.ts`. `src/main/main.ts` still creates the window inline and calls `loadFile`. The architecture is settled in `research/architecture-research/05-security-architecture.md` §1 (rows 2 and "Navigation / window-open / permissions denied"), §4, and Risk 1, and in `07-recommendation.md` §2 rows 9, 12, 15, 21, §3.1 (`main/`), §3.2, and §4.2 steps 1, 2 and 11. Read those.

## Decided

- **Main lint bans come first** (07 §4.2 step 1, §3.2), before the code they police: runtime `electron` only in `src/main/main.ts`, `src/main/window/**` and `src/preload/preload.ts` (`import type` elsewhere, `allowTypeImports`); `new BrowserWindow` only in `window/`; no `setAsDefaultProtocolClient`; no `process.getBuiltinModule`; `ipc/`, `app/` and `adapters/` never import `window/` except `csp.ts`. Bans for folders that do not exist yet (`child_process`, `node:fs`, `ipcMain`) may land now, so later branches inherit them.
- **Composition root** `src/main/main.ts`, hand-wired (07 §3.4): single-instance lock, `app.enableSandbox()`, the logger as a plain module in `src/main/log/` with its directory injected from `app.getPath("logs")` (07 §2 rows 12, 22), and `APP_ORIGINS` computed once there and injected (07 §2 row 9). In a packaged build `APP_ORIGINS` is `['app://studio']` alone. No dev origin in this branch: `scripts/dev.mjs` belongs to *Harness-ready code*, the parent's item 2.
- **`src/main/window/hardening.ts`** exports `secureWebPreferences(preloadPath)` and `applySessionPolicy(…)` only (05 §4 table): `contextIsolation`, `sandbox`, `nodeIntegration: false`, `webSecurity`, `webviewTag: false`, `navigateOnDragDrop: false`, `spellcheck: false`. Permission request, check and device handlers deny. In one `web-contents-created` listener, navigation, frame navigation and redirects are prevented except a same-origin reload, `setWindowOpenHandler` denies, and `will-attach-webview` is prevented. External links: there is no `externalLinks` adapter yet, so window-open just denies.
- **`app://studio` via `protocol.registerSource`** (07 §2 row 15), with the `CSP` constant in the route's `headers`. The scheme is registered privileged as `standard` and `secure`, never `bypassCSP`. Fallback, only if `registerSource` misbehaves: `protocol.handle` with decode-then-`path.relative` confinement (01 §6), stated in the plan.
- **The meta CSP and `loadFile` are removed**, and the window loads `app://studio/index.html`. Browser mode keeps the header from `vite preview`, so the security gates on `vite preview` are unchanged (07 §2 row 9).
- **Electron is 45.6.2 on `dev` before this run starts**, bumped by hand: a run does not change dependency versions. 45.6.1 (2026-12-03) carried upstream security backports. _(Decided 2026-12-09.)_
- **Two `_electron` smoke specs** under `tests/e2e/electron/` run on the unpackaged `dist/` with `ELECTRON_RUN_AS_NODE` unset (07 §4.2 step 11, §8 check 10): (1) the app launches, the renderer reaches the board, and `window.studio` exposes exactly the `StudioApi` keys and no `require`, `process` or `ipcRenderer`; (2) traversal: `app://studio/../…` and its encoded forms return no file. The `CSP` response header on `app://` is asserted too.
- **Nothing beyond the window**: no `ipc/`, `subscriptions`, preload changes, process runner, adapters or fuses. Those are the next Day 2 branches.

## Leads

_Starting points, not requirements. The planning session decides what holds._

- **`registerSource` is Experimental** in Electron's protocol docs (confirmed on electronjs.org/docs/latest/api/protocol, 2026-12-09) and is present in the installed `electron.d.ts` (`registerSource(scheme, source)`). A later Electron fix made `registerSource` schemes apply the same fetch rules as `protocol.handle` ones. A scheme has either a handler or a source, not both.
- **`privileged` scheme registration** must happen before `app` is ready, so it sits at the top of `main.ts`.
- **Hash routing** (07 §2 row 24) should work unchanged on `app://studio/index.html#/…`; the `_electron` spec is where it shows. Run detail is a lazy chunk, so the spec opening it also checks that chunks load from `app://`.
- **`vite.config.ts`:** dropping the `studio-csp-meta` plugin must leave `preview.headers` and the dev-only CSP as they are. The Playwright `browser` project and the XSS corpus are the check.
- **`playwright.config.ts`** already declares an `electron` project (`testMatch: "electron/**/*.spec.ts"`) and `package.json` has `test:electron`. Whether the `webServer` block must be skipped for that project is the plan's call.
- **CI:** the `e2e` job in `.github/workflows/checks.yml` runs only `--project=browser`. Running `tests/e2e/electron/` in CI needs a workflow change, which a run cannot push (lessons ledger, Run scope). The owner adds an `e2e-electron` job (Xvfb, the Electron binary download, the SUID `chrome-sandbox`, `npm run test:electron`) on `dev` before this run starts, so this branch's PR runs the specs. If it is missing, the plan parks with the exact job rather than editing the workflow.
- **The harness gate does not run Playwright** (`playwright.config.ts` header). Say in the plan which claims only the PR's CI, or a local run on the owner's Mac, proves.
- **`.claude/context/main.md` goes stale with this branch, and the run does not edit it** (a run cannot write under `.claude/`). The document says the `window/` rules "bind from 07 §4.2 step 2 on", and its "Window and renderer security" section describes `createMainWindow` with inline `webPreferences` and `loadFile`. Record what the document must now say as an owner follow-up after merge, in the Done summary, rather than parking.

## Not this branch's work

- `ipc/register.ts`, `ipc/subscriptions.ts`, the preload's `api.ts` and `hello`, `channels.ts`/`schemas.ts`, `getRunDetail`'s main handler and the `tests/contract/` check: the IPC and preload branch.
- `process/`, `adapters/transport/`, the `PATH` probe, `ProcessRegistry` and quit cleanup, the argv fuzz: the process-runner branch.
- `gh` polling, the stub `runs watch` stream, the log tail from a child, the scheduler, the reload/crash subscription check: the live-sources branch.
- `electronFuses`, release assertions, electron-updater, the x64 target, the start modal, `perf/sampler.ts`: the start-modal and release-checks branch.
- `scripts/dev.mjs` and the guarded dev origin: *Harness-ready code*, the parent's item 2.
- The board follow-ups (theming, card content, column scrolling, page state on back): parked in "Board follow-ups from the Day 1 walk-through".




---

Started from https://github.com/firu-daniel/devscenestudio/issues/37 by @firu-daniel, who applied the label `devscene` at 2026-12-09T14:52:12Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
