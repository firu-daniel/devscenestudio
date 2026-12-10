import type { App } from "electron";
import { describe, expect, it, vi } from "vitest";
import { applySessionPolicy, secureWebPreferences } from "../hardening";

type Listener = (...args: unknown[]) => unknown;

const firstArg = (fn: { mock: { calls: unknown[][] } }) =>
  fn.mock.calls[0]?.[0] as Listener;

function fakeEmitter() {
  const listeners = new Map<string, Listener[]>();
  return {
    on(event: string, listener: Listener) {
      listeners.set(event, [...(listeners.get(event) ?? []), listener]);
      return this;
    },
    emit(event: string, ...args: unknown[]) {
      for (const listener of listeners.get(event) ?? []) listener(...args);
    },
  };
}

function setup() {
  const app = fakeEmitter();
  const session = {
    setPermissionRequestHandler: vi.fn(),
    setPermissionCheckHandler: vi.fn(),
    setDevicePermissionHandler: vi.fn(),
  };
  const onDenied = vi.fn();
  applySessionPolicy({
    app: app as unknown as Pick<App, "on">,
    session,
    appOrigins: ["app://studio"],
    onDenied,
  });

  let openWindow: ((details: { url: string }) => unknown) | undefined;
  const contents = {
    ...fakeEmitter(),
    getURL: () => "app://studio/index.html",
    setWindowOpenHandler: (handler: (details: { url: string }) => unknown) => {
      openWindow = handler;
    },
  };
  app.emit("web-contents-created", {}, contents);

  const navigate = (event: string, url: string) => {
    const details = { url, preventDefault: vi.fn() };
    contents.emit(event, details);
    return details.preventDefault;
  };

  return { session, onDenied, contents, navigate, openWindow };
}

const url = "https://example.com/";

describe("secureWebPreferences", () => {
  it("returns exactly the 05 §4 preferences", () => {
    expect(secureWebPreferences("/p/preload.cjs")).toEqual({
      preload: "/p/preload.cjs",
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      webSecurity: true,
      webviewTag: false,
      navigateOnDragDrop: false,
      spellcheck: false,
    });
  });
});

describe("applySessionPolicy", () => {
  it("denies permission requests, checks and device access", () => {
    const { session } = setup();

    const callback = vi.fn();
    firstArg(session.setPermissionRequestHandler)({}, "media", callback, {});
    expect(callback).toHaveBeenCalledWith(false);

    const check = firstArg(session.setPermissionCheckHandler);
    expect(check(null, "media", "app://studio", {})).toBe(false);

    const device = firstArg(session.setDevicePermissionHandler);
    expect(device({})).toBe(false);
  });

  it("denies window.open", () => {
    const { openWindow, onDenied } = setup();
    const response = openWindow?.({ url });
    expect(response).toEqual({ action: "deny" });
    expect(onDenied).toHaveBeenCalledWith("window-open", url);
  });

  it("prevents webview attachment", () => {
    const { contents, onDenied } = setup();
    const event = { preventDefault: vi.fn() };
    contents.emit("will-attach-webview", event, {}, { src: url });
    expect(event.preventDefault).toHaveBeenCalled();
    expect(onDenied).toHaveBeenCalledWith("will-attach-webview", url);
  });

  const events = ["will-navigate", "will-frame-navigate", "will-redirect"];
  const targets = [
    "https://example.com/",
    "app://studio/other.html",
    "file:///etc/passwd",
  ];

  for (const event of events) {
    for (const target of targets) {
      it(`prevents ${event} to ${target}`, () => {
        const { navigate, onDenied } = setup();
        expect(navigate(event, target)).toHaveBeenCalled();
        expect(onDenied).toHaveBeenCalledWith(event, target);
      });
    }
  }

  it("allows a same-origin reload of the current page", () => {
    const { navigate, onDenied } = setup();
    const preventDefault = navigate("will-navigate", "app://studio/index.html");
    expect(preventDefault).not.toHaveBeenCalled();
    expect(onDenied).not.toHaveBeenCalled();
  });
});
