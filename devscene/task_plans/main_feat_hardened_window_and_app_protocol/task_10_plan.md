### Task 10 — Drop the `studio-csp-meta` plugin from `vite.config.ts` and lift the `main.ts` lint exemption

**Goal:** Finish the move from meta to header (05 §4 "CSP delivery: header, not meta … Drop the meta once the header is in"; task prompt "Decided"):

- Remove the `studio-csp-meta` build plugin, so the Electron renderer build no longer injects a `<meta>` CSP. The policy reaches the Electron renderer only as the `app://studio` response header.
- Make Task 1's `new BrowserWindow` ban apply to `src/main/main.ts` with no exception.

**Depends on:** Task 1 and Task 6.

- Task 1 owns the main blocks of `eslint.config.js`. It left one temporary, commented exemption: `src/main/main.ts` is excluded from the `no-restricted-syntax` ban on `NewExpression[callee.name='BrowserWindow']` outside `src/main/window/**`.
- Task 6 rewrote `src/main/main.ts` so that it calls `createMainWindow(…)` from `./window/main-window` and constructs no window itself.
- Task 3 serves the header, from `src/main/window/app-protocol.ts`, through `registerSource` route `headers`.

**Where this task stops.** The dev-only CSP plugin (`studio-csp-dev`, `devCsp`) and `preview.headers` stay exactly as they are. Browser mode keeps its header from `vite preview`, so the security gates on `vite preview` are unchanged (07 §2 row 9; task prompt "Leads"). `playwright.config.ts` and `.github/workflows/` are not touched (lessons ledger "Run scope": a run commits no workflow edit, and the `e2e-electron` job is already present).

### Targets

- `vite.config.ts`.
- `eslint.config.js` — the `main.ts` exemption only.

**Work:**

- [ ] **`vite.config.ts`.** Delete the `cspMeta()` function and its comment ("Adds the CSP <meta> to built HTML only, until Day 2 …"), and remove `cspMeta()` from `plugins`. Change the `base` comment from "loaded from file:// (and app:// from Day 2) in Electron" to say the bundle is loaded from `app://studio` in Electron. Keep the `preview` comment's substance ("vite preview and app:// serve the unmodified CSP"). `import { CSP }` stays: `devCsp` and `preview.headers` use it.
- [ ] **`eslint.config.js`.** Remove the temporary `src/main/main.ts` exemption and its comment from the `new BrowserWindow` ban, so the ban covers every `src/main/**/*.ts` file outside `src/main/window/**`. Keep the `ipcMain` allowance for `main.ts`: it injects `ipcMain` in later branches. The ban's other blocks stay as Task 1 left them.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes with the exemption gone, which shows `src/main/main.ts` constructs no window.
- Grep `vite.config.ts` and find no `cspMeta`, `studio-csp-meta` or `http-equiv`, while `studio-csp-dev` and `preview: { headers: { "Content-Security-Policy": CSP } }` are still present. Grep `eslint.config.js` and find no reference to `src/main/main.ts` in the `BrowserWindow` ban.
- Two claims are proven only by the PR's CI, because the harness gate runs neither the build nor Playwright:
  - The built `dist/renderer/index.html` carries no meta CSP. Task 8's spec asserts this, and the `checks` job's Electron build step builds the file.
  - The Playwright `browser` project and the XSS corpus stay green on `vite preview`, which shows the header path in browser mode is unchanged. The `e2e` job runs them.
- **Deviations from plan:** The grep claim "no reference to `src/main/main.ts` in the `BrowserWindow` ban" cannot hold literally while the `ipcMain` allowance for `main.ts` is kept: that allowance is a `files: ["src/main/main.ts"]` block replacing `no-restricted-syntax`, and in flat config that replacement must restate the ban. The block now sets `["error", NEW_BROWSER_WINDOW]` (the form Task 1's removed comment named) instead of `"off"`, so `main.ts` is under the ban with no exemption; `grep -n "main.ts" eslint.config.js` still lists that block's `files` entry. The two CI-only claims (built `dist/renderer/index.html` without meta CSP; Playwright `browser` project and XSS corpus on `vite preview`) were not run here — no phase of this flow runs the build or Playwright; the PR's `checks` and `e2e` jobs verify them.
