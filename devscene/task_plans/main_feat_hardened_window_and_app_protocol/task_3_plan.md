### Task 3 — Add `window/app-protocol.ts`: the privileged `app` scheme and the `registerSource` route with the `CSP` header

**Goal:** Serve the renderer from the confined `app://studio` origin. The module:

- declares the scheme's constants and its privileged registration (`standard` and `secure`, never `bypassCSP`);
- registers one `protocol.registerSource` route that serves the renderer bundle directory, with the `CSP` constant in the route's `headers` (07 §2 rows 15 and 21; 05 §4 "`app://` source"; task prompt "Decided").

Electron confines the route: "A path that resolves outside `root` …, a missing file, a request that matches no route, or a method other than `GET`/`HEAD` fails with `net::ERR_FILE_NOT_FOUND`" (`node_modules/electron/electron.d.ts`, `registerSource`).

**Where this task stops.** This task defines the constants and `registerAppProtocol`; it calls neither. **Task 6** does the calling:

- it calls `protocol.registerSchemesAsPrivileged([APP_SCHEME_PRIVILEGES])` at the top of `main.ts`, before `app` is ready (the privileged registration must precede `ready`);
- it calls `registerAppProtocol(protocol, path.join(__dirname, "..", "renderer"))` inside `app.whenReady()`, before the first window;
- it builds `APP_ORIGINS` from `APP_ORIGIN`.

**Task 5** loads `APP_ENTRY_URL`. **Task 9** proves the traversal refusal end to end.

### Targets

- `src/main/window/app-protocol.ts` (new).
- `src/main/window/csp.ts` — the header comment only; the `CSP` value does not change.
- `src/main/window/__tests__/app-protocol.test.ts` (new).

**Work:**

- [ ] **Constants**, exported by name:
  - `APP_SCHEME = "app"`;
  - `APP_HOST = "studio"`;
  - `APP_ORIGIN = "app://studio"`;
  - `APP_ENTRY_URL = "app://studio/index.html"`;
  - `APP_SCHEME_PRIVILEGES: CustomScheme = { scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } }`. These are the privileges 01 §6, "Serving the UI", lists for this scheme.

  Never set `bypassCSP`, `allowServiceWorkers`, `corsEnabled` or `stream`. If Task 8's CI run shows that module scripts or the lazy chunk refuse to load without `corsEnabled`, adding it is the one permitted change. The commit body must state it.
- [ ] **`export function registerAppProtocol(protocol: Pick<Protocol, "registerSource">, rendererRoot: string): void`.** Throw if `rendererRoot` is not absolute (`path.isAbsolute`). Then call `protocol.registerSource(APP_SCHEME, { routes: [{ match: { host: APP_HOST }, source: { type: "directory", root: rendererRoot, index: "index.html", headers: { "Content-Security-Policy": CSP } } }] })`, with `CSP` imported from `./csp`. The route has a `host` match, so a request for any other host matches no route and fails. Electron imports are `import type { CustomScheme, Protocol }` only.
- [ ] **The stated fallback, as a header comment.** Write it in the file's header comment so the next reader finds it where the code is. If `registerSource` misbehaves (07 §2 row 15; 05 Risk 1), switch this one file to `protocol.handle(APP_SCHEME, handler)`, following the decode-then-confine order of 01 §6:
  1. Reject a host other than `APP_HOST`, and any method other than `GET`/`HEAD`.
  2. Decode with `decodeURIComponent(pathname)`; a decode error is a refusal.
  3. Resolve `p = path.resolve(rendererRoot, "." + decoded)`.
  4. Reject unless `path.relative(rendererRoot, p)` is non-empty, does not start with `..` and is not absolute.
  5. Return `net.fetch(pathToFileURL(p))`, re-wrapped with the `Content-Security-Policy: CSP` header.

  Ways `registerSource` can misbehave: the API is removed or renamed in an Electron minor, the board does not load, or the header is missing. Do **not** implement the fallback in this task. Implement it only if Task 8 or Task 9 fails on `registerSource` itself, and state the switch in that fix's commit body. Never register both on one scheme: "A scheme has either a handler or a source".
- [ ] **`csp.ts` header comment.** Replace "`vite preview` serves it as a header and the production build still puts it in a <meta> tag (vite.config.ts) until Day 2 serves it from app:// and drops the meta." with: it is served as a response header, by `app://studio` (`window/app-protocol.ts`) in Electron and by `vite preview` in browser mode, and never as a `<meta>`. The file keeps **no imports**: `vite.config.ts` and Task 8's spec read it.
- [ ] **`__tests__/app-protocol.test.ts`.** It asserts:
  - a fake `{ registerSource }` receives exactly the `"app"` scheme and the one-route source above, with `headers["Content-Security-Policy"] === CSP`, `index === "index.html"` and `match.host === "studio"`;
  - `registerAppProtocol(fake, "relative/dir")` throws and registers nothing;
  - `APP_SCHEME_PRIVILEGES.privileges` has `standard` and `secure` true and no `bypassCSP` key;
  - `APP_ENTRY_URL` starts with `` `${APP_ORIGIN}/` ``.

**Verification:**

- `bash devscene-scripts/test.sh src/main/window/__tests__/app-protocol.test.ts` passes.
- `bash devscene-scripts/typecheck.sh` passes. `app-protocol.ts` has no runtime `electron` import, and `csp.ts` still has no import line.
