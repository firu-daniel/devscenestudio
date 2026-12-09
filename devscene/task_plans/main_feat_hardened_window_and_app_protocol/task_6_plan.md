### Task 6 — Rewrite `src/main/main.ts` as the hand-wired composition root and drop `loadFile`

**Goal:** Make `src/main/main.ts` the hand-wired composition root that 07 §3.4 and the task prompt describe. It:

- registers the privileged `app` scheme before `ready`;
- takes the single-instance lock and calls `app.enableSandbox()`;
- creates the logger from `app.getPath("logs")` and computes `APP_ORIGINS` once;
- at `ready`, registers the `app://studio` source, applies the session policy and opens the window on `app://studio/index.html`.

The inline `webPreferences`, the per-window handlers and `loadFile` go.

**Depends on:** Tasks 2, 3, 4 and 5. This task calls their exports with these exact contracts:

- **Task 3** (`./window/app-protocol`): `APP_SCHEME_PRIVILEGES`, a `CustomScheme` for `app` with `standard`, `secure` and `supportFetchAPI`; `APP_ORIGIN = "app://studio"`; `APP_ENTRY_URL = "app://studio/index.html"`; and `registerAppProtocol(protocol: Pick<Protocol, "registerSource">, rendererRoot: string): void`, which throws on a relative root.
- **Task 2** (`./window/hardening`): `applySessionPolicy({ app, session, appOrigins, onDenied })`. Here `session` is any object with the three permission-handler setters, and `onDenied` is `(event: string, url: string) => void`.
- **Task 4** (`./log/logger`): `createLogger(dir: string): Logger`, with `info`, `warn` and `error` taking `(event: string, detail?)`, plus `flush()`.
- **Task 5** (`./window/main-window`): `createMainWindow({ BrowserWindow, preloadPath, entryUrl, appOrigins }): BrowserWindow`, which throws unless the entry URL's origin is in `appOrigins`.

**Where this task stops.** No `ipc/`, no `subscriptions`, no `ProcessRegistry` or quit cleanup, no scheduler wiring and no dev origin. Those belong to the next Day 2 branches and to *Harness-ready code* (task prompt "Not this branch's work"). `main.ts` stays free of exports (`.claude/context/main.md` `## Not determined` observes it exports nothing). Task 1's lint exemption for `new BrowserWindow` in this file becomes unnecessary once this task lands, and **Task 10** removes it.

### Targets

- `src/main/main.ts`.

**Work:**

- [ ] **Module top, before `ready`.** In this order:
  1. `protocol.registerSchemesAsPrivileged([APP_SCHEME_PRIVILEGES])`. It must run before `app` is ready (task prompt "Leads").
  2. `app.enableSandbox()`, the global backstop (05 §1 row 2).
  3. `if (!app.requestSingleInstanceLock()) { app.quit(); }`. Otherwise go on to wire the rest. On `second-instance`, restore and focus the existing main window if there is one. Hold the window reference in a module-level `let mainWindow: BrowserWindow | undefined`.
- [ ] **Computed once.** `const APP_ORIGINS: readonly string[] = Object.freeze([APP_ORIGIN]);` with a comment citing 07 §2 row 9: `['app://studio']` alone, because the guarded dev origin arrives with `scripts/dev.mjs` in *Harness-ready code*.
- [ ] **Inside `void app.whenReady().then(…)`.** In this order:
  1. `const log = createLogger(app.getPath("logs"));` then `log.info("app-ready", { electron: process.versions.electron })`.
  2. `registerAppProtocol(protocol, path.join(__dirname, "..", "renderer"))`. This keeps the `dist/` layout rule of `.claude/context/main.md` `## Build and runtime`.
  3. `applySessionPolicy({ app, session: session.defaultSession, appOrigins: APP_ORIGINS, onDenied: (event, url) => log.warn("denied", { event, url }) })`.
  4. `mainWindow = createMainWindow({ BrowserWindow, preloadPath: path.join(__dirname, "..", "preload", "preload.cjs"), entryUrl: APP_ENTRY_URL, appOrigins: APP_ORIGINS })`.
  5. Attach `mainWindow.webContents.on("render-process-gone", (_e, details) => log.error("render-process-gone", { reason: details.reason }))`.
  6. Keep the existing `activate` handler: it recreates the window through the same `createMainWindow` call when `BrowserWindow.getAllWindows()` is empty.
- [ ] **Keep and remove.** Keep `window-all-closed` → `app.quit()` except on macOS. Remove the local `createMainWindow`, the inline `webPreferences`, the inline `setWindowOpenHandler` and `will-navigate` handlers (Task 2's listener now covers every webContents) and the `loadFile` call. Runtime `electron` imports are `app`, `BrowserWindow`, `protocol` and `session`, all allowed in this file by Task 1.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes. `main.ts` contains no `new BrowserWindow`, no `loadFile` and no `webPreferences` literal: grep for all three.
- `registerSchemesAsPrivileged`, `enableSandbox` and `requestSingleInstanceLock` sit at module level, outside the `whenReady` callback. `registerAppProtocol` and `applySessionPolicy` run inside that callback, before `createMainWindow`.
- The end-to-end proof is Task 8's spec, run by the PR's `e2e-electron` CI job: the app opens on `app://studio/index.html` and reaches the board. The harness gate does not run Playwright.

**Deviations from plan:**

- Work steps 4–6: the `createMainWindow` call and the `render-process-gone` listener sit in one local helper, `openMainWindow(log)`, used at `ready` and by `activate`, so a window recreated on `activate` also logs `render-process-gone` and is held in `mainWindow` for `second-instance`. The helper constructs no window itself (it calls Task 5's `createMainWindow`) and writes no `webPreferences`.
- Work step 3: the "otherwise wire the rest" branch is an `else` at module level holding `second-instance`, `whenReady` and `window-all-closed`; `registerSchemesAsPrivileged`, `enableSandbox` and `requestSingleInstanceLock` stay at module level outside the `whenReady` callback.
- Verification bullet 3 (the end-to-end proof through Task 8's spec in the `e2e-electron` CI job): not run, and no phase of this flow runs it; it rests on CI. This unit's evidence is the `bash devscene-scripts/typecheck.sh` run (`PASS: typecheck`, covering `tsc -b`, `eslint . --max-warnings 0` and `prettier --check .`) and a `grep -nE "new BrowserWindow|loadFile|webPreferences" src/main/main.ts` that matched nothing.
