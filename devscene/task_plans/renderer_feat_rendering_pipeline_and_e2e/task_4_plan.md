### Task 4 — Add the pure ANSI parser `ansi.ts` with its closed class palette

**Goal:** Turn one raw log line into styled spans without any HTML type (05 §1 row 3; 07 §3.1 `markdown/ansi.ts`, §3.5). `parseAnsi` is a pure function from a string to `{ text, cls }[]`. It maps SGR colours and attributes onto a closed set of fixed class names, never an inline colour. It drops every OSC sequence (OSC 8 hyperlinks included), every DCS / SOS / PM / APC string and every other control sequence. The palette's CSS lives in `src/renderer/styles.css`.

**Depends on:** Task 1, which declares `AnsiColor` in `src/shared/domain/enums/ansi/ansi-colors.ts`: 16 values, `"black"` … `"white"` then `"bright-black"` … `"bright-white"`, declared in SGR order (index `n` is SGR `30 + n` for `n < 8`, `90 + (n − 8)` after). Class names are built only from those values.

**Where this task stops.** The parser is called by nobody in this task. **Task 8** calls it once per line at ingest in `src/renderer/state/use-log-tail.ts` and renders the spans in `LogTail.tsx`. **Task 5** runs the corpus's ANSI rows through it. This task does not touch the log tail.

**Interface this task defines** (restated by Tasks 5 and 8):

- `export interface AnsiSpan { readonly text: string; readonly cls: string }`. `cls` is `""` for unstyled text, or space-separated tokens from the closed set, in this fixed order: `ansi-bold`, `ansi-dim`, `ansi-italic`, `ansi-underline`, `ansi-fg-<AnsiColor>`, `ansi-bg-<AnsiColor>`.
- `export function parseAnsi(line: string): readonly AnsiSpan[]`. Adjacent spans with equal `cls` are merged and empty spans are dropped. `""` gives `[]`, and a line with no escapes gives exactly `[{ text: line, cls: "" }]`.
- `export function isAnsiClassToken(token: string): boolean`: true exactly for the tokens of the closed set. The corpus test (Task 5) and the log tail test (Task 8) use it to assert the palette is closed.

### Targets

- `src/renderer/markdown/ansi.ts` (new): the parser.
- `src/renderer/markdown/__tests__/ansi.test.ts` (new).
- `src/renderer/styles.css`: the palette rules.

**Work:**

