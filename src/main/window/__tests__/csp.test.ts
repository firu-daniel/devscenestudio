import { describe, expect, it } from "vitest";
import { CSP } from "../csp";

const directives = CSP.split("; ").map((directive) => {
  const [name = "", ...values] = directive.split(" ");
  return { name, value: values.join(" ") };
});

const valueOf = (name: string) =>
  directives.find((directive) => directive.name === name)?.value;

describe("CSP", () => {
  it("names each directive once", () => {
    const names = directives.map((directive) => directive.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it("requires Trusted Types for scripts", () => {
    expect(valueOf("require-trusted-types-for")).toBe("'script'");
  });

  it("allows exactly the two Studio policies, without duplicates", () => {
    expect(valueOf("trusted-types")).toBe("studio-html studio-purify");
    expect(CSP).not.toContain("'allow-duplicates'");
  });

  it("limits scripts and styles to the app's own origin", () => {
    expect(valueOf("script-src")).toBe("'self'");
    expect(valueOf("style-src")).toBe("'self'");
  });

  it("allows no inline code, eval or wildcard source", () => {
    for (const { value } of directives) {
      expect(value).not.toContain("'unsafe-inline'");
      expect(value).not.toContain("'unsafe-eval'");
      expect(value).not.toContain("*");
    }
  });

  it("blocks connections and allows only own and data: images", () => {
    expect(valueOf("connect-src")).toBe("'none'");
    expect(valueOf("img-src")).toBe("'self' data:");
  });
});
