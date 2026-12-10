### Task 7 — Correct the CSP comment in `src/renderer/index.html`

**Goal:** Make the renderer's HTML entry state where its Content-Security-Policy comes from now. It arrives as a response header: from `app://studio` in Electron, and from `vite preview` in browser mode. It is never a `<meta>` tag. The renderer still writes no CSP of its own (`.claude/context/renderer.md` `## Security`; 07 §2 row 21).

**Where this layer stops.** This is a comment change; the markup is unchanged. Two other tasks do the rest:

- **Task 3** serves the header from `app://studio`, through `src/main/window/app-protocol.ts`.
- **Task 10** removes the `studio-csp-meta` plugin from `vite.config.ts`, which is what actually stops the build from injecting the tag.

Until Task 10 lands, the built HTML still carries the meta tag, with the same policy as the header. That is harmless: both apply, and they match (05 §4 "CSP delivery").

### Targets

- `src/renderer/index.html` — the comment on line 5.

**Work:**

- [ ] Replace `<!-- The production build adds the Content-Security-Policy meta tag (vite.config.ts). -->` with a comment saying the Content-Security-Policy is the `CSP` constant in `src/main/window/csp.ts`, served as a response header by `app://studio` in Electron and by `vite preview` in browser mode, and that this file carries none.

**Verification:**

- `bash devscene-scripts/typecheck.sh` passes, including Prettier.
- `src/renderer/index.html` contains no `meta` with `http-equiv`, and its comment no longer mentions a meta tag.
