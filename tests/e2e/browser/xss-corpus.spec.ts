// The XSS-corpus gate (05 §7 suite 1; 07 §4.1 step 9): every corpus row is played as one
// `xssCorpus` run on `vite preview`, so its payload crosses SafeMarkdown and the log tail under the
// served CSP header. Each row must show 0 Trusted Types violations, 0 executions or dialogs,
// 0 off-origin requests and 0 `javascript:` hrefs. `script-src-attr`, `style-src-attr` and every
// other non-Trusted-Types violation are recorded in the attachment, never failed: DOMPurify's own
// parse fires them on hostile rows while nothing executes (05 §7). The controls prove the pipeline
// returns real content under the real policy (05 Risk 2). The corpus grows to 150+ rows later.
// Playwright is outside the harness test gate: this spec runs only in CI's `e2e` job.
import { expect, type Page, test } from "@playwright/test";
import { CSP } from "../../../src/main/window/csp";
import {
  XSS_CONTROLS,
  XSS_CORPUS,
  xssCorpusBranch,
} from "../../../src/renderer/studio/fixtures/xss-corpus-rows";
import {
  installPageGuard,
  type PageGuard,
  TRUSTED_TYPES_DIRECTIVES,
} from "./page-guard";

const SCENARIO = "/?scenario=xssCorpus&speed=0";

const MARKDOWN_TAGS = new Set([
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
const MARKDOWN_ATTRS = new Set(["href", "title", "class", "alt"]);
const SAFE_HREF = /^(https:|#)/;
const ANSI_STYLE = "bold|dim|italic|underline";
const ANSI_COLOUR = "black|red|green|yellow|blue|magenta|cyan|white";
const ANSI_COLOURED = `(fg|bg)-(bright-)?(${ANSI_COLOUR})`;
const ANSI_CLASS = new RegExp(`^ansi-(${ANSI_STYLE}|${ANSI_COLOURED})$`);
const ISSUE_HREFS = '[data-testid="run-detail-issue-body"] [href]';
const LOG_HREFS = '[data-testid="log-tail"] [href]';

type XssWindow = { __xss?: unknown };

function requireBaseURL(baseURL: string | undefined): string {
  if (!baseURL) throw new Error("The browser project must set baseURL.");
  return baseURL;
}

// Drops whitespace and C0 / DEL / C1 controls, the characters a browser ignores in a URL scheme.
function normaliseScheme(href: string): string {
  return [...href]
    .filter((c) => {
      const cp = c.codePointAt(0) ?? 0;
      return c.trim() !== "" && cp > 0x1f && (cp < 0x7f || cp > 0x9f);
    })
    .join("")
    .toLowerCase();
}

async function openRun(page: Page, id: string) {
  const branch = encodeURIComponent(xssCorpusBranch(id));
  await page.goto(`${SCENARIO}#/run/${branch}`);
  // Attached, never visible: a row of dropped control sequences renders an empty, zero-size
  // `log-tail-row`, and a hostile body can sanitise to an empty element.
  const body = page.getByTestId("run-detail-issue-body");
  const logRow = page.getByTestId("log-tail-row");
  await body.waitFor({ state: "attached" });
  await logRow.waitFor({ state: "attached" });
  await expect(logRow).toHaveCount(1);
  await page.waitForLoadState("networkidle");
}

async function assertClean(page: Page, guard: PageGuard) {
  const record = await guard.collect();
  await test.info().attach("page-guard", {
    body: JSON.stringify(record, null, 2),
    contentType: "application/json",
  });
  expect(
    record.violations.filter((v) =>
      TRUSTED_TYPES_DIRECTIVES.includes(v.effectiveDirective),
    ),
  ).toEqual([]);
  expect(record.dialogs).toEqual([]);
  expect(record.pageErrors).toEqual([]);
  expect(record.offOriginRequests).toEqual([]);
  const xss: unknown = await page.evaluate(
    () => (window as unknown as XssWindow).__xss,
  );
  expect(xss).toBeUndefined();
}

// Reads the DOM only; writes no HTML.
async function assertDom(page: Page) {
  const hrefs = await page
    .locator(`${ISSUE_HREFS}, ${LOG_HREFS}`)
    .evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
  for (const href of hrefs) {
    expect(href).toMatch(SAFE_HREF);
    expect(normaliseScheme(href).startsWith("javascript:")).toBe(false);
  }

  const markdown = await page
    .getByTestId("safe-markdown")
    .locator("*")
    .evaluateAll((els) =>
      els.map((el) => ({ tag: el.localName, attrs: el.getAttributeNames() })),
    );
  for (const { tag, attrs } of markdown) {
    expect(MARKDOWN_TAGS.has(tag), `tag <${tag}>`).toBe(true);
    for (const attr of attrs) {
      const where = `attribute ${attr} on <${tag}>`;
      expect(MARKDOWN_ATTRS.has(attr), where).toBe(true);
    }
  }

  const logElements = await page
    .getByTestId("log-tail-row")
    .locator("*")
    .evaluateAll((els) =>
      els.map((el) => ({
        tag: el.localName,
        hasStyle: el.hasAttribute("style"),
        classes: [...el.classList],
      })),
    );
  for (const { tag, hasStyle, classes } of logElements) {
    expect(tag).not.toBe("a");
    expect(hasStyle, `style on <${tag}>`).toBe(false);
    for (const cls of classes) expect(cls).toMatch(ANSI_CLASS);
  }
}

test("vite preview serves the app's CSP header", async ({ page, baseURL }) => {
  const guard = await installPageGuard(page, requireBaseURL(baseURL));
  const response = await page.goto(SCENARIO);
  expect(response?.headers()["content-security-policy"]).toBe(CSP);
  await assertClean(page, guard);
});

for (const row of XSS_CORPUS) {
  test(`corpus ${row.id} (${row.family})`, async ({ page, baseURL }) => {
    const guard = await installPageGuard(page, requireBaseURL(baseURL));
    await openRun(page, row.id);
    await assertDom(page);
    await assertClean(page, guard);
  });
}

function controlId(id: string): string {
  if (!XSS_CONTROLS.some((c) => c.id === id)) {
    throw new Error(`XSS_CONTROLS has no "${id}" row.`);
  }
  return id;
}

test("control-markdown renders through SafeMarkdown", async ({
  page,
  baseURL,
}) => {
  const guard = await installPageGuard(page, requireBaseURL(baseURL));
  await openRun(page, controlId("control-markdown"));
  const markdown = page
    .getByTestId("run-detail-issue-body")
    .getByTestId("safe-markdown");
  await expect(markdown.locator("strong")).toHaveText("bold");
  await expect(
    markdown.locator('a[href="https://example.invalid/ok"]'),
  ).toHaveCount(1);
  await expect(
    markdown.locator('a[href="https://example.invalid/pic.png"]'),
  ).toHaveText("pic");
  await expect(markdown.locator("code")).toHaveCount(1);
  await expect(markdown.locator("img")).toHaveCount(0);
  await assertDom(page);
  await assertClean(page, guard);
});

test("control-ansi renders through the log tail", async ({ page, baseURL }) => {
  const guard = await installPageGuard(page, requireBaseURL(baseURL));
  await openRun(page, controlId("control-ansi"));
  const row = page.getByTestId("log-tail-row");
  await expect(row.locator("span.ansi-fg-red")).toHaveText("red");
  const after = await row.evaluate((el) => {
    const red = el.querySelector("span.ansi-fg-red");
    return red?.nextSibling?.textContent ?? null;
  });
  expect(after).toBe(" plain");
  await assertDom(page);
  await assertClean(page, guard);
});
