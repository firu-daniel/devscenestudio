### Task 3 — Build the one HTML path: `policy.ts` (`studio-purify` + `studio-html`) and `SafeMarkdown.tsx`

**Goal:** Build Studio's only markdown-to-DOM path (05 §1 row 1, §3; 07 §3.2, §4.1 step 7). markdown-it 15.0.3 runs with `html: false` and `linkify: true`, and every image is rewritten to a link. DOMPurify 3.5.0 then runs in default mode with fixed `ALLOWED_TAGS` and `ALLOWED_ATTR` and `ALLOWED_URI_REGEXP = /^(https:|#)/`. The result is `TrustedHTML` from the `studio-html` policy. DOMPurify parses through a module-private `studio-purify` pass-through policy, and both policies are claimed when the module loads.

**Depends on:** Task 2 for the policy names only. `CSP` lists `trusted-types studio-html studio-purify` with no `'allow-duplicates'`, so this module must create exactly those two names, once each, and nothing else may call `createPolicy` (lint `CREATE_POLICY` already bans it outside this file). This task imports nothing from `src/main`.

**Where this task stops.** This task produces `renderMarkdown` and `SafeMarkdown`. It renders no screen. Two later tasks consume them:

- **Task 7** places `SafeMarkdown` on the run detail screen for `RunDetail.issue.body` and moves the detail screen into a lazy chunk.
- **Task 5** runs the corpus through `renderMarkdown` in jsdom.

Enforcement under real Trusted Types is **Task 10**'s Playwright corpus, because jsdom has no Trusted Types.

**Interface this task defines** (restated by Tasks 5 and 7):

- `src/renderer/markdown/policy.ts` exports `renderMarkdown(markdown: string): TrustedHTML | string`. It returns `studio-html`'s `createHTML(markdown)` when `globalThis.trustedTypes` exists, which is always the case in Chromium and Electron. Only when it is absent, which in practice means jsdom alone, it returns the same sanitised string unwrapped.
- `src/renderer/markdown/SafeMarkdown.tsx` exports `SafeMarkdown({ markdown }: { markdown: string })`. It renders one `<div data-testid="safe-markdown" className="safe-markdown">` whose content is `renderMarkdown(markdown)`, through the codebase's only `dangerouslySetInnerHTML`.

### Targets

- `src/renderer/markdown/policy.ts` (new): the pipeline and the only two `createPolicy` calls.
- `src/renderer/markdown/SafeMarkdown.tsx` (new): the only `dangerouslySetInnerHTML`.
- `src/renderer/markdown/__tests__/policy.test.ts` (new).
- `src/renderer/markdown/__tests__/SafeMarkdown.test.tsx` (new).

**Work:**

- [ ] `policy.ts`, markdown-it half: `const md = new MarkdownIt({ html: false, linkify: true })`. Leave markdown-it's own `validateLink` in place: it rejects `javascript:`, `vbscript:`, `file:` and `data:` except four image types, and it is the first layer (05 §3). Override `md.renderer.rules.image` so that **every** image renders as `<a href="{src}" title="{title}">{alt or src}</a>`, with each value escaped through `md.utils.escapeHtml`. There is no `<img>` in the output: `ALLOWED_ATTR` has no `src`, and CSP `img-src 'self' data:` would block remote images anyway. The task prompt calls this "remote images rewritten to links". `https:` targets keep their `href`, and DOMPurify strips any other `href` in the next step.
- [ ] `policy.ts`, DOMPurify and Trusted Types half: a module-level frozen config with `ALLOWED_TAGS` fixed to the markdown-it output set without `img`: `p`, `br`, `hr`, `h1`–`h6`, `strong`, `em`, `del`, `s`, `code`, `pre`, `blockquote`, `ul`, `ol`, `li`, `a`, `table`, `thead`, `tbody`, `tr`, `th`, `td`. It also sets `ALLOWED_ATTR: ["href", "title", "class", "alt"]`, which drops markdown-it's `style="text-align:…"` on table cells (05 §3 "Why `ALLOWED_ATTR`") and `ol`'s `start`, and `ALLOWED_URI_REGEXP: /^(https:|#)/`. It sets no `SAFE_FOR_TEMPLATES`, no `RETURN_DOM*` and no `RETURN_TRUSTED_TYPE`, so DOMPurify stays in default mode and returns a string. At module load, when `globalThis.trustedTypes` exists:
  - first `const purify = trustedTypes.createPolicy("studio-purify", { createHTML: (s) => s, createScriptURL: (s) => s })`. DOMPurify 3.5.0 throws unless the supplied policy has both functions. This policy stays module-private and is never exported.
  - then `const html = trustedTypes.createPolicy("studio-html", { createHTML: (source) => DOMPurify.sanitize(md.render(source), { ...CONFIG, TRUSTED_TYPES_POLICY: purify }) })`.

  **Never pass `TRUSTED_TYPES_POLICY: null`**: under `require-trusted-types-for 'script'` it returns an empty string (05 §3, Risk 2). Say so in a comment. When `trustedTypes` is absent, sanitise with `CONFIG` alone, omitting the option rather than passing `null`. A comment says that path is jsdom-only, since Chromium and Electron always define `trustedTypes`. Take the policy's type from DOMPurify's exported `Config` (`NonNullable<Config["TRUSTED_TYPES_POLICY"]>`), so no new dependency is needed. The header comment cites 05 §3 and 07 §3.2 and says this is the only module allowed `createPolicy` (lint) and the CSP `trusted-types` list.
