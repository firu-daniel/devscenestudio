### 3. `APP_SCHEME` and `APP_HOST` are exported with no caller outside their file, and `APP_ORIGIN` / `APP_ENTRY_URL` restate them as literals

**File:** `src/main/window/app-protocol.ts` — "export const APP_SCHEME = \"app\";" through "export const APP_ENTRY_URL = \"app://studio/index.html\";"

The new-exported-symbol caller check searched `src/shared`, `src/main`, `src/renderer`, `tests` and the repository root. It found no use of `APP_SCHEME` or `APP_HOST` outside `app-protocol.ts`: `src/main/main.ts` imports only `APP_ENTRY_URL`, `APP_ORIGIN`, `APP_SCHEME_PRIVILEGES` and `registerAppProtocol`. Both constants are still used inside the file, so the feature is wired and this is not a dead export of a feature.

The same file then spells the scheme and host a second time as the literals `"app://studio"` and `"app://studio/index.html"`. If the scheme or host changed, the route and the privileges would move while the origin the session policy and the `loadURL` guard compare against would not, and every navigation would be refused.

**Fix:** in `src/main/window/app-protocol.ts`, drop `export` from `APP_SCHEME` and `APP_HOST`, and derive the other two from them:

```ts
const APP_SCHEME = "app";
const APP_HOST = "studio";
export const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
export const APP_ENTRY_URL = `${APP_ORIGIN}/index.html`;
```

The values do not change, so `src/main/window/__tests__/app-protocol.test.ts` and `src/main/main.ts` need no edit, and this fix runs no test.