- [ ] `ansi.ts`, the tokenizer. Walk the string once:
  - **CSI** (`ESC [` or 8-bit `0x9B`) reads parameter bytes `0x30–0x3F`, intermediate bytes `0x20–0x2F` and one final byte `0x40–0x7E`. Final `m` is SGR; every other final byte (cursor moves, erase) is dropped.
  - **OSC** (`ESC ]` or `0x9D`) is dropped up to and including its terminator, BEL `0x07` or ST (`ESC \` or `0x9C`). For an OSC 8 hyperlink this drops both the opening and the closing sequence and keeps the link text as plain text, so no URL from a log line ever reaches the DOM as a link.
  - **DCS** (`ESC P` or `0x90`) and **SOS / PM / APC** (`ESC X`, `ESC ^`, `ESC _`, or `0x98`, `0x9E`, `0x9F`) are dropped with their payload up to ST.
  - An **unterminated** CSI, OSC or DCS-family string drops the rest of the line.
  - Any other `ESC` plus one byte is dropped.
  - Every remaining C0 control except `\t`, plus DEL `0x7F` and the C1 range `0x80–0x9F`, is dropped.
- [ ] `ansi.ts`, SGR state and palette:
  - Parameters split on `;`, and an empty list means `0`.
  - `0` resets.
  - `1` / `2` / `3` / `4` set bold, dim, italic and underline. `22` clears bold and dim, `23` clears italic and `24` clears underline.
  - `30–37` and `90–97` set the foreground `AnsiColor`, and `39` clears it. `40–47` and `100–107` set the background, and `49` clears it.
  - `38` and `48` consume their extended form (`5;n` or `2;r;g;b`) and are **ignored**, because the palette is closed and no inline colour exists (05 §1 row 3).
  - Unknown codes are ignored.

  Build `cls` only from the closed token set listed above, and implement `isAnsiClassToken` against that same set. The header comment cites 05 §1 row 3 and 07 §3.5 ("ANSI parsed at ingest") and says the output has no HTML type and is rendered as React text only. The module imports only `AnsiColor` from `src/shared/domain/enums/ansi/ansi-colors`.
- [ ] `styles.css`: add **plain CSS rules**, not Tailwind utilities, because the class names are built at runtime and Tailwind's scanner would not emit them. There is one rule per palette token: `.ansi-bold { font-weight: 700 }`, `.ansi-dim { opacity: 0.7 }`, `.ansi-italic { font-style: italic }`, `.ansi-underline { text-decoration: underline }`, and `.ansi-fg-<color> { color: … }` / `.ansi-bg-<color> { background-color: … }` for all 16 `AnsiColor` values. Each colour is a fixed literal value. The file is loaded by `src/renderer/main.tsx` and served from `'self'`, so `style-src 'self'` allows it.
- [ ] `__tests__/ansi.test.ts` (Vitest `dom` project, literal inputs, no mocks):
  - `""` gives `[]`, and plain text gives one unstyled span.
  - `\u001b[31mred\u001b[0m plain` gives `[{ text: "red", cls: "ansi-fg-red" }, { text: " plain", cls: "" }]`.
  - `\u001b[1;92;44m` gives the classes `ansi-bold ansi-fg-bright-green ansi-bg-blue` in the fixed order.
  - `22` / `39` / `49` clear their part.
  - `\u001b[38;2;255;0;0mx` and `\u001b[38;5;196mx` give `x` with `cls: ""`.
  - OSC 8 `\u001b]8;;javascript:alert(1)\u0007click\u001b]8;;\u0007` gives the text `click` only, and the BEL-terminated and ST-terminated forms behave the same.
  - OSC 0 (title) and OSC 52 (clipboard) leave no text.
  - DCS `\u001bPq#0;2;0;0;0\u001b\\` leaves nothing, as does an unterminated OSC to end of line.
  - 8-bit `\u009b31m` is treated as CSI.
  - `\u001b[2J` (non-SGR CSI) is dropped.
  - `\u001b[31m<img src=x onerror=alert(1)>` keeps the markup as literal span text, because escaping is React's job.
  - For every output, every `cls` token satisfies `isAnsiClassToken`.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/markdown/__tests__/ansi.test.ts` passes.
- `src/renderer/markdown/ansi.ts` contains no `style`, no `innerHTML` and no `#`-hex or `rgb(` literal. Colour values live only in `styles.css`.
- `bash devscene-scripts/typecheck.sh` reports no error in this task's files. Errors naming only `src/renderer/studio/fixture.ts` or `RunDetailScreen.test.tsx` are Task 1's accepted red window.

**Deviations from plan:**

- SGR `58` (underline colour) consumes its `5;n` / `2;r;g;b` form like `38` / `48`, so its arguments are never misread as codes (`58;5;31` would otherwise set red). A CSI whose parameters hold anything but digits and `;` (private `?` prefix, `:` sub-parameters) or carries intermediate bytes is dropped, not applied as SGR. A byte outside the CSI grammar ends the sequence and scanning resumes at that byte.
- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` ended `FAIL: typecheck (exit 1)`. `tsc -b` failed on `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` (TS2322) and `src/renderer/studio/fixture.ts` (TS2345), both `Issue` not assignable to `IssueDetail` — Task 1's accepted red window, outside this unit's files. Because `tsc -b` failed, the chained `eslint . --max-warnings 0` did not run, so lint on `ansi.ts` / `ansi.test.ts` is unverified; `prettier --check .` ran and passed. The Run gates phase's whole-tree typecheck run verifies both.
