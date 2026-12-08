### Task 1 — Add `IssueDetail` (an `Issue` plus its markdown `body`) as `RunDetail.issue`, and the `AnsiColor` enumeration

**Goal:** Give the shared domain the two types the rendering pipeline consumes. The first is the requested-data shape that carries a linked Issue's markdown body to the run detail screen: it arrives on `getRunDetail` and never on the pushed `Issue` (07 §3.5). The second is the closed ANSI colour vocabulary the renderer's parser maps SGR codes onto (05 §1 row 3, "closed palette").

**Where this layer stops.** This task declares types and one `as const` enumeration. It renders nothing, sanitises nothing and parses nothing. The `body` is untrusted markdown, carried raw. 05 §3 says "sanitise at the sink": main never sanitises, and the renderer's `SafeMarkdown` (Task 3) is the only thing that turns it into HTML. The renderer's fixture answers `getRunDetail` with the new shape in **Task 6**. `RunDetailScreen` and its test consume it in **Task 7**. The class names built from `AnsiColor` belong to **Task 4** (`src/renderer/markdown/ansi.ts`, `src/renderer/styles.css`).

**Accepted red typecheck.** Changing `RunDetail.issue` from `Issue | null` to `IssueDetail | null` breaks `src/renderer/studio/fixture.ts` (`createFixtureStudio`'s `getRunDetail` builds `issue` from a pushed `Issue`) and `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` (`withIssue(issue: Issue | null)`) at `tsc -b`. Task 6 and Task 7 fix them. Until then a whole-tree typecheck failure that names only those renderer files is outside this task's change. That is the accepted contract-first red window (`.claude/context/conventions.md` "Creation order for a new verb"; `.claude/context/shared.md` `## Adding a verb`). `src/preload/preload.ts` is unaffected, because its stub `getRunDetail` answers `err(...)` and builds no `RunDetail`.

### Targets

- `src/shared/domain/issue.ts`: add `IssueDetail`.
- `src/shared/domain/run-detail.ts`: `RunDetail.issue` becomes `IssueDetail | null`.
- `src/shared/domain/enums/ansi/ansi-colors.ts` (new): the `AnsiColor` enumeration.

**Work:**

- [ ] `issue.ts`: add `export interface IssueDetail extends Issue { readonly body: string; }`. Comment it: the Issue's markdown body as `gh` returns it, untrusted and unsanitised, rendered only by the renderer's `SafeMarkdown` (05 §3 "Sanitise at the sink"). It is requested data, so it travels on `getRunDetail` and never on the pushed `Issue`. Keep the existing `Issue` comment ("the markdown body is not on this type"), which stays true. An Issue with no body has `body: ""`, never `null`.
- [ ] `run-detail.ts`: change `readonly issue: Issue | null` to `readonly issue: IssueDetail | null`, with `import type { IssueDetail } from "./issue"`. Update the header comment ("the run plus the Issue it was started from, with that Issue's body"). Keep `RunDetailError` unchanged.
- [ ] `enums/ansi/ansi-colors.ts` (new): declare `AnsiColor` as an erasable `as const` object with a same-named union type, in the shape of `src/shared/domain/enums/runs/board-columns.ts`. This follows the lessons-ledger rule "Declare each enumeration as an erasable `as const` object … under `src/shared/domain/enums/<feature>/`". Exactly the 16 SGR palette colours, keyed in PascalCase with kebab-case string values (the renderer builds class names from them): `Black: "black"`, `Red: "red"`, `Green: "green"`, `Yellow: "yellow"`, `Blue: "blue"`, `Magenta: "magenta"`, `Cyan: "cyan"`, `White: "white"`, `BrightBlack: "bright-black"`, `BrightRed: "bright-red"`, `BrightGreen: "bright-green"`, `BrightYellow: "bright-yellow"`, `BrightBlue: "bright-blue"`, `BrightMagenta: "bright-magenta"`, `BrightCyan: "bright-cyan"`, `BrightWhite: "bright-white"`. Declaration order is SGR order (30–37 then 90–97), so index `n` of `Object.values(AnsiColor)` is SGR `30 + n` for `n < 8` and `90 + (n − 8)` after. Say so in a one-line comment, because Task 4 relies on it. The file imports nothing.

**Verification:**

- `bash devscene-scripts/typecheck.sh`: the `shared` project compiles. Every reported error names only `src/renderer/studio/fixture.ts` or `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx`, which is the accepted red window above, recorded as an evidence downgrade.
- `src/shared/domain/enums/ansi/ansi-colors.ts` and the two edited files import nothing outside `src/shared/domain` (lint's `shared/domain imports nothing outside shared/domain` block), and every new property is `readonly`.
