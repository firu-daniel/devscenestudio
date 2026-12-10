### 2. The `new BrowserWindow` and `ipcMain` lint bans match only one syntactic form, so an injected constructor or a namespace import bypasses them

**File:** `eslint.config.js` (`NEW_BROWSER_WINDOW`, `IPC_MAIN`) — "NewExpression[callee.name='BrowserWindow']" and "ImportSpecifier[imported.name='ipcMain']"

The two selectors behind the 07 §3.2 bans "new BrowserWindow only in window/" and "ipcMain only reaches ipc/register.ts" each match a single shape:

- `NEW_BROWSER_WINDOW` matches only a bare identifier callee, as in `new BrowserWindow(…)`. It does not match `new deps.BrowserWindow(…)` or `new electron.BrowserWindow(…)`. This branch's own `src/main/window/main-window.ts` (`createMainWindow`) — "new deps.BrowserWindow(" shows the injected form is the house pattern. An `app/` or `adapters/` service that receives the `BrowserWindow` constructor the same way could therefore create a window outside `window/` and pass lint. That is exactly what the ban exists to stop, and the `src/main/main.ts` exemption was lifted on the strength of it.
- `IPC_MAIN` matches only a named import specifier. Inside `src/main/window/**`, where runtime `electron` imports are allowed, `import * as electron from "electron"; electron.ipcMain.handle(…)` passes lint, and so would an `ipcMain` object injected into any main module.

**Fix:** in `eslint.config.js`, widen both selectors to the member-expression form. ESLint selectors accept a comma-separated list:

```js
const NEW_BROWSER_WINDOW = {
  selector:
    "NewExpression[callee.name='BrowserWindow'], NewExpression[callee.property.name='BrowserWindow']",
  message: "new BrowserWindow only in src/main/window/.",
};
const IPC_MAIN = {
  selector:
    "ImportSpecifier[imported.name='ipcMain'], MemberExpression[property.name='ipcMain']",
  message:
    "ipcMain only in src/main/ipc/register.ts, and in main.ts, which injects it.",
};
```

Leave the per-file blocks unchanged. `src/main/window/**` still sets `no-restricted-syntax` to `IPC_MAIN` alone, so `new deps.BrowserWindow(` in `main-window.ts` stays allowed. `src/main/main.ts` and `src/main/ipc/register.ts` still exempt `ipcMain`. No test file is edited, so this fix runs no test.
