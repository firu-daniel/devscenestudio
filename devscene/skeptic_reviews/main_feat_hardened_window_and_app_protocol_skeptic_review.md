# Skeptic Review: main_feat_hardened_window_and_app_protocol

## Context

**Branch:** `main_feat_hardened_window_and_app_protocol`
**Date:** 2026-12-09
**Reviewed:** the whole branch diff against `dev`, the default branch. Only `origin/dev` exists in this checkout, so the diff base was `origin/dev...HEAD`. The diff covers:

- the main and preload lint bans in `eslint.config.js`
- `src/main/window/{origin,hardening,app-protocol,main-window}.ts` and `src/main/log/logger.ts`, each with its unit test
- the rewritten composition root `src/main/main.ts`
- the `csp.ts` and `index.html` comment changes, and the removal of `studio-csp-meta` from `vite.config.ts`
- the two `_electron` specs and their launch helper

22 run-artifact files excluded from the reviewed diff.

**De-duplicated against:** the committed code review (`devscene/code_reviews/main_feat_hardened_window_and_app_protocol_code_review.md`, Findings 1–3, all applied) and the architecture review (`devscene/architecture_reviews/main_feat_hardened_window_and_app_protocol/review_0.md`). There is no parity review, because `phases.parity` is `false`, and no `devscene/lessons.md` entry touches this area.

**Adversarial checks run:**

- **Caller check.** Every new export is called from `main.ts`. `registerAppProtocol` and `applySessionPolicy` run inside `whenReady` before the first window, and `createMainWindow` runs through `openMainWindow`.
- **Runtime address.** The composed `app://studio/index.html` matches the `registerSource` host route. Per the installed `electron.d.ts`, `registerSource` streams from asar and refuses non-GET/HEAD methods.
- **Citations.** Every cited source was opened and says what the code claims: 05 §1 row 9 and "Limit", 05 §4 table, 07 §2 rows 9, 12, 15, 21 and 22, 01 §6, and the preload's `NotImplemented` `getRunDetail`.
- **Behaviour.** Hash routes pass the reload guard: fragments are stripped, and in-page navigation does not emit `will-navigate`. `ExternalLink` already prevents default, so the denials regress nothing.

**Headline:** one net-new Should Fix, and no Must Fix. The `ipcMain` lint ban that the code review's Finding 2 widened still misses a destructured injection.

---

## Phase 2 Readiness — Ordered Fix List

1. [x] **Finding 1** — Add the destructured form (`ObjectPattern > Property[key.name='ipcMain']`) to the `IPC_MAIN` lint selector _(layer: general)_

---

## Must Fix

None.

---

## Should Fix

### 1. The widened `ipcMain` lint ban still misses a destructured injection, the shape `hardening.ts` already uses for its deps
→ [finding_1.md](main_feat_hardened_window_and_app_protocol_skeptic_review/finding_1.md)

---

## Nice to Have

None.

---

## Out of scope / verified-OK (intentional divergences / call-outs)

- `window.open` is denied outright, with no external-links adapter. This survived the two-leg test: the task prompt's `## Decided` states it, and the precedent agrees. Before this branch, `main.ts` denied `window.open` and prevented `will-navigate` too, and `src/renderer/ui/ExternalLink.tsx` already navigates nowhere.
