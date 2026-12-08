### Task 10 — `LogTail` component: virtualised 16 px rows, follow toggle, `skipped` markers

**Goal:** Render a run's live log as plain text in a virtualised list with TanStack Virtual: fixed 16 px rows keyed by the wire `seq`, a follow toggle (auto-scroll to the end while on, switched off when the user scrolls up) and visible `skipped` markers (07 §4.1 step 6; `.claude/context/renderer.md` `## State`).

**Depends on:**

- **Task 9**, `src/renderer/state/use-log-tail.ts`: `useLogTail(repo: RepoId, branch: string): { ring: LogRing<LogLine>; version: number }`. `version` changes at most once per animation frame. `ring.size` is the line count, and `ring.at(i)` is line `i`, oldest first.
- **Task 2**, `LogRing`. `LogLine` is `{ seq, text } | { seq, skipped }` (`src/shared/contract/studio-live.ts`).

**Where this layer stops.** `LogTail` renders and scrolls. It does not subscribe, buffer or schedule frames (Task 9). ANSI parsing and any HTML are out of scope (the next #4 item): each line is a React text node, never an HTML sink (`.claude/context/renderer.md` `## Security`). Embedding the tail in the detail screen is **Task 11's** `RunDetailScreen`, which renders `<LogTail repo={repo} branch={branch} />`.

### Targets

- `src/renderer/features/log-tail/LogTail.tsx` (new)
- `src/renderer/features/log-tail/__tests__/LogTail.test.tsx` (new)

**Work:**

- [ ] `LogTail.tsx`, layout and virtualisation. `export function LogTail({ repo, branch }: { repo: RepoId; branch: string })`.
  - The constants `LOG_ROW_HEIGHT_PX = 16` and `LOG_VIEWPORT_HEIGHT_PX` (a fixed viewport, e.g. 480) are module-private.
  - The scroll container has that fixed height and `data-testid="log-tail"`.
  - `useVirtualizer` from `@tanstack/react-virtual` takes `count: ring.size`, `estimateSize: () => LOG_ROW_HEIGHT_PX`, `getItemKey: i => ring.at(i)?.seq ?? i` and a small `overscan`.
  - Because the viewport's height is fixed by its own CSS, pass `observeElementRect` reporting `{ width: 0, height: LOG_VIEWPORT_HEIGHT_PX }` rather than measuring. Rendering is then bounded the same way in a browser and in jsdom, which has no layout.
- [ ] `LogTail.tsx`, rows: each virtual row is absolutely positioned, 16 px tall, monospace, `whitespace-pre`, plain text.
  - A text line renders `text` with `data-testid="log-tail-row"`.
  - A `skipped` line renders a distinct marker (for example "… 42 lines skipped") with `data-testid="log-tail-skipped"`.
- [ ] `LogTail.tsx`, follow: a `<button type="button" aria-pressed={follow} data-testid="log-tail-follow">`, on by default.
  - While on, an effect keyed on `version` calls `virtualizer.scrollToIndex(ring.size - 1, { align: "end" })`.
  - A `scroll` event that leaves the viewport more than one row above the end switches follow off. Scrolling programmatically to the end never does, because it lands at the end.
  - Clicking the button switches follow on (and scrolls to the end) or off.
- [ ] `LogTail.test.tsx`, a fake `StudioApi` via `installStudio(fake)` whose `onLogLines` captures the callback. The task prompt's `## Done when` case: render, deliver a 200-line backfill then several append batches through the captured callback, and let the animation frame run. Assert:
  - with follow on (`aria-pressed="true"`), the **last** line's text is in the document;
  - the number of rendered `log-tail-row` elements is far below the number of lines delivered and no more than the viewport's rows plus overscan (virtualised);
  - a `skipped` line renders a `log-tail-skipped` marker when in view;
  - clicking the toggle switches `aria-pressed`.

  jsdom has no layout. If its `scrollTop` does not hold the value TanStack Virtual writes, the test defines `scrollTop` and `scrollHeight` on **that one scroll element** with a configurable `Object.defineProperty`. These are per-element layout values, not a missing global, so `tests/setup-dom.ts` (another layer's file) is not involved.

**Verification:**

- `src/renderer/features/log-tail/__tests__/LogTail.test.tsx` passes.
- `LogTail.tsx` contains no `dangerouslySetInnerHTML`, `innerHTML` or ANSI handling, and imports no `studio/` module other than through `useLogTail`.

**Deviations from plan:**

- The test's per-element layout stubs go beyond `scrollTop` and `scrollHeight`: jsdom has no `Element.scrollTo`, so TanStack Virtual's `scrollToIndex` writes nothing. On the one `log-tail` element, the test also defines `clientHeight` (480) and a `scrollTo` that sets `scrollTop` and dispatches `scroll`, each with a configurable `Object.defineProperty`. `tests/setup-dom.ts` is unchanged.
- `LogTail.tsx` carries `// eslint-disable-next-line react-hooks/incompatible-library` on the `useVirtualizer` call. eslint-plugin-react-hooks 7.1.1 lists `useVirtualizer` as an incompatible library, and that warning would fail `--max-warnings 0`.
- Evidence downgrade, ESLint: this session refused the ESLint run (`npx eslint …` and `npm run lint`, both denied). `bash devscene-scripts/typecheck.sh` runs `tsc -b && eslint …`, and its `tsc -b` failed first, so ESLint never ran. Neither the disable directive nor any other rule was checked against these two files. The Run gates phase's `npm run check` will check them.
- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` printed `FAIL: typecheck (exit 2)`. The cause is two `tsc -b` errors, and both are outside this unit's change:
  - `src/preload/preload.ts` TS1360: `getRunDetail` is missing from the preload's `StudioApi` literal.
  - `src/renderer/__tests__/App.test.tsx` TS2345: `getRunDetail` is missing from that test's fake.
  - Both come from the new `getRunDetail` verb, which leaves the whole tree red until every implementer of `StudioApi` has it (`.claude/context/conventions.md` `## Cross-layer flow`). This unit touches neither file.
  - Prettier, which the same script runs, passed (`All matched files use Prettier code style!`).
  - The Run gates phase's whole-tree typecheck run will check these.
