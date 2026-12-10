// The renderer's Content-Security-Policy, the 05 §4 policy. No imports: build tooling reads this file too.
// `trusted-types` lists exactly the two policies src/renderer/markdown/policy.ts creates, so a
// third `createPolicy` or a duplicate name throws.
// It is served as a response header — by `app://studio` (window/app-protocol.ts) in Electron and
// by `vite preview` in browser mode — and never as a <meta>.
export const CSP = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "require-trusted-types-for 'script'",
  "trusted-types studio-html studio-purify",
].join("; ");
