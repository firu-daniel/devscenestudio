import type { BrowserWindow, BrowserWindowConstructorOptions } from "electron";
import { describe, expect, it, vi } from "vitest";
import { secureWebPreferences } from "../hardening";
import { createMainWindow } from "../main-window";

function fakeConstructor() {
  const constructed: FakeWindow[] = [];
  class FakeWindow {
    readonly options: BrowserWindowConstructorOptions;
    readonly listeners = new Map<string, () => void>();
    readonly once = vi.fn((event: string, listener: () => void) => {
      this.listeners.set(event, listener);
      return this;
    });
    readonly show = vi.fn();
    readonly loadURL = vi.fn(() => Promise.resolve());

    constructor(options: BrowserWindowConstructorOptions) {
      this.options = options;
      constructed.push(this);
    }
  }
  return {
    BrowserWindow: FakeWindow as unknown as typeof BrowserWindow,
    constructed,
  };
}

function create(entryUrl: string) {
  const fake = fakeConstructor();
  const run = () =>
    createMainWindow({
      BrowserWindow: fake.BrowserWindow,
      preloadPath: "/p/preload.cjs",
      entryUrl,
      appOrigins: ["app://studio"],
    });
  return { ...fake, run };
}

describe("createMainWindow", () => {
  it("constructs one hidden window with the secure web preferences", () => {
    const { run, constructed } = create("app://studio/index.html");
    run();

    expect(constructed).toHaveLength(1);
    const options = constructed[0]?.options;
    expect(options?.webPreferences).toEqual(
      secureWebPreferences("/p/preload.cjs"),
    );
    expect(options?.show).toBe(false);
  });

  it("loads the app entry URL", () => {
    const { run, constructed } = create("app://studio/index.html");
    run();

    expect(constructed[0]?.loadURL).toHaveBeenCalledWith(
      "app://studio/index.html",
    );
  });

  it("shows the window on ready-to-show", () => {
    const { run, constructed } = create("app://studio/index.html");
    run();
    const window = constructed[0];

    expect(window?.show).not.toHaveBeenCalled();
    window?.listeners.get("ready-to-show")?.();
    expect(window?.show).toHaveBeenCalledTimes(1);
  });

  it.each(["file:///x/index.html", "https://example.com/"])(
    "refuses %s and constructs nothing",
    (entryUrl) => {
      const { run, constructed } = create(entryUrl);

      expect(run).toThrow(`Refusing to load ${entryUrl}: not an app origin.`);
      expect(constructed).toHaveLength(0);
    },
  );
});
