import { afterEach, describe, expect, it, vi } from "vitest";

const ALLOWED_ATTRS = new Set(["href", "title", "class", "alt"]);

interface Rules {
  createHTML: (input: string) => string;
  createScriptURL?: (input: string) => string;
}

// A fresh module per load: the policies are claimed at module load.
const load = async () => {
  vi.resetModules();
  return import("../policy");
};

const parse = (html: string): HTMLElement =>
  new DOMParser().parseFromString(html, "text/html").body;

// Stringifies to its value, as a real TrustedHTML does when DOMPurify assigns it to innerHTML.
class FakeTrustedHTML {
  readonly policy: string;
  readonly value: string;
  constructor(policy: string, value: string) {
    this.policy = policy;
    this.value = value;
  }
  toString(): string {
    return this.value;
  }
}

describe("renderMarkdown under a Trusted Types stub", () => {
  let clearPurifier: (() => void) | undefined;

  afterEach(() => {
    // DOMPurify keeps the last TRUSTED_TYPES_POLICY across calls, and node_modules survive resetModules.
    clearPurifier?.();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  const setup = async () => {
    const order: string[] = [];
    const policies = new Map<string, { name: string; rules: Rules }>();
    const create = vi.fn((name: string, rules: Rules) => {
      order.push(`create:${name}`);
      const policy = {
        name,
        rules,
        createHTML: (input: string) =>
          new FakeTrustedHTML(name, rules.createHTML(input)),
        createScriptURL: (input: string) => rules.createScriptURL?.(input),
      };
      policies.set(name, policy);
      return policy;
    });
    vi.stubGlobal("trustedTypes", { createPolicy: create });
    vi.resetModules();
    const { default: purifier } = await import("dompurify");
    clearPurifier = () => {
      purifier.clearConfig();
    };
    const sanitize = vi.spyOn(purifier, "sanitize");
    const { renderMarkdown } = await import("../policy");
    order.push("imported");
    return { order, policies, create, sanitize, renderMarkdown };
  };

  it("creates studio-purify then studio-html, once each, at import", async () => {
    const { order, create } = await setup();
    expect(order).toEqual([
      "create:studio-purify",
      "create:studio-html",
      "imported",
    ]);
    expect(create).toHaveBeenCalledTimes(2);
  });

  it("makes studio-purify a pass-through", async () => {
    const { policies } = await setup();
    const rules = policies.get("studio-purify")?.rules;
    expect(rules?.createHTML("<b>x</b>")).toBe("<b>x</b>");
    expect(rules?.createScriptURL?.("https://a.invalid/")).toBe(
      "https://a.invalid/",
    );
  });

  it("returns studio-html's output and hands DOMPurify the studio-purify policy", async () => {
    const { policies, sanitize, renderMarkdown, create } = await setup();
    const result = renderMarkdown("**b**");
    expect(result).toBeInstanceOf(FakeTrustedHTML);
    expect(result).toMatchObject({
      policy: "studio-html",
      value: "<p><strong>b</strong></p>\n",
    });
    expect(create).toHaveBeenCalledTimes(2);
    expect(sanitize).toHaveBeenCalled();
    const purify = policies.get("studio-purify");
    for (const [, cfg] of sanitize.mock.calls) {
      expect(cfg?.TRUSTED_TYPES_POLICY).not.toBeNull();
      expect(cfg?.TRUSTED_TYPES_POLICY).toBe(purify);
    }
  });
});

describe("renderMarkdown in jsdom", () => {
  const render = async (markdown: string): Promise<HTMLElement> => {
    const { renderMarkdown } = await load();
    const out = renderMarkdown(markdown);
    expect(typeof out).toBe("string");
    return parse(out as string);
  };

  const expectOnlyAllowedAttrs = (root: HTMLElement) => {
    for (const el of root.querySelectorAll("*")) {
      for (const attr of el.getAttributeNames()) {
        expect(ALLOWED_ATTRS.has(attr)).toBe(true);
      }
    }
  };

  const cases = [
    "**b**",
    "<script>alert(1)</script>",
    "[x](javascript:alert(1))",
    "[x](http://example.invalid/)",
    "[x](https://example.invalid/)",
    "[x](#top)",
    "![alt](https://example.invalid/i.png)",
    "| a | b |\n|:-|-:|\n| 1 | 2 |",
    "https://example.invalid",
    "3. three\n4. four",
    "<img src=x onerror=alert(1)>",
  ];

  it("renders bold as strong", async () => {
    const root = await render("**b**");
    expect(root.querySelector("strong")?.textContent).toBe("b");
  });

  it("escapes raw HTML as text", async () => {
    const root = await render("<script>alert(1)</script>");
    expect(root.querySelector("script")).toBeNull();
    expect(root.textContent).toContain("<script>alert(1)</script>");
  });

  it.each(["[x](javascript:alert(1))", "[x](http://example.invalid/)"])(
    "drops a non-https href: %s",
    async (markdown) => {
      const root = await render(markdown);
      expect(root.querySelector("[href]")).toBeNull();
    },
  );

  it.each([
    ["[x](https://example.invalid/)", "https://example.invalid/"],
    ["[x](#top)", "#top"],
  ])("keeps an https or fragment href: %s", async (markdown, href) => {
    const root = await render(markdown);
    expect(root.querySelector("a")?.getAttribute("href")).toBe(href);
  });

  it("rewrites an image to a link", async () => {
    const root = await render("![alt](https://example.invalid/i.png)");
    expect(root.querySelector("img")).toBeNull();
    const link = root.querySelector("a");
    expect(link?.getAttributeNames()).toEqual(["href"]);
    expect(link?.getAttribute("href")).toBe("https://example.invalid/i.png");
    expect(link?.textContent).toBe("alt");
  });

  it("renders a pipe table with no style attribute", async () => {
    const root = await render("| a | b |\n|:-|-:|\n| 1 | 2 |");
    expect(root.querySelector("table")).not.toBeNull();
    expect(root.querySelector("[style]")).toBeNull();
  });

  it("linkifies a bare https URL", async () => {
    const root = await render("see https://example.invalid now");
    expect(root.querySelector("a")?.getAttribute("href")).toBe(
      "https://example.invalid",
    );
  });

  it.each(cases)("emits only allowed attributes: %s", async (markdown) => {
    expectOnlyAllowedAttrs(await render(markdown));
  });
});
