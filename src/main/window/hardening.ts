// Window hardening, the 05 §4 table. Electron arrives only as types and injected objects, so
// this module unit-tests without Electron.
import type { App, Session, WebContents, WebPreferences } from "electron";
import { originOf } from "../app/origin";

export function secureWebPreferences(preloadPath: string): WebPreferences {
  return {
    preload: preloadPath,
    contextIsolation: true,
    sandbox: true,
    nodeIntegration: false,
    webSecurity: true,
    webviewTag: false,
    navigateOnDragDrop: false,
    spellcheck: false,
  };
}

export function applySessionPolicy(deps: {
  app: Pick<App, "on">;
  session: Pick<
    Session,
    | "setPermissionRequestHandler"
    | "setPermissionCheckHandler"
    | "setDevicePermissionHandler"
  >;
  appOrigins: readonly string[];
  onDenied: (event: string, url: string) => void;
}): void {
  const { app, session, appOrigins, onDenied } = deps;

  session.setPermissionRequestHandler((_contents, _permission, callback) =>
    callback(false),
  );
  session.setPermissionCheckHandler(() => false);
  session.setDevicePermissionHandler(() => false);

  const withoutFragment = (url: string) => url.split("#", 1)[0] ?? "";

  const guard =
    (contents: WebContents, event: string) =>
    (details: { url: string; preventDefault: () => void }) => {
      const target = details.url;
      const isReload =
        appOrigins.includes(originOf(target)) &&
        withoutFragment(target) === withoutFragment(contents.getURL());
      if (isReload) return;
      details.preventDefault();
      onDenied(event, target);
    };

  app.on("web-contents-created", (_event, contents) => {
    // Electron 45: the target is `details.url`; the positional `url` argument is deprecated.
    contents.on("will-navigate", guard(contents, "will-navigate"));
    contents.on("will-frame-navigate", guard(contents, "will-frame-navigate"));
    contents.on("will-redirect", guard(contents, "will-redirect"));

    // No external-links adapter exists yet, so window.open is denied outright.
    contents.setWindowOpenHandler((details) => {
      onDenied("window-open", details.url);
      return { action: "deny" };
    });

    contents.on("will-attach-webview", (event, _webPreferences, params) => {
      event.preventDefault();
      onDenied("will-attach-webview", params["src"] ?? "");
    });
  });
}
