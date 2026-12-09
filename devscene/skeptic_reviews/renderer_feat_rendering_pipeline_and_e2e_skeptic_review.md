# Skeptic Review: renderer_feat_rendering_pipeline_and_e2e

## Context

**Branch:** `renderer_feat_rendering_pipeline_and_e2e`
**Date:** 2026-12-08
**Reviewed:** the whole-branch diff against the default branch `dev`. The checkout has no local `dev` ref, so the base was `origin/dev`. It covers 35 files across all five layers:
- `shared`: `IssueDetail` and `AnsiColor`.
- `main`: the 05 §4 `CSP` constant.
- `renderer`: `policy.ts`, `SafeMarkdown.tsx`, `ansi.ts`, the lazy run-detail route, the Issue-body section, ingest-time span parsing in the log tail, the scenario Issue bodies and the `xssCorpus` scenario with its rows.
- `tests`: `page-guard.ts`, `screens.spec.ts` and `xss-corpus.spec.ts`.
- `general`: the `vite.config.ts` preview header and dev-only CSP.

19 run-artifact files excluded from the reviewed diff.

**De-duplicated against:** `devscene/code_reviews/renderer_feat_rendering_pipeline_and_e2e_code_review.md` and its `finding_1.md`, `devscene/architecture_reviews/renderer_feat_rendering_pipeline_and_e2e/review_0.md` (a plan-time review, whose finding the branch applied) and `devscene/lessons.md`. No parity review exists: `phases.parity` is `false`.

**Adversarial checks run:**
- **Check 1, wiring.** Every new path has a caller:
  - `parseAnsi` is called from `toTailLine` in `use-log-tail.ts`, which feeds `LogTail`.
  - `renderMarkdown` is called from `SafeMarkdown`, which feeds `RunDetailBody`, which the lazy `RunDetailRoute` in `routes.tsx` loads.
  - `issueBodies` is read by the fixture adapter's `issueDetail`.
  - `cspDevHeader` and the `preview.headers` entry are in the Vite config.
  - `page-guard.ts` is used by both specs.
- **Check 2, runtime-address leg.**
  - The `CSP` constant matches the task prompt's 05 §4 value exactly.
  - `devCsp` derives a valid dev policy and is applied only via `configureServer`, never `server.headers`.
  - React 19's `dangerouslySetInnerHTML` path assigns `__html` to `innerHTML` unchanged (`react-dom-client.development.js`, the `case "dangerouslySetInnerHTML"` branch), so the `TrustedHTML` reaches the sink unwrapped, as `SafeMarkdown.tsx` claims.
  - DOMPurify receives the `studio-purify` policy and never `null`.
- **Check 3, citations.** The 05 §3 "Why `ALLOWED_ATTR`", 05 §3 "Sanitise at the sink" and 05 §7 suite-1 `script-src-attr` claims were opened and confirmed.
- **Check 4, intentional divergences.** None: parity is off, and no do-not-port note exists.
- **Check 5, runtime.** Ingest-time parsing, `seq` keys, the follow state and the policy-claimed-once behaviour hold.

**Headline:** one net-new Must Fix. The branch tip fails `npm run check`: `bash devscene-scripts/typecheck.sh`, run during this review, ends on an ESLint `no-base-to-string` error in `xss-corpus-rows.test.ts`. The code review's fix loop recorded that error only as a deviation note and never filed it as a finding.

---

## Phase 2 Readiness — Ordered Fix List

1. [x] **Finding 1** — Narrow `renderMarkdown`'s result with a `typeof` guard instead of `String(...)` in `xss-corpus-rows.test.ts`, so `eslint . --max-warnings 0` passes _(layer: renderer)_

---

## Must Fix

### 1. `xss-corpus-rows.test.ts` fails `eslint . --max-warnings 0`, so the branch does not pass `npm run check`
→ [finding_1.md](renderer_feat_rendering_pipeline_and_e2e_skeptic_review/finding_1.md)

---

## Should Fix

_None._

---

## Nice to Have

_None._

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, and no divergence survived check 4 to call out.
