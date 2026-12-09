# Story: Hardened window and the confined `app://studio` origin

## Context

This branch is the first Electron-side branch of Day 2 (07 §4.2 steps 1, 2 and 11). It gives the main process its skeleton and moves the window to the hardened shape 05 §4 and 07 settled. When it lands, every window is created in `src/main/window/`. Each window gets one set of secure `webPreferences`, and one session policy covers every webContents. The renderer is served from a confined `app://studio` origin through `protocol.registerSource`, with the `CSP` constant from `src/main/window/csp.ts` as a response header. The meta CSP and `loadFile` are removed. Two Playwright `_electron` specs prove three things on the unpackaged `dist/`: the app launches, it exposes only `window.studio`, and it refuses path traversal on `app://`. The architecture is in `research/architecture-research/05-security-architecture.md` §1 (row 2 and the "Navigation / window-open / permissions denied" row), §4 and Risk 1, and in `07-recommendation.md` §2 rows 9, 12, 15 and 21, §3.1 (`main/`), §3.2 and §4.2 steps 1, 2 and 11. The `protocol.handle` fallback order is in `01-electron-process-model.md` §6, "Serving the UI".

The work is cut into ten single-layer tasks:

- **Task 1** (`general`) lands the main lint bans in `eslint.config.js` before any of the code they police. This follows the task prompt's first decision and 07 §4.2 step 1. The ban on `new BrowserWindow` outside `window/` carries one temporary, commented exemption for `src/main/main.ts`, because the composition root still constructs the window until Task 6 lands. Task 10 removes the exemption.
- **Tasks 2–6** (`main`) build `window/origin.ts` and `window/hardening.ts`, then `window/app-protocol.ts`, `log/logger.ts` and `window/main-window.ts`, and finally rewrite `src/main/main.ts` as the hand-wired composition root that wires them all together.
- **Task 7** (`renderer`) corrects the `index.html` comment that names the meta tag.
- **Tasks 8–9** (`tests`) write the two `_electron` specs and their launch helper under `tests/e2e/electron/`.
- **Task 10** (`general`) removes the `studio-csp-meta` plugin from `vite.config.ts` and lifts Task 1's exemption.

Apart from Task 1, the tasks follow the configured layer order with the catch-all last.

The settled shapes, which every task restates where it consumes them:

- **`APP_ORIGINS`** is computed once in `main.ts` as `['app://studio']` alone, with no dev origin. `scripts/dev.mjs` and the guarded dev origin belong to *Harness-ready code*. `main.ts` injects `APP_ORIGINS` into `applySessionPolicy` and `createMainWindow`.
- **Electron imports.** Every new `window/` module takes its Electron objects as parameters and uses `import type` only. This keeps every module unit-testable in Vitest's `node` project. `main.ts` is the one runtime `electron` importer this branch adds to.
- **The logger** is a plain module, not a port. Its directory comes from `app.getPath("logs")`.

Nothing beyond the window lands here: no `ipc/`, no `subscriptions`, no preload change, no process runner, no adapters and no fuses.

**What proves what.** The harness gate (`bash devscene-scripts/typecheck.sh` and the Vitest suite) proves the unit behaviours of Tasks 2–6 and the lint bans of Tasks 1 and 10. Playwright is outside that gate (`playwright.config.ts` header, `.claude/context/conventions.md` `## Testing bar`). Several claims are proven only by this branch's PR CI, or by a local `npm run build && npm run test:electron` on the owner's Mac:

- the app launches on `app://studio/index.html` and reaches the board;
- `window.studio` carries exactly the `StudioApi` keys;
- the `CSP` response header is served;
- the meta tag is gone;
- hash routing and the lazy run-detail chunk load from `app://`;
- window-open, navigation and permissions are denied end to end;
- traversal is refused.

