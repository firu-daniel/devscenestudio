import { describe, expect, it } from "vitest";
import { originOf } from "../origin";

describe("originOf", () => {
  it("keeps scheme and host of an app: URL, dropping path and fragment", () => {
    expect(originOf("app://studio/index.html#/run/x")).toBe("app://studio");
  });

  it("normalises the host", () => {
    expect(originOf("app://STUDIO/x")).toBe("app://studio");
  });

  it("matches URL.origin for a special scheme", () => {
    expect(originOf("https://example.com/a")).toBe("https://example.com");
  });

  it("returns an empty string for a URL that does not parse", () => {
    expect(originOf("not a url")).toBe("");
  });

  it("exists because URL.origin is 'null' for app:", () => {
    expect(new URL("app://studio/").origin).toBe("null");
  });
});
