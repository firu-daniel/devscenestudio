### 1. The widened `ipcMain` lint ban still misses a destructured injection, the shape `hardening.ts` already uses for its deps

**File:** `eslint.config.js` (`IPC_MAIN`) — "MemberExpression[property.name='ipcMain']"

The code review's Finding 2 widened `IPC_MAIN` so that "an `ipcMain` object injected into any main module" no longer bypasses the 07 §3.2 rule "`ipcMain` only reaches `ipc/register.ts`" (`.claude/context/main.md` `## Dependencies`). The comment above it in `eslint.config.js` says the same: "Member forms too: an injected constructor (`new deps.BrowserWindow`) or a namespace import (`electron.ipcMain`) would otherwise bypass the ban." The widened selector covers two shapes:

- `ImportSpecifier[imported.name='ipcMain']`, which catches `import { ipcMain } from "electron"`;
- `MemberExpression[property.name='ipcMain']`, which catches `deps.ipcMain` and `electron.ipcMain`.

Injected dependencies have a third shape, and this branch uses it. `src/main/window/hardening.ts` (`applySessionPolicy`) unpacks its injected objects with "const { app, session, appOrigins, onDenied } = deps;". A module outside `ipc/register.ts` that takes `ipcMain` the same way passes lint. Examples are `ipc/subscriptions.ts`, which the IPC branch adds next, or any `app/` or `adapters/` service:

```ts
import type { IpcMain } from "electron";               // a type import, allowed by allowTypeImports
export function wire({ ipcMain }: { ipcMain: IpcMain }) {  // ObjectPattern > Property: no selector matches
  ipcMain.on("x", () => undefined);                     // MemberExpression with property 'on', not 'ipcMain'
}
```

None of the three AST nodes here is an `ImportSpecifier` named `ipcMain`, and none is a `MemberExpression` whose property is `ipcMain`. The same holds for `const { ipcMain } = deps;` in a function body. So the ban that the Finding 2 fix claims to have closed is still open, and its own comment overstates what it catches. Nothing on this branch violates the rule today, because `src/main/ipc/` does not exist in the committed tree. That is why this is a Should Fix and not a Must Fix.

**Fix:** in `eslint.config.js`, add the destructuring form to `IPC_MAIN.selector`, and name it in the comment above `NEW_BROWSER_WINDOW`:

```js
// Member and destructured forms too: an injected constructor (`new deps.BrowserWindow`), a
// namespace import (`electron.ipcMain`) or a destructured injection (`{ ipcMain }`) would
// otherwise bypass the ban.
...
const IPC_MAIN = {
  selector:
    "ImportSpecifier[imported.name='ipcMain'], MemberExpression[property.name='ipcMain'], ObjectPattern > Property[key.name='ipcMain']",
  message:
    "ipcMain only in src/main/ipc/register.ts, and in main.ts, which injects it.",
};
```

`ObjectPattern > Property` matches only a destructuring pattern, whether in a parameter or a declaration. It does not match an object literal (`ObjectExpression`), so a future `src/main/ipc/__tests__/register.test.ts` that passes `{ ipcMain: fake }` stays lint-clean. Leave the per-file blocks unchanged: `src/main/ipc/register.ts` and `src/main/main.ts` already set `no-restricted-syntax` without `IPC_MAIN`, so they stay exempt, and `src/main/window/**` keeps `IPC_MAIN`. This fix edits no test file, so it runs no test. The lint step of the Run gates phase is the check.
