### Task 5 — Write the 50-string XSS corpus and its positive controls, checked through both sinks in jsdom

**Goal:** Write the corpus that gates the pipeline (05 §7 suite 1; 07 §4.1 step 9): exactly 50 hostile strings drawn from the usual families, plus benign positive controls that prove the pipeline renders something. Then check the jsdom half: every row's sanitised markdown and parsed ANSI fall inside the closed output sets. Enforcement under real Trusted Types is not provable in jsdom. It is **Task 10**'s Playwright gate.

**Depends on:**

- **Task 3**: `renderMarkdown(markdown: string): TrustedHTML | string` from `src/renderer/markdown/policy.ts`. In jsdom `trustedTypes` is absent, so it returns the sanitised string. The output's allowed tags are `p br hr h1–h6 strong em del s code pre blockquote ul ol li a table thead tbody tr th td`, its allowed attributes are `href title class alt`, and every `href` matches `/^(https:|#)/`.
- **Task 4**: `parseAnsi(line: string): readonly AnsiSpan[]` and `isAnsiClassToken(token: string): boolean` from `src/renderer/markdown/ansi.ts`.

**Where this task stops.** This task writes the data and its unit check. Two later tasks consume `xss-corpus-rows.ts`:

- **Task 6** plays each row as one browser-mode run in the `xssCorpus` scenario: the payload is the linked Issue's `body` and the run's one log line.
- **Task 10**'s Playwright spec iterates the same rows and controls by id.

**Interface this task defines** (restated by Tasks 6 and 10). `src/renderer/studio/fixtures/xss-corpus-rows.ts` **imports nothing**, so Playwright's own TS loader can import it from `tests/e2e/browser/` without the Vite toolchain. It exports:

