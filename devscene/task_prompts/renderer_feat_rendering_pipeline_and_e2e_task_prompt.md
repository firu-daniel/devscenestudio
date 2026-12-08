# renderer feat_rendering_pipeline_and_e2e

The rest of Day 1 in one branch: Studio's only HTML path and the log tail's colours, the strict CSP served by the preview server, Playwright driving every browser-mode screen, and the 50-string XSS corpus that proves the pipeline holds under enforced Trusted Types. It is the last of the `Day 1` items of *Validation spike (Issue #1 item 1a): checklist*: "Rendering pipeline", "Playwright drives every screen" and "50-string XSS corpus". Day 2's Electron shell builds on all three.

It builds on *Board, run detail and log tail on browser-mode fixtures (Day 1)*, now on `dev`. That includes the run detail screen (`src/renderer/features/run-detail/`) and the `LogRing` with the virtualised log tail, which still renders plain text. It also includes stable `data-testid`s on every screen, put there for this branch's Playwright specs, and the `board-populated` mark and log-tail frame counter on `window.__perf` (`src/renderer/state/perf.ts`). The architecture is settled in `research/architecture-research/05-security-architecture.md` §1 rows 1–3, §3, §4 and §7, and in `07-recommendation.md` §3.1 (`renderer/markdown/`, `tests/e2e/`), §3.2 and §4.1 steps 7–9. Read those, not the Issues.

## Decided

- **One HTML sink.** `src/renderer/markdown/SafeMarkdown.tsx` is the only `dangerouslySetInnerHTML`, and `src/renderer/markdown/policy.ts` holds the only `trustedTypes.createPolicy` calls (07 §3.2; `.claude/context/renderer.md`).
- **Pipeline** (05 §3): markdown-it 15.0.3 with `html: false`, `linkify: true` → DOMPurify 3.5.0 (the existing pin) in default mode with fixed `ALLOWED_TAGS` **and** fixed `ALLOWED_ATTR` (`href`, `title`, `class`, `alt`), `ALLOWED_URI_REGEXP = /^(https:|#)/`, remote images rewritten to links → returned as `TrustedHTML` from the `studio-html` policy.
- **DOMPurify gets a module-private `studio-purify` pass-through policy** as `TRUSTED_TYPES_POLICY`, claimed when `policy.ts` loads. Never `TRUSTED_TYPES_POLICY: null`, which returns an empty string under enforced Trusted Types (05 §3, Risk 2).
- **The `CSP` constant becomes the 05 §4 value**: `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types studio-html studio-purify`. It stays in `src/main/window/csp.ts` with no imports (07 §2 row 21). `vite preview` serves it as a header; `vite serve` gets a dev-only relaxed CSP for the React Refresh preamble and HMR (07 §2 row 9). The production build keeps its meta tag until Day 2 replaces it with `app://`.
- **ANSI is parsed at ingest, not at render** (07 §3.5, 05 §1 row 53). `src/renderer/markdown/ansi.ts` is a pure parser to `{ text, cls }[]` with a closed palette (fixed class names, no inline colours), and it drops OSC and DCS sequences. The log tail renders spans as text nodes only; the 16 px rows and the virtualisation stay.
- **What markdown renders first:** the linked Issue's body on the run detail screen. It is requested data, so it arrives with `getRunDetail`, not on the pushed `Issue`. `SafeMarkdown` and the markdown libraries load in a lazy chunk with the detail screen (07 §1, "≈ 53 KB gz, lazy-loaded with the detail screen").
- **Playwright `browser` project on `vite preview`** (the existing `playwright.config.ts`), specs under `tests/e2e/browser/`: every screen (board, run detail, log tail), a timed update that moves a card, and the perf hooks read through `page.evaluate`.
- **The XSS corpus is the gate for the pipeline** (05 §7): 50 strings rendered through `SafeMarkdown` and the log tail on `vite preview` with the `CSP` header, with a `securitypolicyviolation` listener. It must show **0 Trusted Types violations, 0 executions or dialogs, 0 off-origin requests, 0 `javascript:` hrefs**. `script-src-attr` and `style-src-attr` reports are recorded, not failed: DOMPurify's own parse fires them on hostile rows while nothing executes (05 §7).
- **Nothing in `src/main` beyond `csp.ts`**, and no workflow files: the preload's `getRunDetail` stays the Day 2 stub.

## Leads

_Starting points, not requirements. The planning session decides what holds._

- **CI runs the e2e specs, the harness gate does not.** `playwright.config.ts` says the suites run "in CI as a required check (not part of the harness test gate)". The `e2e` job in `.github/workflows/checks.yml` is added on `dev` before this run starts, with `--pass-with-no-tests`, so this branch's PR runs the specs and the corpus. Whether Playwright's Chromium launches inside the run's own sandbox is an open Day 5 question. If it does not, say in the plan which claims only the PR's CI proves.
- **jsdom has no Trusted Types.** Unit tests can check the sanitised output and the policy wiring through a `trustedTypes` stub, but not enforcement. Enforcement is the corpus's job.
- **`markdown-it`'s `validateLink`** already rejects `javascript:`, `vbscript:`, `file:` and `data:` except four image types (05 §3). DOMPurify's `ALLOWED_URI_REGEXP` is the second layer.
- **The log line type** is `{ seq, text } | { seq, skipped }` in `src/shared/contract/studio-live.ts`; `seq` keys stay as they are. Where the spans live (a renderer-side ring item, or a shared type) is the plan's call within 07 §3.1's layering.
- **The lint bans** on `dangerouslySetInnerHTML`, `innerHTML` and the other sinks may already be in `eslint.config.js` from the renderer guards work. Check them, and add the `createPolicy`-only-in-`policy.ts` rule if it is missing.
- **Corpus rows** come from 05 §7 and the usual families: `<script>`, event-handler attributes, `javascript:` / `data:` / `vbscript:` links, SVG and MathML payloads, `<template>` and mutation-XSS shapes, CSS `url()`, ANSI OSC 8 hyperlinks and DCS sequences for the log tail. The fixtures carry them in Issue bodies and log lines. 05 plans growth from 50 to 150+ later.
- **Headless UI under the production CSP and Trusted Types** was marked "check on Day 1" (07 §2 row 23). If a screen uses a Headless UI widget, the Playwright run on `vite preview` is where it shows.
- **DOMPurify** stays at the pinned 3.5.0, which carries the fixes for the latest advisories (2026-11-14 and 2026-11-23, both `SAFE_FOR_TEMPLATES`). _(Confirmed on the cure53/DOMPurify GitHub advisories, 2026-12-08.)_

## Not this branch's work

- The CI `e2e` job itself: added by hand on `dev` before the run.
- `app://`, the header CSP from main, dropping the meta tag, the Electron Playwright project and `getRunDetail`'s main handler: Day 2.
- `tests/contract/` runs against the fixture: they come with Day 2's first real IPC verb.
- Card theming, card content, column scrolling and page state on back: parked in "Board follow-ups from the Day 1 walk-through".



---

Started from https://github.com/firu-daniel/devscenestudio/issues/34 by @firu-daniel, who applied the label `devscene` at 2026-12-08T12:42:14Z. This is the issue's text at that moment; later edits to the issue do not reach this run.
