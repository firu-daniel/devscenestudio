import { app, BrowserWindow, protocol, session } from "electron";
import path from "node:path";
import { createLogger, type Logger } from "./log/logger";
import {
  APP_ENTRY_URL,
  APP_ORIGIN,
  APP_SCHEME_PRIVILEGES,
  registerAppProtocol,
} from "./window/app-protocol";
import { applySessionPolicy } from "./window/hardening";
import { createMainWindow } from "./window/main-window";

// Must run before `ready`.
protocol.registerSchemesAsPrivileged([APP_SCHEME_PRIVILEGES]);
app.enableSandbox();

// 07 §2 row 9: `app://studio` alone; the guarded dev origin arrives with `scripts/dev.mjs`.
const APP_ORIGINS: readonly string[] = Object.freeze([APP_ORIGIN]);

let mainWindow: BrowserWindow | undefined;

function openMainWindow(log: Logger): BrowserWindow {
  const window = createMainWindow({
    BrowserWindow,
    preloadPath: path.join(__dirname, "..", "preload", "preload.cjs"),
    entryUrl: APP_ENTRY_URL,
    appOrigins: APP_ORIGINS,
  });
  window.webContents.on("render-process-gone", (_event, details) =>
    log.error("render-process-gone", { reason: details.reason }),
  );
  return window;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  });

  void app.whenReady().then(() => {
    const log = createLogger(app.getPath("logs"));
    log.info("app-ready", { electron: process.versions.electron });

    registerAppProtocol(protocol, path.join(__dirname, "..", "renderer"));
    applySessionPolicy({
      app,
      session: session.defaultSession,
      appOrigins: APP_ORIGINS,
      onDenied: (event, url) => log.warn("denied", { kind: event, url }),
    });

    mainWindow = openMainWindow(log);

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        mainWindow = openMainWindow(log);
      }
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
