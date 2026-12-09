### Task 9 — `_electron` traversal spec for `app://studio`

**Goal:** Prove that `app://studio` returns no file from outside the renderer bundle (07 §4.2 steps 2 and 11; 05 §1 "Confined `app://`" row; task prompt "Decided", smoke spec 2). The spec requests `app://studio/../…` and its encoded forms, a foreign host and a non-`GET` method, and none of them returns a file. A positive control shows that the same request path does serve the bundle's own files.

**Depends on:** Task 8, which exports `launchStudio(): Promise<{ app: ElectronApplication; page: Page; close(): Promise<void> }>` from `tests/e2e/electron/launch-studio.ts`. It launches the unpackaged app from the repository root with its own `--user-data-dir` and with `ELECTRON_RUN_AS_NODE` unset.

It also relies on the route Task 3 registers. `protocol.registerSource("app", …)` has one route, `match: { host: "studio" }`, whose source is the directory `<repo>/dist/renderer`, with index `index.html` and the `Content-Security-Policy` header. A path resolving outside that root, a request matching no route, or a method other than `GET`/`HEAD` fails with `net::ERR_FILE_NOT_FOUND` (`node_modules/electron/electron.d.ts`, `registerSource`).

**Where this layer stops.** Like Task 8, this spec runs **outside the harness test gate**. The PR's `e2e-electron` CI job runs it after `npm run build`. If it shows that `registerSource` itself does not confine, the fix is Task 3's stated `protocol.handle` fallback in `src/main/window/app-protocol.ts`, never a change to this spec's expectations.

### Targets

- `tests/e2e/electron/app-protocol.spec.ts` (new).

**Work:**

- [ ] **A `fetchApp(app, url, method = "GET")` helper inside the spec.** It runs in the main process: `app.evaluate(async ({ net }, [u, m]) => { try { const r = await net.fetch(u, { method: m }); return { ok: r.ok, status: r.status, body: await r.text() }; } catch (e) { return { error: String(e) }; } }, [url, method])`.

  **Fallback**, if `net.fetch` does not reach a `registerSource` scheme (the task prompt's "Leads" notes a later Electron fix that aligned their fetch rules): load each URL with `app.evaluate(({ BrowserWindow }, u) => BrowserWindow.getAllWindows()[0]!.webContents.loadURL(u).then(() => "loaded", (e) => String(e)), url)`, in a launch of its own, and treat a rejection naming `ERR_FILE_NOT_FOUND` as the refusal. The spec's header comment records which path is in use.
- [ ] **The positive control.** `app://studio/index.html` returns `ok` with a non-empty body, and the first `assets/*.js` URL referenced in that body also returns `ok`. Without this control, a scheme that serves nothing would pass every refusal case.
- [ ] **The refusal cases.** Read `dist/main/main.cjs` and `package.json` from disk as the forbidden contents; this suite may use `node:fs`. Each case below must either produce `error`, or produce a non-`ok` status whose body contains neither forbidden content:
  - `app://studio/../main/main.cjs`
  - `app://studio/%2e%2e/main/main.cjs`
  - `app://studio/%2e%2e%2fmain%2fmain.cjs`
  - `app://studio/..%2fmain%2fmain.cjs`
  - `app://studio/..%5cmain%5cmain.cjs`
  - `app://studio/%252e%252e%252fmain%252fmain.cjs`
  - `app://studio/assets/../../main/main.cjs`
  - `app://studio/../../package.json`
  - `app://studio/%2e%2e/%2e%2e/package.json`
  - `app://other/index.html` (the foreign host)
  - `app://studio/index.html` with method `POST`

  Drive the cases from one table, so each failure names its URL.
- [ ] **Header comment.** Cite 05 §1 (the "Confined `app://`" row) and 07 §2 row 15. Explain that the URL parser already collapses a literal `..` on a standard scheme, which is why the encoded forms are the cases that matter.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes, and the spec type-checks under `tests/tsconfig.json`.
- In CI, the PR's `e2e-electron` job runs this spec green, positive control included. The harness gate does not run Playwright.
  - **Deviations from plan:** The spec was not executed in this unit: `.claude/context/tests.md` states no single-file command for a Playwright spec, and Playwright runs outside the harness gate. Its correctness here rests on `bash devscene-scripts/typecheck.sh` (tsc -b, eslint, prettier --check) passing; the CI `e2e-electron` job is the run. The primary `net.fetch` path is in use (the fallback was not needed to type-check, and `launch.spec.ts` already reaches `app://studio` through `net.fetch`); whether `net.fetch` reaches the `registerSource` scheme is confirmed only by that CI run. One launch is shared across the positive control and every refusal case (`beforeAll`/`afterAll`). A scratch probe `devscene/scratch/prettier-diff.mjs` (prettier formatting diff, run because `npx prettier --write` was refused) was overwritten with `export {};` after use, per answer_2's convention, and is not to be committed.
