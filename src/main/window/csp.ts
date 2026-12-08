// The renderer's Content-Security-Policy, the 05 §4 policy. No imports: build tooling reads this file too.
// `trusted-types` lists exactly the two policies src/renderer/markdown/policy.ts creates, so a
// third `createPolicy` or a duplicate name throws.
// `vite preview` serves it as a header and the production build still puts it in a <meta> tag
// (vite.config.ts) until Day 2 serves it from app:// and drops the meta.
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
