### Task 2 — Add a dated note under product 05's "Status → board column" line pointing at 07 §2 row 26

**Goal:** Annotate the one research claim the owner's 2026-12-04 decision supersedes — `research/product-startup-research/05-harness-integration.md`'s "**Status → board column (normative, owned by the harness, not the app):**" — with a dated note that points at 07 §2 row 26 and says what the table below it still is, so the claim is no longer unannotated.

**Depends on:** Task 1, which appends row 26, "**Who owns board columns, roles and permissions**", to the `## 2. Resolved disagreements` table of `research/architecture-research/07-recommendation.md`, and whose Decision cell already points back at this file's heading ("The status table in `../product-startup-research/05-harness-integration.md` stays as the harness's status vocabulary plus Studio's current default placement (dated note there)"). Before writing, re-read that table and confirm the row titled "Who owns board columns, roles and permissions" is numbered 26; if it carries another number, use that number in the note. This task does not edit 07.

**Where this task stops.** Product 05 is a research record: this task inserts the note and nothing else. The bold heading line itself, the three-row table under it, the paragraph after the table ("The enum merges local registry states … so the app never has to know harness semantics."), the file's status/date line and every other section stay byte-for-byte as they are. No file under `research/*/reviews/` and no code changes.

### Targets

- `research/product-startup-research/05-harness-integration.md` — one note inserted under the "**Status → board column (normative, owned by the harness, not the app):**" line.

**Work:**

- [ ] Insert, between the "**Status → board column (normative, owned by the harness, not the app):**" line and the table's `| Board column | Statuses |` header, a blank line, then this note as one line, then a blank line (the table keeps a blank line above it so it still renders):

  ```
  > **Note (2026-12-04):** superseded on ownership. The claim in this heading that the mapping is "owned by the harness, not the app", and the sentence after the table that the contract documents it "so the app never has to know harness semantics", are superseded by [`07-recommendation.md` §2 row 26](../architecture-research/07-recommendation.md#2-resolved-disagreements) (owner decision, Issue #28): board columns and card placement are Studio's, roles are GitHub's, and the harness owns the status enum and what each status means. The table below stays as the harness's status vocabulary plus Studio's current default placement (`columnOf` in `src/shared/domain/run.ts`).
  ```

- [ ] Leave the rest of the file untouched: `research/` is in `.prettierignore`, so do not run Prettier or reflow anything.

**Verification:**

- `git diff -- research/product-startup-research/05-harness-integration.md` shows only added lines (the note and its surrounding blank lines) and no removed line.
- The link target resolves: `research/architecture-research/07-recommendation.md` has the heading `## 2. Resolved disagreements`, and its row titled "Who owns board columns, roles and permissions" carries the number the note cites.
- Run `git grep -niE 'owned by the harness|board column|approv' -- 'research/**' ':!research/*/reviews/**'` and check every hit against the story index's `## Scope register`: each hit is a register row or lies inside the 07 rows Task 1 added or the note this task added. Product 05's "owned by the harness" line now has the note directly under it, so no unannotated claim of harness ownership of columns remains.
- `git status --porcelain` lists `research/product-startup-research/05-harness-integration.md` and no other path outside the run-artifact tree `devscene/`.
