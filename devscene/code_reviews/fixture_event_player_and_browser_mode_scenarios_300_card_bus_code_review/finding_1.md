### 1. `StartupError`'s header comment still lists an unknown `?scenario=` as browser mode's only startup failure, but `?speed=` can now fail too

**File:** `src/renderer/ui/StartupError.tsx` (header comment) — "or an\n// unknown `?scenario=` in browser mode."

This branch adds a second way that creating the browser-mode adapter can fail. `src/renderer/studio/fixture.ts` (`parseSpeedZero`) throws `Unsupported speed "<value>". Use ?speed=0, or omit it for real time.` for any `?speed=` other than `0`. `src/renderer/main.tsx` (`createStudio`) catches that error and renders `StartupError`, which is the same path an unknown `?scenario=` takes. The component's header comment lists the causes of that screen, and it still names only two: a failed preload in Electron, and an unknown `?scenario=` in browser mode.

The comment is now wrong for this reader: a maintainer or QA agent who sees `DevScene Studio could not start` on a browser-mode URL such as `?scenario=busyBoard&speed=1`. They open the component to learn what can cause it, conclude that only a bad scenario name can, and treat a valid scenario name on this screen as a bug in the component rather than as the deliberate `?speed=` guard.

**Fix:** edit only the comment, and leave the component unchanged:

```tsx
// Shown when the StudioApi adapter can't be created: a failed preload in Electron, or an
// unknown `?scenario=` or unsupported `?speed=` in browser mode.
```

This change touches only a comment, so it needs no test of its own. The full suite runs later, in the Run gates phase.
