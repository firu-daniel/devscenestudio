### 1. `xss-corpus-rows.test.ts` fails `eslint . --max-warnings 0`, so the branch does not pass `npm run check`

**File:** `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts`, function `render` — `const html = String(renderMarkdown(payload));` (line 82 is a navigation hint only).

**Problem.** `renderMarkdown` returns `TrustedHTML | string` (`src/renderer/markdown/policy.ts`, `export function renderMarkdown(markdown: string): TrustedHTML | string`). Wrapping it in `String(...)` trips `@typescript-eslint/no-base-to-string`, which the project's `recommendedTypeChecked` config treats as an error. `.claude/context/conventions.md` `## Code shape (every layer)` says "Lint warnings fail the gate (`eslint . --max-warnings 0`)", and `## Testing bar` "Done means" requires `npm run check` (`tsc -b` + ESLint) to pass. The CI `checks` job runs that same command on Node 22 and 24.

**Why it is reachable.** This is the current state of the branch tip, not a hypothetical. The configured whole-tree typecheck `bash devscene-scripts/typecheck.sh`, run during this review, ended:

```
src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts
  82:23  error  'renderMarkdown(payload)' may use Object's default stringification format ('[object Object]') when stringified  @typescript-eslint/no-base-to-string
✖ 1 problem (1 error, 0 warnings)
FAIL: typecheck (exit 1)
```

`tsc -b` and `prettier --check .` both passed. The code review's fix loop saw this error, but it recorded it only as a "Deviations from plan" note in `devscene/code_reviews/renderer_feat_rendering_pipeline_and_e2e_code_review/finding_1.md` and never filed it as a finding. Left as is, the PR's required `checks` job fails.

**Precedent.** `src/renderer/markdown/__tests__/policy.test.ts`, `describe("renderMarkdown in jsdom")`, `render`, handles the same union by asserting the jsdom branch first: `expect(typeof out).toBe("string"); return parse(out as string);`. The fix below narrows the union with a type guard instead of a cast. It keeps the same intent: in jsdom there is no `trustedTypes`, so `renderMarkdown` returns the plain string, and a `TrustedHTML` result means the test environment is wrong.

**Fix.** In `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts`, replace the body of `render`:

```ts
// Parsed, never assigned to innerHTML.
function render(payload: string): HTMLElement {
  const html = String(renderMarkdown(payload));
  return new DOMParser().parseFromString(html, "text/html").body;
}
```

with:

```ts
// Parsed, never assigned to innerHTML. jsdom has no `trustedTypes`, so renderMarkdown returns
// the sanitised string itself.
function render(payload: string): HTMLElement {
  const html = renderMarkdown(payload);
  if (typeof html !== "string") {
    throw new Error("renderMarkdown returned TrustedHTML outside a browser.");
  }
  return new DOMParser().parseFromString(html, "text/html").body;
}
```

No other file changes. Verification: run `bash devscene-scripts/typecheck.sh`, which must end without the `no-base-to-string` error, and run this one test file with `bash devscene-scripts/test.sh src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts`.
