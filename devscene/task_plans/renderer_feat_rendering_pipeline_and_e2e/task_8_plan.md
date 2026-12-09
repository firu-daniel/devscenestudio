### Task 8 — Parse log lines to spans at ingest and render them as text nodes in the log tail

**Goal:** Make the log tail colour lines through the closed ANSI palette (05 §1 row 3; 07 §3.5 "`LogRing` (10k lines, `{seq, spans}`; ANSI parsed at ingest)"). Each wire `LogLine` is parsed once when it arrives, not on every render. The ring holds the parsed renderer-side item, and rows render the spans as React text nodes inside `<span className={cls}>` elements. The 16 px rows, TanStack Virtual, `seq` keys, the follow toggle, `skipped` markers and the once-per-frame render clock all stay as they are.

**Depends on:** Task 4, which exports from `src/renderer/markdown/ansi.ts`:

- `AnsiSpan { readonly text: string; readonly cls: string }`;
- `parseAnsi(line: string): readonly AnsiSpan[]`, which gives `[]` for `""` and one `{ text, cls: "" }` span for a line with no escapes, drops OSC/DCS/control sequences, and builds `cls` only from closed tokens;
- `isAnsiClassToken(token)`.

**Where this task stops.** The wire type `LogLine` in `src/shared/contract/studio-live.ts` (`{ seq, text } | { seq, skipped }`) and `LogRing<T>` in `src/shared/domain/log-ring.ts` do **not** change. The parsed item is renderer-side state, because ANSI parsing is a rendering concern. Nothing here touches the fixture (Task 6 adds green SGR lines to `busyBoard`). **Task 9**'s Playwright spec asserts a `.ansi-fg-green` span inside `log-tail-row` on `fixture/card-002`, and **Task 10** asserts that every class token in the tail satisfies the closed palette and that the tail holds no `<a>`.

**Interface this task defines.** `src/renderer/state/use-log-tail.ts` exports `type TailLine = { readonly seq: number; readonly spans: readonly AnsiSpan[] } | { readonly seq: number; readonly skipped: number }`, and `LogTail.ring` becomes `LogRing<TailLine>`.

### Targets

- `src/renderer/state/use-log-tail.ts`: parse at ingest, ring of `TailLine`.
- `src/renderer/features/log-tail/LogTail.tsx`: render spans.
- `src/renderer/state/__tests__/use-log-tail.test.ts`: ring contents are `TailLine`s.
- `src/renderer/features/log-tail/__tests__/LogTail.test.tsx`: coloured spans, text nodes only.

**Work:**

- [ ] `use-log-tail.ts`: declare `TailLine` as above, and a module-private `toTailLine(line: LogLine): TailLine`. It passes `skipped` through and maps `{ seq, text }` to `{ seq, spans: parseAnsi(text) }`. In the `onLogLines` callback, `ring.push(lines.map(toTailLine))`. Keep the empty ring per subscription, the version check, the rAF-scheduled `publish` and `countLogTailFrame()` unchanged. Update the header comment: ANSI is parsed at ingest (07 §3.5), so a frame re-renders without re-parsing.
- [ ] `LogTail.tsx`: `LogRow` takes a `TailLine`. The `skipped` branch is unchanged. Otherwise it renders `<span data-testid="log-tail-row">` whose children are one entry per span. Unstyled spans (`cls === ""`) render as a bare text child (a keyed `Fragment`), and styled spans as `<span className={span.cls}>{span.text}</span>`. There is no `style`, no `href` and no HTML, only text interpolation (05 §1 row 3 "text nodes only"). Keep `LOG_ROW_HEIGHT_PX` = 16, the virtualiser options, `getItemKey` on `seq`, the follow toggle and every `data-testid`. Replace "ANSI handling is out of scope" in the header comment with a sentence on spans parsed at ingest and the closed palette.
- [ ] `__tests__/use-log-tail.test.ts`: where cases read the ring, they now expect `TailLine`s, so `text(seq)` lines read back as `{ seq, spans: [{ text: "line N", cls: "" }] }` and `skipped` lines pass through. Add a case where a delivered `\u001b[31mred\u001b[0m` line is stored as `[{ text: "red", cls: "ansi-fg-red" }]`, parsed once at ingest: re-reading after another frame yields the same span array identity.
- [ ] `__tests__/LogTail.test.tsx`: existing text-content assertions keep passing for plain lines. Add the following cases:
  - a line `\u001b[1;32mok\u001b[0m done` renders inside `log-tail-row` a `span.ansi-bold.ansi-fg-green` with text `ok`, followed by the text ` done`;
  - an OSC 8 line (`\u001b]8;;javascript:alert(1)\u0007click\u001b]8;;\u0007`) renders the text `click` and no `a` element anywhere in `log-tail`;
  - a `\u001b[31m<img src=x onerror=alert(1)>` line renders that markup as text with no `img` element;
  - a line made only of an OSC sequence (`\u001b]0;title\u0007`, which `parseAnsi` turns into `[]`) still renders exactly one `log-tail-row`, with no child nodes, and no `skipped` marker. Task 10's Playwright spec relies on this DOM shape: it waits for that row as attached, not visible;
  - every class token on every element inside `log-tail-row` satisfies `isAnsiClassToken`, and no element there has a `style` attribute.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/state/__tests__/use-log-tail.test.ts` and `bash devscene-scripts/test.sh src/renderer/features/log-tail/__tests__/LogTail.test.tsx` pass.
- `git diff --name-only HEAD` lists neither `src/shared/contract/studio-live.ts` nor `src/shared/domain/log-ring.ts`.
- `bash devscene-scripts/typecheck.sh` reports no error in this task's files.

**Deviations from plan:** `bash devscene-scripts/typecheck.sh` (`npm run check` = `tsc -b && eslint . --max-warnings 0`, then `prettier --check .`) printed `FAIL: typecheck (exit 1)`. `tsc -b` passed and Prettier reported "All matched files use Prettier code style!"; the one failing check is ESLint `@typescript-eslint/no-base-to-string` at `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` (`renderMarkdown(payload)` stringification). That file is not in this unit's change (`git diff --name-only HEAD` lists only `use-log-tail.ts`, `LogTail.tsx` and their two tests) and names no symbol this unit defined or changed, so the failure lies outside this change; the Run gates phase's whole-tree typecheck run verifies it.