The PR CI job that proves them is `e2e-electron` in `.github/workflows/checks.yml`, which is already on this branch. It covers Xvfb, the Electron binary download, the SUID `chrome-sandbox`, `npm run build` and `npm run test:electron`, so no workflow edit and no park is needed. The `checks` job's `npm run build` step proves the Electron build. The `Linux packaging (x86_64)` workflow's launch smoke proves that the packaged (asar) shape still opens its window.

**Top risks:**

- **Origin comparison in Node.** Node's WHATWG `URL` reports `origin` as the string `"null"` for any non-special scheme. So `new URL("app://studio/index.html").origin` is `"null"`, and a same-origin check built on it either blocks every reload or, comparing `"null"` with `"null"`, allows every `app:` URL. Task 2's `originOf` derives the origin from `protocol` and `host` instead, and its test pins `"app://studio"`. Task 5 reuses it for the `loadURL` guard.
- **The board may not load.** `registerSource` is Experimental, and module scripts or the lazy run-detail chunk might fail to load from the custom scheme, so the window shows nothing. Task 3 fixes the scheme privileges and states the `protocol.handle` fallback. Only Task 8's spec, run by CI, shows whether the board and the chunk load.
- **Lint ban order.** The lint bans land before the code they police. Without Task 1's grandfathered `main.ts` exemption, the `new BrowserWindow` ban would turn every intermediate gate red, and an unlifted exemption would leave the ban hollow. Task 10's work and verification exist to close that gap.
- **Single-instance lock under Playwright.** The lock (Task 6) would make a second, parallel Playwright launch quit at once. Task 8's helper gives every launch its own `--user-data-dir`.

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the implementation loop.** The orchestrator walks the `[ ]` entries below from top to bottom. **Only the committing role flips a marker to `[x]`**, as that task's commit lands. That role is the `committer` agent in every flow that dispatches one, and the orchestrator itself in the supervised flow, which dispatches none. No implementer changes a marker here, or edits any other line of this section, in an index a run is iterating. `[ ]` markers anywhere else (sub-step bullets inside the per-task files) are informational progress markers for the implementer only. They are never the iteration source, and the committer never touches them.

Each entry resolves 1:1 to a self-contained `devscene/task_plans/main_feat_hardened_window_and_app_protocol/task_<K>_plan.md` file. The entries are in ship order. The main lint bans come first, per the task prompt and 07 §4.2 step 1. After them, the layers follow the configured order, with the catch-all `general` layer last.

1. [x] **Task 1** — Land the main-process lint bans in `eslint.config.js` before the code they police _(layer: general)_ _(points: 15)_
2. [x] **Task 2** — Add `window/origin.ts` and `window/hardening.ts` (`secureWebPreferences`, `applySessionPolicy`) _(layer: main)_ _(points: 20)_
3. [x] **Task 3** — Add `window/app-protocol.ts`: the privileged `app` scheme and the `registerSource` route with the `CSP` header _(layer: main)_ _(points: 15)_
4. [x] **Task 4** — Add the main logger as a plain module in `src/main/log/` _(layer: main)_ _(points: 10)_
5. [x] **Task 5** — Add `window/main-window.ts` (`createMainWindow`): secure preferences, `loadURL` of the app entry only _(layer: main)_ _(points: 10)_
6. [x] **Task 6** — Rewrite `src/main/main.ts` as the hand-wired composition root and drop `loadFile` _(layer: main)_ _(points: 15)_
7. [ ] **Task 7** — Correct the CSP comment in `src/renderer/index.html` _(layer: renderer)_ _(points: 5)_
8. [ ] **Task 8** — `_electron` launch helper and the launch / preload-surface / CSP-header spec _(layer: tests)_ _(points: 20)_
9. [ ] **Task 9** — `_electron` traversal spec for `app://studio` _(layer: tests)_ _(points: 15)_
10. [ ] **Task 10** — Drop the `studio-csp-meta` plugin from `vite.config.ts` and lift the `main.ts` lint exemption _(layer: general)_ _(points: 10)_