- [ ] `SafeMarkdown.tsx`: `useMemo(() => renderMarkdown(markdown), [markdown])` feeding `dangerouslySetInnerHTML={{ __html: … }}` on `<div data-testid="safe-markdown" className="safe-markdown">`. React 19.3.1 assigns `__html` straight to `innerHTML`, so a `TrustedHTML` passes through (05 §1 row 1). Add an `onClick` and an `onAuxClick` on that div that call `preventDefault()` when the event target is inside an `<a>`. A sanitised `https:` link then navigates nowhere in browser mode or Electron, matching `src/renderer/ui/ExternalLink.tsx`, whose comment says Day 2 opens external links through main. The file exports only the component (react-refresh), and its header comment says it is the only `dangerouslySetInnerHTML` (lint override in `eslint.config.js`).
- [ ] `__tests__/policy.test.ts` (Vitest `dom` project). **Wiring under a stub**: `vi.stubGlobal("trustedTypes", recordingStub)`, then `vi.resetModules()` and a fresh dynamic `import("../policy")`, the module-state idiom of `.claude/context/conventions.md` "Mocking idiom". Assert three things:
  - `createPolicy` was called at import time, before any `renderMarkdown` call, exactly twice, first with `"studio-purify"` and then `"studio-html"`.
  - The `studio-purify` rules are pass-through `createHTML` and `createScriptURL`.
  - `renderMarkdown` returns what the `studio-html` policy's `createHTML` produced, and a `vi.spyOn` on the freshly imported `dompurify` default's `sanitize` received `TRUSTED_TYPES_POLICY` equal to the `studio-purify` policy object and never `null`.

  **Output, without a stub** (jsdom's own globals):
  - `**b**` gives `<strong>`.
  - `<script>alert(1)</script>` comes out as escaped text with no `script` element.
  - `[x](javascript:alert(1))` and `[x](http://example.invalid/)` produce no `href` (only `https:` and `#` survive).
  - `[x](https://example.invalid/)` and `[x](#top)` keep their `href`.
  - `![alt](https://example.invalid/i.png)` becomes `<a href="https://example.invalid/i.png">alt</a>` with no `img`.
  - A pipe table renders with no `style` attribute.
  - A linkified bare `https://example.invalid` becomes a link.
  - Every attribute in every output belongs to `href`, `title`, `class` and `alt`.
- [ ] `__tests__/SafeMarkdown.test.tsx`: render `<SafeMarkdown markdown="**hi** [x](https://example.invalid/)" />` with Testing Library. `getByTestId("safe-markdown")` contains a `strong` with text `hi`. A `fireEvent.click` on the link returns `false` from `dispatchEvent`, meaning the default was prevented. Hostile input such as `<img src=x onerror=alert(1)>` renders no `img` element.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/markdown/__tests__/policy.test.ts` and `bash devscene-scripts/test.sh src/renderer/markdown/__tests__/SafeMarkdown.test.tsx` pass.
- `git grep -n "createPolicy" -- src` lists only `src/renderer/markdown/policy.ts`, and `git grep -n "dangerouslySetInnerHTML" -- src` lists only `src/renderer/markdown/SafeMarkdown.tsx` and comments.
- `git grep -n "TRUSTED_TYPES_POLICY: null" -- src` matches nothing outside the comment that forbids it.
- `bash devscene-scripts/typecheck.sh` reports no error in this task's files. Errors naming only `src/renderer/studio/fixture.ts` or `RunDetailScreen.test.tsx` are Task 1's accepted red window, closed by Tasks 6 and 7.

**Deviations from plan:**

- The image rule writes `title="…"` only when the image has a title, so `![alt](https://example.invalid/i.png)` renders exactly `<a href="https://example.invalid/i.png">alt</a>`, as the test bullet expects.
- `policy.test.ts`'s stub must carry a `createPolicy` key (`{ createPolicy: create }`, an object-literal key, which lint `CREATE_POLICY` does not flag), so a grep over `src` lists that test line besides `policy.ts`. `git grep` also lists tracked files only; the probe was run as `grep -rn` over `src` before commit.
- `policy.test.ts` calls DOMPurify's `clearConfig()` after each stub test: DOMPurify keeps the last `TRUSTED_TYPES_POLICY` across calls, and `node_modules` survive `vi.resetModules()`, so the stub policy would otherwise leak into the jsdom-output tests.
- Evidence downgrade — ESLint not run on this task's files. `bash devscene-scripts/typecheck.sh` runs `tsc -b && eslint . --max-warnings 0`; `tsc -b` failed (verdict `FAIL: typecheck (exit 1)`) with two errors, both outside this change: `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` TS2322 and `src/renderer/studio/fixture.ts` TS2345, each `Issue` missing `body` for `IssueDetail` (Task 1's accepted red window). The `&&` therefore skipped ESLint, and a direct `npm run lint -- src/renderer/markdown` was refused. Lint compliance (`CREATE_POLICY`, `HTML_SINKS`, `dangerouslySetInnerHTML` override, react-refresh) rests on reading `eslint.config.js`; the Run gates phase's whole-tree typecheck run verifies it. `prettier --check .` in the same script passed.
