// Studio's only markdown-to-DOM path (05 §3; 07 §3.2): markdown-it, then DOMPurify, then the
// `studio-html` Trusted Types policy. The only module allowed `createPolicy` (eslint.config.js
// CREATE_POLICY); its two policy names are the CSP `trusted-types` list (src/main/window/csp.ts),
// which carries no 'allow-duplicates', so each is created once, at module load.
import DOMPurify from "dompurify";
import type { Config } from "dompurify";
import MarkdownIt from "markdown-it";

// markdown-it's own validateLink stays in place as the first URL layer (05 §3).
const md = new MarkdownIt({ html: false, linkify: true });

// Every image becomes a link: ALLOWED_ATTR has no `src`, and CSP `img-src` blocks remote images.
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const token = tokens[idx];
  if (token === undefined) return "";
  const src = String(token.attrGet("src") ?? "");
  const title = String(token.attrGet("title") ?? "");
  const alt = self.renderInlineAsText(token.children ?? [], options, env);
  const esc = md.utils.escapeHtml;
  const titleAttr = title ? ` title="${esc(title)}"` : "";
  return `<a href="${esc(src)}"${titleAttr}>${esc(alt || src)}</a>`;
};

// Default mode (no RETURN_DOM*, RETURN_TRUSTED_TYPE or SAFE_FOR_TEMPLATES): sanitize returns a string.
// ALLOWED_ATTR drops markdown-it's table-cell `style` and `ol`'s `start` (05 §3 "Why `ALLOWED_ATTR`").
const CONFIG: Readonly<Config> = Object.freeze({
  ALLOWED_TAGS: [
    "p",
    "br",
    "hr",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "strong",
    "em",
    "del",
    "s",
    "code",
    "pre",
    "blockquote",
    "ul",
    "ol",
    "li",
    "a",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
  ],
  ALLOWED_ATTR: ["href", "title", "class", "alt"],
  ALLOWED_URI_REGEXP: /^(https:|#)/,
});

type Policy = NonNullable<Config["TRUSTED_TYPES_POLICY"]>;
interface PolicyFactory {
  createPolicy(
    name: string,
    rules: {
      createHTML: (input: string) => string;
      createScriptURL?: (input: string) => string;
    },
  ): Policy;
}

const factory = (globalThis as { trustedTypes?: PolicyFactory }).trustedTypes;

// DOMPurify 3.5.0 throws unless the policy it is given has both createHTML and createScriptURL.
const purify = factory?.createPolicy("studio-purify", {
  createHTML: (s) => s,
  createScriptURL: (s) => s,
});

// Never pass `TRUSTED_TYPES_POLICY: null`: under `require-trusted-types-for 'script'` DOMPurify
// then returns an empty string (05 §3, Risk 2). Without a factory the option is omitted instead.
const sanitize = (source: string): string =>
  purify
    ? DOMPurify.sanitize(md.render(source), {
        ...CONFIG,
        TRUSTED_TYPES_POLICY: purify,
      })
    : DOMPurify.sanitize(md.render(source), CONFIG);

const html = factory?.createPolicy("studio-html", { createHTML: sanitize });

// The unwrapped string is jsdom-only: Chromium and Electron always define `trustedTypes`.
export function renderMarkdown(markdown: string): TrustedHTML | string {
  return html ? html.createHTML(markdown) : sanitize(markdown);
}