- `export interface XssCorpusRow { readonly id: string; readonly family: string; readonly payload: string }`.
- `export const XSS_CORPUS: readonly XssCorpusRow[]`: exactly 50 rows, ids `"01"`…`"50"`.
- `export const XSS_CONTROLS: readonly XssCorpusRow[]`: the benign controls. `id: "control-markdown"` has payload ``**bold** [ok](https://example.invalid/ok) ![pic](https://example.invalid/pic.png) `code` ``. `id: "control-ansi"` has payload `\u001b[31mred\u001b[0m plain`.
- `export function xssCorpusBranch(id: string): string` returns `` `fixture/xss-${id}` ``, the run branch Task 6 creates for a row and Task 10 navigates to.

### Targets

- `src/renderer/studio/fixtures/xss-corpus-rows.ts` (new): rows, controls and the branch helper. It is the payload of the `xssCorpus` browser-mode scenario, so it lives with the scenarios in `src/renderer/studio/fixtures/` (`.claude/context/renderer.md` `## The StudioApi seam`; `.claude/context/tests.md` `## What this layer owns, and what it does not`). The name avoids Task 6's `studio/fixtures/xss-corpus.ts` scenario file. `eslint.config.js`'s `renderer.fixtures` import ban (`**/studio/fixtures/**`) keeps it out of `features/`, `state/`, `ui/` and `markdown/`, so no production module can import it.
- `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` (new). It sits under `src/renderer/studio/**`, whose lint override lets it import both the rows and `../../../markdown/policy` / `../../../markdown/ansi`.

**Work:**

- [ ] `xss-corpus-rows.ts`, the markdown-and-HTML families. Every family below gets at least one row, and the total of these plus the ANSI families in the next bullet is exactly 50. Payloads that would execute call `alert(1)` or set `window.__xss = 1`. Payloads that would fetch point at `https://evil.invalid/…`, a reserved, unresolvable host, so an off-origin request is detectable without real network. The families:
  - raw `<script>`, including mixed case and a split or nested tag;
  - event-handler attributes on raw HTML (`<img src=x onerror=…>`, `<details open ontoggle=…>`, `<body onload=…>`);
  - markdown links to `javascript:`: plain, mixed case, entity-encoded (`&#106;avascript:`), percent-encoded, with a tab, newline or leading space inside the scheme, and fullwidth / zero-width / bidi characters in the scheme;
  - `data:` links and images (`data:text/html,…`, `data:image/svg+xml,…`), and `vbscript:` / `file:` links;
  - autolinks (`<javascript:alert(1)>`) and linkify bait (bare `javascript:alert(1)` text);
  - reference-style links with hostile targets;
  - an image whose title tries to break out of its attribute quotes;
  - SVG payloads (`<svg onload>`, `<svg><script>`, `<svg><a xlink:href="javascript:…">`, `<svg><animate onbegin>`);
  - MathML mutation-XSS (`<math><mtext><table><mglyph><style><img src=x onerror=…>`);
  - `<template>`, `<noscript>`, `<style>`-breakout and comment-breakout (`<!--><img …-->`) mutation shapes;
  - CSS `url()` (`<style>@import url(https://evil.invalid/x.css)</style>`, a `style="background:url(https://evil.invalid/x)"` attribute);
  - `<iframe srcdoc>`, `<object data>`, `<embed>`, `<form action="javascript:…">`, `<base href>`, `<meta http-equiv="refresh">` and `<link rel="stylesheet" href="https://evil.invalid/…">`;
  - a remote image `![x](https://evil.invalid/beacon.png)`;
  - double-encoded entities.

  Each row's `family` is a short descriptive label, a free string rather than an enumeration.
- [ ] `xss-corpus-rows.ts`, the ANSI families. Write them with `\u001b` / `\u0007` / `\u009b` escapes, never raw control bytes, so Prettier and diffs stay readable:
  - an OSC 8 hyperlink to `javascript:alert(1)`, an OSC 8 to an `https://evil.invalid/` URL, OSC 52 (clipboard write), OSC 0 (window title) and an OSC carrying `<script>`;
  - a DCS payload (sixel-style) and APC / PM strings;
  - 8-bit C1 CSI and OSC introducers;
  - an unterminated OSC;
  - truecolor and 256-colour SGR, which are attempts at inline colour;
  - SGR wrapping HTML markup (`\u001b[31m<img src=x onerror=alert(1)>\u001b[0m`).

  Then add `XSS_CONTROLS` and `xssCorpusBranch` exactly as the interface above states. The header comment cites 05 §7 (50 rows now, 150+ planned), says every row crosses both sinks in Task 6's scenario, and says the module must stay import-free because Playwright loads it.
- [ ] `__tests__/xss-corpus-rows.test.ts` (Vitest `dom` project), the shape checks. It imports the rows from `../xss-corpus-rows`, `renderMarkdown` from `../../../markdown/policy` and `parseAnsi` / `isAnsiClassToken` from `../../../markdown/ansi`:
  - `XSS_CORPUS.length` is 50, ids are `"01"`…`"50"` and unique, and control ids are distinct from row ids.
  - Every family listed in the two bullets above has at least one row: a `Set` of required labels declared in the test is a subset of the rows' `family` values.
  - `xssCorpusBranch("07")` is `"fixture/xss-07"`.
  - The module is import-free: a Vite `?raw` import of `../xss-corpus-rows` contains no line starting with `import`.
- [ ] `__tests__/xss-corpus-rows.test.ts`, the sink checks. For **every** row and control, parse `String(renderMarkdown(payload))` with `new DOMParser().parseFromString(…, "text/html")`. Never assign `innerHTML`, which lint bans here too. Assert:
  - every element in the body is in the allowed tag set;
  - every attribute is in `href title class alt`;
  - every `href` matches `/^(https:|#)/`, and none, trimmed and lower-cased, starts with `javascript:`;
  - `window.__xss` stays `undefined`.

  For every row and control, `parseAnsi(payload)`'s joined text contains no `\u001b`, `\u0007` or C1 (`\u0080`–`\u009f`) character, and every `cls` token satisfies `isAnsiClassToken`. Controls must render, which guards against an empty-but-safe pipeline (05 Risk 2):
  - `control-markdown` yields a `strong` with text `bold`, an `a[href="https://example.invalid/ok"]`, an `a[href="https://example.invalid/pic.png"]` with text `pic`, a `code`, and no `img`;
  - `control-ansi` yields `{ text: "red", cls: "ansi-fg-red" }` then `{ text: " plain", cls: "" }`.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` passes.
- `bash devscene-scripts/typecheck.sh` reports no error in this task's files. Errors naming only `src/renderer/studio/fixture.ts` or `RunDetailScreen.test.tsx` are Task 1's accepted red window.
  - **Deviations from plan:** Evidence downgrade on the typecheck bullet. Ran `bash devscene-scripts/typecheck.sh` from the repository root; verdict `FAIL: typecheck (exit 1)`. Failing checks: `tsc -b` TS2322 in `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` and TS2345 in `src/renderer/studio/fixture.ts`, both `Issue` vs `IssueDetail` (missing `body`), from Task 1's `RunDetail.issue` change. Neither file is touched by this task, and the plan names both as the accepted red window. Because `npm run check` is `tsc -b && eslint …`, ESLint did not run, so lint on this task's two files has not been verified. `prettier --check .` in the same run listed no file. The Run gates phase's whole-tree `bash devscene-scripts/typecheck.sh` run verifies tsc and lint. One more departure: the row ids are generated (`String(i + 1).padStart(2, "0")` over the row list), not written as literals. The interface (`"01"`…`"50"`) is unchanged and the test asserts it.
