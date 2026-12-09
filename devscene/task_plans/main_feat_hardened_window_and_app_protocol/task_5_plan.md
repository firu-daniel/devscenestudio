### Task 5 — Add `window/main-window.ts` (`createMainWindow`): secure preferences, `loadURL` of the app entry only

**Goal:** Move window creation into `src/main/window/`, the one folder allowed to call `new BrowserWindow` (07 §3.2; Task 1's ban). Every window this module creates uses `secureWebPreferences`, and it loads only a URL whose origin is in the injected `APP_ORIGINS` (05 §4 table, `APP_ORIGINS` row: "`loadURL` accepts only these").

**Depends on:** Task 2, which provides:

- `secureWebPreferences(preloadPath: string): WebPreferences` from `./hardening`;
- `originOf(url: string): string` from `./origin`. It returns `` `${protocol}//${host}` ``, because Node's `URL.origin` is `"null"` for `app:`.

The constructor is **injected**, so the module carries `import type` only and unit-tests without Electron. Navigation, window-open and permission denial are **not** this module's job. Task 2's `applySessionPolicy` applies them to every webContents through `web-contents-created`, so this module attaches no `setWindowOpenHandler` or `will-navigate` handler of its own.

**Where this task stops.** **Task 6** calls this module from `main.ts`, with this exact call:

```ts
createMainWindow({ BrowserWindow, preloadPath: path.join(__dirname, "..", "preload", "preload.cjs"), entryUrl: APP_ENTRY_URL, appOrigins: APP_ORIGINS })
```

Task 6 makes that call at `ready` and again on `activate`. The scheme it loads is Task 3's.

### Targets

- `src/main/window/main-window.ts` (new).
- `src/main/window/__tests__/main-window.test.ts` (new).

**Work:**

- [ ] **`main-window.ts`: `export function createMainWindow(deps: { BrowserWindow: typeof BrowserWindow; preloadPath: string; entryUrl: string; appOrigins: readonly string[] }): BrowserWindow`**, with `import type { BrowserWindow } from "electron"`. Before constructing anything, it throws `Refusing to load <entryUrl>: not an app origin.` unless `originOf(entryUrl)` is in `appOrigins`. Then it does the following:
  - constructs `new deps.BrowserWindow({ width: 1024, height: 720, show: false, webPreferences: secureWebPreferences(deps.preloadPath) })`. These are today's size and `show: false` (`src/main/main.ts` (`createMainWindow`); `.claude/context/main.md` `## Build and runtime`);
  - shows the window on `once("ready-to-show")`;
  - calls `void window.loadURL(deps.entryUrl)`. `void` marks the unawaited promise, as `.claude/context/main.md` `## Build and runtime` observes.

  It returns the window.
- [ ] **Header comment.** One line saying that every window is created here with `secureWebPreferences`. Another saying that the per-webContents denials live in `hardening.ts` (`applySessionPolicy`), so a future window cannot forget them (05 §1, "Navigation / window-open / permissions denied" row).
- [ ] **`__tests__/main-window.test.ts`.** Use a fake constructor class that records its options and exposes `once`, `show` and `loadURL` spies. Assert:
  - the options' `webPreferences` `toEqual` `secureWebPreferences("/p/preload.cjs")` and `show` is `false`;
  - `loadURL` receives `app://studio/index.html` when `appOrigins` is `["app://studio"]`;
  - firing the recorded `ready-to-show` callback calls `show`;
  - `entryUrl: "file:///x/index.html"` and `entryUrl: "https://example.com/"` each throw, and nothing is constructed.

**Verification:**

- `bash devscene-scripts/test.sh src/main/window/__tests__/main-window.test.ts` passes.
- `bash devscene-scripts/typecheck.sh` passes. `main-window.ts` imports `electron` as `import type` only.
