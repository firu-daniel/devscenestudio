import { describe, expect, it, vi } from "vitest";
import {
  APP_ENTRY_URL,
  APP_ORIGIN,
  APP_SCHEME_PRIVILEGES,
  registerAppProtocol,
} from "../app-protocol";
import { CSP } from "../csp";

describe("registerAppProtocol", () => {
  it("registers one host-matched directory route on the app scheme with the CSP header", () => {
    const registerSource = vi.fn();
    registerAppProtocol({ registerSource }, "/abs/renderer");

    expect(registerSource).toHaveBeenCalledTimes(1);
    expect(registerSource).toHaveBeenCalledWith("app", {
      routes: [
        {
          match: { host: "studio" },
          source: {
            type: "directory",
            root: "/abs/renderer",
            index: "index.html",
            headers: { "Content-Security-Policy": CSP },
          },
        },
      ],
    });
  });

  it("throws on a relative renderer root and registers nothing", () => {
    const registerSource = vi.fn();
    expect(() =>
      registerAppProtocol({ registerSource }, "relative/dir"),
    ).toThrow();
    expect(registerSource).not.toHaveBeenCalled();
  });
});

describe("app scheme constants", () => {
  it("privileges the scheme as standard and secure, never bypassing CSP", () => {
    const { privileges } = APP_SCHEME_PRIVILEGES;
    expect(privileges?.standard).toBe(true);
    expect(privileges?.secure).toBe(true);
    expect(privileges).not.toHaveProperty("bypassCSP");
  });

  it("puts the entry URL on the app origin", () => {
    expect(APP_ENTRY_URL.startsWith(`${APP_ORIGIN}/`)).toBe(true);
  });
});
