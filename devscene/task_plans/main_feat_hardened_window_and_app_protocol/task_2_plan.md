### Task 2 — Add `window/origin.ts` and `window/hardening.ts` (`secureWebPreferences`, `applySessionPolicy`)

**Goal:** Give the main process its single source of window hardening, the 05 §4 table:

- `secureWebPreferences(preloadPath)` returns the one set of secure `webPreferences` every window uses.
- `applySessionPolicy(…)` denies permission requests, checks and device access. In one `web-contents-created` listener, it denies navigation, window-open and webview attachment for **every** webContents.
- A small `originOf(url)` helper makes origin comparison correct for the custom `app:` scheme.

`hardening.ts` exports those two functions and nothing else (task prompt "Decided"; 07 §2 row 12). It imports Electron with `import type` only, and receives every Electron object as a parameter, so it unit-tests in Vitest's `node` project without Electron.

**Where this task stops.** This task defines the functions; it calls none of them from `main.ts`. **Task 5** uses `secureWebPreferences` and `originOf` in `createMainWindow`. **Task 6** calls `applySessionPolicy` once in `main.ts`, inside `app.whenReady()` and before the first window, passing the real objects described below. `APP_ORIGINS` is not computed here: `main.ts` computes it (Task 6) and injects it. External links are out of scope: there is no `externalLinks` adapter yet, so the window-open handler only denies (task prompt "Decided").

### Targets

- `src/main/window/origin.ts` (new) — `originOf(url: string): string`.
- `src/main/window/hardening.ts` (new) — `secureWebPreferences`, `applySessionPolicy`.
- `src/main/window/__tests__/origin.test.ts` (new).
- `src/main/window/__tests__/hardening.test.ts` (new).

**Work:**

- [ ] **`origin.ts`: `export function originOf(url: string): string`.** Return `` `${u.protocol}//${u.host}` `` from `new URL(url)`. A URL that does not parse yields `""`, which matches no origin. The header comment states the reason: Node's WHATWG `URL.origin` is `"null"` for non-special schemes such as `app:`, so comparing `.origin` values would treat every `app:` URL as the same origin, or none. Never compare `URL.origin` for this purpose.
- [ ] **`hardening.ts`: `export function secureWebPreferences(preloadPath: string): WebPreferences`.** Return a fresh object with exactly these keys and values (05 §4 table; task prompt "Decided"):

  ```ts
  { preload: preloadPath, contextIsolation: true, sandbox: true, nodeIntegration: false,
    webSecurity: true, webviewTag: false, navigateOnDragDrop: false, spellcheck: false }
  ```

  Use `import type { WebPreferences } from "electron"`.
- [ ] **`hardening.ts`: `export function applySessionPolicy(deps: { app: Pick<App, "on">; session: Pick<Session, "setPermissionRequestHandler" | "setPermissionCheckHandler" | "setDevicePermissionHandler">; appOrigins: readonly string[]; onDenied: (event: string, url: string) => void }): void`.** It does the following:
  - `setPermissionRequestHandler` calls back `false`; `setPermissionCheckHandler` returns `false`; `setDevicePermissionHandler` returns `false`.
  - One `app.on("web-contents-created", (_event, contents) => …)` listener attaches the rest to each webContents:
    - On `will-navigate`, `will-frame-navigate` and `will-redirect`, it calls `preventDefault()` unless the navigation is a **same-origin reload**: `originOf(target)` is in `appOrigins`, and the target equals `contents.getURL()` once the `#fragment` is stripped from both.
    - `setWindowOpenHandler(() => ({ action: "deny" }))`.
    - On `will-attach-webview`, it calls `preventDefault()`.

    Every denial calls `onDenied(<event name>, <url>)`. Read the target URL off the Electron 45 event details object (`details.url`), not the deprecated positional `url` argument (`node_modules/electron/electron.d.ts`, `on(event: 'will-navigate' …)`).

  Declare no union type for the event names: pass the Electron event name string as it is. The lessons ledger ("Code shape") requires an enumeration to be an `as const` object under `src/shared/domain/enums/`, and this task needs none.
- [ ] **`__tests__/origin.test.ts`.** It asserts:
  - `originOf("app://studio/index.html#/run/x")` is `"app://studio"`;
  - `originOf("app://STUDIO/x")` is `"app://studio"` (URL host normalisation);
  - `originOf("https://example.com/a")` is `"https://example.com"`;
  - `originOf("not a url")` is `""`;
  - `new URL("app://studio/").origin` is `"null"`, a pinned regression note that explains why the helper exists.
- [ ] **`__tests__/hardening.test.ts`.** Fakes go in through the same parameters `main.ts` uses (`.claude/context/main.md` `## Done`). The test asserts:
  - `secureWebPreferences("/p/preload.cjs")` `toEqual`s the exact object above;
  - each of the three permission handlers denies;
  - after a fake `web-contents-created` fires with a fake contents whose `getURL()` is `app://studio/index.html`:
    - the window-open handler returns `{ action: "deny" }`;
    - `will-attach-webview` is prevented;
    - `will-navigate`, `will-frame-navigate` and `will-redirect` are each prevented for `https://example.com/`, for `app://studio/other.html` and for `file:///etc/passwd`;
    - `will-navigate` to `app://studio/index.html` (the reload) is **not** prevented;
  - `onDenied` received each prevented URL.

**Verification:**

- `bash devscene-scripts/test.sh src/main/window/__tests__/origin.test.ts` and `bash devscene-scripts/test.sh src/main/window/__tests__/hardening.test.ts` pass.
- `bash devscene-scripts/typecheck.sh` passes. Neither new module carries a runtime `import … from "electron"`: grep both for `from "electron"` and find only `import type`.
- `hardening.ts` exports exactly `secureWebPreferences` and `applySessionPolicy`.

**Deviations from plan:**

- `originOf` lowercases the host. The plan said to return `${u.protocol}//${u.host}`, but the first run of `bash devscene-scripts/test.sh src/main/window/__tests__/origin.test.ts` failed the plan's own assertion: `expected 'app://STUDIO' to be 'app://studio'`. Node's WHATWG `URL` keeps the case of a non-special scheme's (opaque) host, while Chromium lowercases the host of a standard scheme such as `app:`. Implemented as `${u.protocol}//${u.host.toLowerCase()}`, with the reason in `origin.ts`'s header comment. The plan's assertion is unchanged and now passes.
- The plan says only that every denial calls `onDenied(<event name>, <url>)`, and two denials have no URL-bearing navigation event. The window-open denial calls `onDenied("window-open", details.url)`, because `setWindowOpenHandler` is a handler with no event name. The `will-attach-webview` denial reports the webview's `params.src`, or `""` when there is none. `hardening.test.ts` asserts both.
