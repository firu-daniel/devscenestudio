// Every window is created here, with `secureWebPreferences`.
// Navigation, window-open and permission denials live in `hardening.ts` (`applySessionPolicy`), on
// every webContents, so a future window cannot forget them: attach none of them here.
import type { BrowserWindow } from "electron";
import { secureWebPreferences } from "./hardening";
import { originOf } from "../app/origin";

export function createMainWindow(deps: {
  BrowserWindow: typeof BrowserWindow;
  preloadPath: string;
  entryUrl: string;
  appOrigins: readonly string[];
}): BrowserWindow {
  if (!deps.appOrigins.includes(originOf(deps.entryUrl))) {
    throw new Error(`Refusing to load ${deps.entryUrl}: not an app origin.`);
  }

  const window = new deps.BrowserWindow({
    width: 1024,
    height: 720,
    show: false,
    webPreferences: secureWebPreferences(deps.preloadPath),
  });
  window.once("ready-to-show", () => window.show());
  void window.loadURL(deps.entryUrl);
  return window;
}
