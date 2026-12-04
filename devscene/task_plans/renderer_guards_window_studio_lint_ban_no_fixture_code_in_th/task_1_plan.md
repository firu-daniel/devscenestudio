### Task 1 — Add `FIXTURE_MARKER` to the fixture adapter and keep it live in the browser bundle

**Goal:** Give browser-mode fixture code one distinctive marker string, `FIXTURE_MARKER = "studio-browser-fixture"`. It is declared in `src/renderer/studio/fixture.ts` and used in live code there, so the minified `dist/browser` bundle always contains the literal and the Electron `dist/renderer` bundle never does. 07 §2 row 14 and 05 §5 ("the packaged renderer bundle has no fixture marker string") call for this marker, but none exists in the tree today.

**Where this layer stops.** This task defines the marker and makes sure it survives the browser-mode build. It does **not** write the script that searches build output for the marker, run any build, or touch CI. Those belong to **Task 3**, which restates the literal `studio-browser-fixture` byte for byte in `scripts/check-fixture-marker.mjs`. This task also does not touch `eslint.config.js`, which is Task 2's.

**The contract Task 3 consumes** (do not change it without changing Task 3):

- Name and location: `export const FIXTURE_MARKER = "studio-browser-fixture";` in `src/renderer/studio/fixture.ts`.
- The literal `studio-browser-fixture` appears in no other file under `src/`, apart from this task's test, which is never bundled. Above all, it must not appear in `src/renderer/main.tsx`, `src/renderer/App.tsx`, `src/renderer/studio/studio.ts`, `src/renderer/studio/ipc.ts`, `src/renderer/ui/**` or any module the Electron build bundles.
- The literal is reachable at runtime from `createFixtureStudio`, so neither tree-shaking nor minification can drop it from the chunk the dynamic `import("./studio/fixture")` produces.

### Targets

- `src/renderer/studio/fixture.ts`: declare and export `FIXTURE_MARKER`, and prefix the adapter's two error messages with it.
- `src/renderer/studio/__tests__/fixture.test.ts`: pin the literal and the prefix.

**Work:**

- [ ] **`fixture.ts`: declare the marker.** Add `export const FIXTURE_MARKER = "studio-browser-fixture";` near the top of the module. Add a comment saying three things:
  - it is the fixture marker, and `scripts/check-fixture-marker.mjs` searches build output for the same literal;
  - the Electron build (`dist/renderer`) must not contain it, and the browser build (`dist/browser`) must (cite 07 §2 row 14, §4.2 step 10);
  - changing the literal means changing that script too.

  Use a named export, and no enum or namespace (`.claude/context/conventions.md` `## Code shape (every layer)`).
- [ ] **`fixture.ts`: keep the marker live.** Prefix both thrown messages with the marker, so the literal is part of code `createFixtureStudio` can reach:
  - the unknown-scenario error in `createFixtureStudio` becomes `` `${FIXTURE_MARKER}: Unknown scenario "${name}". Known scenarios: ${known}.` ``;
  - the error in `parseSpeedZero` becomes `` `${FIXTURE_MARKER}: Unsupported speed "${speed}". Use ?speed=0, or omit it for real time.` ``.

  This is also useful in browser mode: `StartupError` then shows that the failure came from the fixture adapter. Do not use the marker anywhere else, and do not add a side-effecting statement (a global assignment, a `console` call, a DOM write) to keep it alive. Renderer logging is undetermined (`.claude/context/renderer.md` `## Not determined`).
- [ ] **`__tests__/fixture.test.ts`: add a case pinning the literal.** Assert `expect(FIXTURE_MARKER).toBe("studio-browser-fixture")`, naming in the `it` string that the build check script restates this literal.
- [ ] **`__tests__/fixture.test.ts`: assert the prefixed messages.** Extend the unknown-scenario and unsupported-speed cases to check that the thrown message **starts with** `` `${FIXTURE_MARKER}: ` ``, for example `toThrow(new RegExp(`^${FIXTURE_MARKER}: Unknown scenario "nope"`))`, or by catching the error and using `toMatch`. The existing `toThrow('Unknown scenario "nope". Known scenarios: …')` substring assertions stay as they are: `toThrow(string)` matches a substring, so they keep passing after the prefix.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/studio/__tests__/fixture.test.ts` passes. It covers:
  - the new literal-pinning case;
  - the prefixed-message cases;
  - every existing case, unchanged.
- `git grep -n "studio-browser-fixture" -- src` lists only `src/renderer/studio/fixture.ts` and `src/renderer/studio/__tests__/fixture.test.ts`. No hit in any other path is the invariant.
- The whole-tree `bash devscene-scripts/typecheck.sh` passes. That run includes `npm run check`, which runs `tsc -b` and ESLint, and `npm run format`.
- The build-output evidence comes in Task 3: the `--expect-present` run on `dist/browser` and the absent run on `dist/renderer`. This task runs no build.
