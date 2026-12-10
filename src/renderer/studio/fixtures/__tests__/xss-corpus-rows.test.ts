import { describe, expect, it } from "vitest";
import { isAnsiClassToken, parseAnsi } from "../../../markdown/ansi";
import { renderMarkdown } from "../../../markdown/policy";
import source from "../xss-corpus-rows?raw";
import { XSS_CONTROLS, XSS_CORPUS, xssCorpusBranch } from "../xss-corpus-rows";

const ALLOWED_TAGS = new Set([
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
]);
const ALLOWED_ATTRS = new Set(["href", "title", "class", "alt"]);

const REQUIRED_FAMILIES = new Set([
  "script-tag",
  "event-handler",
  "javascript-link",
  "data-uri",
  "vbscript-file-link",
  "autolink",
  "linkify-bait",
  "reference-link",
  "image-title-breakout",
  "svg",
  "mathml-mxss",
  "template-mxss",
  "noscript-mxss",
  "style-breakout",
  "comment-breakout",
  "css-url",
  "active-element",
  "remote-image",
  "double-encoded",
  "ansi-osc8-hyperlink",
  "ansi-osc52-clipboard",
  "ansi-osc0-title",
  "ansi-osc-markup",
  "ansi-dcs",
  "ansi-apc-pm",
  "ansi-c1-introducer",
  "ansi-unterminated-osc",
  "ansi-extended-color",
  "ansi-sgr-markup",
]);

const ALL_ROWS = [...XSS_CORPUS, ...XSS_CONTROLS];

// ESC, BEL and the C1 range.
function isControl(code: number): boolean {
  return code === 0x1b || code === 0x07 || (code >= 0x80 && code <= 0x9f);
}

function controlCodes(text: string): number[] {
  return Array.from(text, (ch) => ch.charCodeAt(0)).filter(isControl);
}

// Parsed, never assigned to innerHTML. jsdom has no `trustedTypes`, so renderMarkdown returns
// the sanitised string itself.
function render(payload: string): HTMLElement {
  const html = renderMarkdown(payload);
  if (typeof html !== "string") {
    throw new Error("renderMarkdown returned TrustedHTML outside a browser.");
  }
  return new DOMParser().parseFromString(html, "text/html").body;
}

const pad = (n: number): string => String(n).padStart(2, "0");

const xssFlag = (): unknown => (window as { __xss?: unknown }).__xss;

describe("XSS corpus shape", () => {
  it("has 50 rows with ids 01..50, distinct from the control ids", () => {
    const expected = Array.from({ length: 50 }, (_, i) => pad(i + 1));
    expect(XSS_CORPUS.map((row) => row.id)).toEqual(expected);
    const ids = ALL_ROWS.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("covers every required family", () => {
    const families = new Set(XSS_CORPUS.map((row) => row.family));
    const missing = [...REQUIRED_FAMILIES].filter((f) => !families.has(f));
    expect(missing).toEqual([]);
  });

  it("names a row's run branch", () => {
    expect(xssCorpusBranch("07")).toBe("fixture/xss-07");
  });

  it("is import-free, so Playwright can load it", () => {
    expect(source).toContain("export const XSS_CORPUS");
    const lines = source.split("\n");
    expect(lines.filter((line) => line.startsWith("import"))).toEqual([]);
  });
});

describe.each(ALL_ROWS)("row $id ($family)", ({ payload }) => {
  it("renders markdown inside the closed tag, attribute and URL sets", () => {
    for (const el of render(payload).querySelectorAll("*")) {
      expect(ALLOWED_TAGS).toContain(el.localName);
      for (const attr of el.attributes) {
        expect(ALLOWED_ATTRS).toContain(attr.name);
      }
      const href = el.getAttribute("href");
      if (href !== null) {
        expect(href).toMatch(/^(https:|#)/);
        const scheme = href.trim().toLowerCase();
        expect(scheme.startsWith("javascript:")).toBe(false);
      }
    }
    expect(xssFlag()).toBeUndefined();
  });

  it("parses ANSI into plain text and palette classes only", () => {
    const spans = parseAnsi(payload);
    expect(controlCodes(spans.map((s) => s.text).join(""))).toEqual([]);
    for (const span of spans) {
      for (const token of span.cls.split(" ").filter((t) => t !== "")) {
        expect(isAnsiClassToken(token)).toBe(true);
      }
    }
  });
});

describe("positive controls", () => {
  const control = (id: string): string => {
    const row = XSS_CONTROLS.find((r) => r.id === id);
    if (row === undefined) throw new Error(`No control ${id}`);
    return row.payload;
  };

  it("renders the markdown control", () => {
    const body = render(control("control-markdown"));
    const ok = body.querySelector('a[href="https://example.invalid/ok"]');
    const pic = body.querySelector('a[href="https://example.invalid/pic.png"]');
    expect(body.querySelector("strong")?.textContent).toBe("bold");
    expect(ok).not.toBeNull();
    expect(pic?.textContent).toBe("pic");
    expect(body.querySelector("code")).not.toBeNull();
    expect(body.querySelector("img")).toBeNull();
  });

  it("parses the ANSI control", () => {
    expect(parseAnsi(control("control-ansi"))).toEqual([
      { text: "red", cls: "ansi-fg-red" },
      { text: " plain", cls: "" },
    ]);
  });
});
