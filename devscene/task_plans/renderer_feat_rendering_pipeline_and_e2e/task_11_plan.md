### Task 11 — Serve `CSP` as a header from `vite preview` and a derived dev-only CSP from `vite serve`

**Goal:** Make `vite preview` serve the unmodified `CSP` constant as a response header, which is where the Playwright suites and the XSS corpus run (05 §5 "Corpus runs against a weaker CSP than the app"; 07 §2 row 9, §4.1 step 7). Give `vite serve` a dev-only relaxed CSP, derived from `CSP`, so the React Refresh preamble, CSS HMR and the HMR websocket keep working under the stricter constant. The production build keeps its `<meta>` tag until Day 2 replaces it with `app://`.

**Depends on:** Task 2. `CSP` in `src/main/window/csp.ts` is `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types studio-html studio-purify`, built with `[...].join("; ")`, and the file has no imports. This task does **not** depend on Tasks 9 or 10 to be done. It is the catch-all task and ships last because it wires up what the layers below built. Task 10's corpus spec consumes this task's header: it asserts that the `vite preview` document response carries `Content-Security-Policy` exactly equal to `CSP`.

**How this task's implementer reads the conventions.** This is the catch-all (`general`) task: `vite.config.ts` is a root config file, type-checked by `tsconfig.tools.json`. Read `.claude/context/conventions.md` (`## The general layer`: root config files may import `csp.ts` only because it has no imports; root `*.config.ts` files import with the `.ts` extension) and `.claude/context/main.md` (`## Window and renderer security`: the CSP constant's owner).

### Targets

- `vite.config.ts`: preview header, dev-only CSP plugin, comments.

**Work:**

- [ ] Preview header: add `preview: { headers: { "Content-Security-Policy": CSP } }` to the config, for every mode. It is set **explicitly**, because Vite's `preview.headers` defaults to `server.headers`. Never set the dev CSP through `server.headers`, or preview would inherit it. Comment it with 05 §5 and 07 §2 row 9: `vite preview` and `app://` serve the unmodified constant, and every security gate runs on `vite preview`.
- [ ] Dev-only CSP: add a module-private `devCsp(csp: string): string` that derives the relaxed policy from `CSP` by directive, splitting on `"; "` and rejoining with `"; "`, so it can never drift from the constant:
  - `script-src` becomes `'self' 'unsafe-inline'`, for the React Refresh inline preamble;
  - `style-src` becomes `'self' 'unsafe-inline'`, for the `<style>` tags CSS HMR injects;
  - `connect-src` becomes `'self' ws://127.0.0.1:* ws://localhost:*`, for the HMR websocket;
  - `require-trusted-types-for 'script'` is **dropped**, because the Vite client's error overlay assigns `innerHTML`;
  - `trusted-types` gains `'allow-duplicates'`, because an HMR re-evaluation of `src/renderer/markdown/policy.ts` claims `studio-html` / `studio-purify` again;
  - every other directive is kept verbatim.

  Then add a plugin `studio-csp-dev` with `apply: "serve"` whose `configureServer(server)` registers a middleware that sets `Content-Security-Policy: devCsp(CSP)` on every response. `vite preview` does not call `configureServer`, so preview keeps the strict header from the first bullet. Do not add `--host` or change `server.host`.
- [ ] Comments: rewrite the `cspMeta` comment. It used to say "a dev-only CSP comes with Day 1 step 7". It should now say that the built HTML carries `CSP` as a `<meta>` until Day 2 serves it from `app://` and drops the meta, and that the dev server gets the derived relaxed CSP from `studio-csp-dev`. Keep `cspMeta`, `root`, `base`, `build` and the mode-dependent `outDir` unchanged. The file keeps importing `CSP` from `"./src/main/window/csp.ts"`, and nothing else from `src/`.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes over the whole tree. `tsconfig.tools.json` type-checks `vite.config.ts`, and lint runs over it.
- Read against source in the diff: `cspMeta()` keeps `apply: "build"` and its `content: CSP` unchanged; `preview.headers` is exactly `{ "Content-Security-Policy": CSP }`; no `server.headers` key is added; `studio-csp-dev` carries `apply: "serve"` and sets its header only inside `configureServer`. The built HTML still carrying the `Content-Security-Policy` `<meta>` is observed by the Run gates build and by the PR's CI `e2e` job's `npm run build:browser`, not run by this unit.
- No unit runs Playwright. Task 10's header assertion, in the PR's CI `e2e` job, is what proves `vite preview` sends this header. The relaxed dev CSP has no automated check: the owner's browser-mode walk-through on `npm run dev:browser` is where a dev-mode CSP regression shows, which the story index's third `Top risks:` entry names.

**Deviations from plan:**

- Evidence downgrade on the first `**Verification:**` bullet. `bash devscene-scripts/typecheck.sh` was run as written from the checkout root and ended `FAIL: typecheck (exit 1)`. `tsc -b` passed and `prettier --check .` passed; ESLint reported one error: `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` 82:23 `@typescript-eslint/no-base-to-string` on `'renderMarkdown(payload)'`. It lies outside this unit's change: `git diff --name-only HEAD` lists only `vite.config.ts`, and this unit defined or changed no symbol that file uses (`renderMarkdown` is not in `vite.config.ts`). `vite.config.ts` itself lints clean after an initial `switch-exhaustiveness-check` error on `devCsp`'s `switch` was fixed in this unit (`?? ""` on the directive name). The Run gates phase's whole-tree typecheck run verifies it.
- The plugin is built by a module-private factory `cspDevHeader()` returning the `studio-csp-dev` plugin, matching `cspMeta()`'s shape; `devCsp(CSP)` is computed once when the factory runs instead of on every response.
