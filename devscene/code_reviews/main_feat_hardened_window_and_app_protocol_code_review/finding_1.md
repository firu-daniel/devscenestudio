### 1. The `denied` log line drops which denial fired, because the logger's head overwrites the `event` detail key

**File:** `src/main/main.ts` (the `applySessionPolicy` call inside `app.whenReady().then`) — "onDenied: (event, url) => log.warn(\"denied\", { event, url })"

`applySessionPolicy` reports each denial as `onDenied(event, url)`, where `event` is the denial kind: `"will-navigate"`, `"will-frame-navigate"`, `"will-redirect"`, `"window-open"` or `"will-attach-webview"` (`src/main/window/hardening.ts` (`applySessionPolicy`)). The composition root forwards it as the detail `{ event, url }`.

`createLogger`'s `write` builds each line as `{ ...head, ...detail, ...head }`, with `head = { t, level, event }` (`src/main/log/logger.ts` (`createLogger`) — "...head, ...detail, ...head"). The trailing spread is deliberate: its comment says it "stops a detail field overwriting it". So the detail's `event` key is always replaced by the head's `event`, which is `"denied"`. Every denial line in `main.log` comes out as `{"t":…,"level":"warn","event":"denied","url":…}`. Nothing in it says whether a navigation, a redirect, a window-open or a webview attach was blocked. That information is the only reason this callback exists, so the security log loses it without any error.

**Fix:** in `src/main/main.ts`, rename the detail key so it cannot collide with the logger's reserved `event` field:

```ts
onDenied: (event, url) => log.warn("denied", { kind: event, url }),
```

Leave `src/main/log/logger.ts` unchanged: its head-wins rule is correct and is pinned by its own test. No test file is edited, so this fix runs no test.
