### Task 8 — `_electron` launch helper and the launch / preload-surface / CSP-header spec

**Goal:** Write the first Playwright `electron` spec, on the unpackaged `dist/` with `ELECTRON_RUN_AS_NODE` unset (07 §4.2 step 11; task prompt "Decided", smoke spec 1). It proves:

- the app launches on `app://studio/index.html` and the renderer reaches the board;
- `window.studio` exposes exactly the `StudioApi` keys, and the page has no `require`, `process` or `ipcRenderer`;
- `app://` serves the `CSP` constant as a response header, and the served HTML carries no meta CSP;
- hash routing works, and the lazy run-detail chunk loads from `app://`;
- window-open, navigation and permission requests are denied end to end.

The spec also provides the launch helper that Task 9 reuses.

**Depends on:** Task 6, which wires the app. The spec relies on these contracts from earlier tasks:

- The window loads `app://studio/index.html` (Task 3's `APP_ENTRY_URL`, loaded by Task 5's `createMainWindow`).
- `app://studio` is a `protocol.registerSource` scheme whose route adds `Content-Security-Policy: <CSP>`, with `CSP` imported from `src/main/window/csp.ts` (Task 3). That file has no imports, so this suite may import it, as `vite.config.ts` does (`.claude/context/tests.md` `## Dependencies`: `tests` may import `src/main` source).
- Every webContents denies window-open, prevents navigation other than a same-URL reload, and denies every permission request (Task 2's `applySessionPolicy`, called by Task 6).
- `main.ts` takes the single-instance lock (Task 6), so two launches sharing a user-data directory would make the second one quit at once.
- The preload is unchanged. Its `getRunDetail` resolves `err` with `RunDetailErrorCode.NotImplemented` (`src/preload/preload.ts`), so the run-detail route renders `data-testid="run-detail-error"`.

**Where this layer stops.** This spec runs **outside the harness test gate**. The PR's `e2e-electron` CI job runs it, under Xvfb on the `npm run build` output (`.github/workflows/checks.yml`, already present). It can also run locally with `npm run build && npm run test:electron`. This task changes no `src/` file and no config. `playwright.config.ts` stays as it is:

- its `electron` project already matches `electron/**/*.spec.ts`;
- the global `webServer` block costs the `e2e-electron` job one browser-mode build but breaks nothing;
- per-launch user-data directories make parallel workers safe without a `workers` setting.

### Targets

- `tests/e2e/electron/launch-studio.ts` (new) — the launch helper.
- `tests/e2e/electron/launch.spec.ts` (new).

**Work:**

- [ ] **`launch-studio.ts`: `export async function launchStudio(): Promise<{ app: ElectronApplication; page: Page; close(): Promise<void> }>`.** It does the following:
  - resolves the repository root from the helper's own location (`fileURLToPath(new URL("../../..", import.meta.url))`), never from `process.cwd()`;
  - creates a fresh user-data directory with `mkdtemp(path.join(os.tmpdir(), "studio-e2e-"))`;
  - builds `env` from `process.env` with `ELECTRON_RUN_AS_NODE` deleted and `undefined` values dropped;
  - calls `_electron.launch({ args: [root, `--user-data-dir=${dir}`], cwd: root, env })`, then takes `page = await app.firstWindow()` and waits for `domcontentloaded`.

  `close()` closes the app and removes the directory. Never pass `--no-sandbox`: CI sets up the SUID sandbox so the sandbox stays on. The header comment states why there is one user-data directory per launch (the single-instance lock) and why `ELECTRON_RUN_AS_NODE` is unset (07 §4.2 step 11).
- [ ] **Spec "launches on app://studio and reaches the board".** Assert:
  - `page.url()` starts with `app://studio/index.html`;
  - `page.getByTestId("board")` is visible;
  - `page.locator('meta[http-equiv="Content-Security-Policy"]')` has count 0. The meta tag stays until Task 10 removes the Vite plugin, and the PR's CI runs on the finished branch.
  - The served response carries the header. Read it from the main process with `app.evaluate(async ({ net }, url) => { const r = await net.fetch(url); return { status: r.status, csp: r.headers.get("content-security-policy"), body: await r.text() }; }, "app://studio/index.html")`. Assert status 200, `csp === CSP`, and a body that does not contain `http-equiv="Content-Security-Policy"`.
- [ ] **Spec "exposes only window.studio".** Keep a `STUDIO_API_KEYS` literal typed against `StudioApi` (`import type` from `src/shared/contract/studio-api.ts`). Pair it with a compile-time check that it lists every `keyof StudioApi`, so a new verb breaks this spec at `tsc -b`. Assert:
  - `Object.keys(window.studio).sort()` equals the sorted list;
  - `typeof require`, `typeof process` and `typeof ipcRenderer` are each `"undefined"` on `window`;
  - `"ipcRenderer" in window.studio` is `false`.
- [ ] **Spec "hash routing and the lazy run-detail chunk load from app://".**
  1. Before navigating, install a `securitypolicyviolation` collector with `page.evaluate`, and a `pageerror` collector with `page.on`.
  2. Set `location.hash = "#/run/" + encodeURIComponent("fixture/x")`.
  3. Assert that `page.getByTestId("run-detail-error")` becomes visible. This proves the chunk was fetched and run under the header CSP and Trusted Types.
  4. Assert that the page URL is still on `app://studio/index.html#/run/…`.
  5. Assert that both collectors are empty.
- [ ] **Spec "the session policy denies window-open, navigation and permissions".** Assert:
  - `page.evaluate(() => window.open("https://example.com/"))` returns `null`, and `app.windows()` still has length 1;
  - after `page.evaluate(() => { location.href = "https://example.com/"; })`, the page URL is still on `app://studio/index.html`;
  - `page.evaluate(() => Notification.requestPermission())` resolves `"denied"`.

  Each test calls `launchStudio()` and closes it in `afterEach`.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes. Both files type-check under `tests/tsconfig.json`, and the `STUDIO_API_KEYS` exhaustiveness check compiles.
- In CI, the PR's `e2e-electron` job runs this spec green. The harness gate does not run Playwright, so no gate result is claimed for it here.

**Deviations from plan:**

- `STUDIO_API_KEYS` is `Object.keys({...} satisfies Record<keyof StudioApi, true>).sort()`: the one literal is both the list and the compile-time check (a missing or an extra key fails `tsc -b`), so no separate, otherwise-unused assertion type or constant is needed for ESLint's `no-unused-vars`.
- The window-open check compares `window.open(...) === null` inside the page and returns the boolean, because a returned `Window` would not serialise back through `page.evaluate`.
- The navigation check also records main-frame `framenavigated` URLs and asserts none left `app://studio/index.html`, besides the URL check the plan names.
- The spec was not run: Playwright is outside the harness test gate (`.claude/context/tests.md` `## Done`); the PR's `e2e-electron` CI job runs it. The `STUDIO_API_KEYS` exhaustiveness check rests on `satisfies Record<keyof StudioApi, true>` semantics plus the passing `tsc -b`; no mutation run removed a key to watch it fail.
