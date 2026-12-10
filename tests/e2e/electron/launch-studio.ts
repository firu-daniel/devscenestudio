// Launches the real app from the unpackaged `dist/` (`npm run build` first) for an `electron` spec.
// Each launch gets its own user-data directory: main.ts takes the single-instance lock, so a second
// launch sharing one would quit at once, and parallel workers would kill each other's apps.
// ELECTRON_RUN_AS_NODE is unset because with it Electron runs as plain Node and never opens a
// window (07 §4.2 step 11). Never pass `--no-sandbox`: CI sets up the SUID sandbox.
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  _electron,
  type ElectronApplication,
  type Page,
} from "@playwright/test";

export interface LaunchedStudio {
  app: ElectronApplication;
  page: Page;
  close(): Promise<void>;
}

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

function launchEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value;
  }
  delete env["ELECTRON_RUN_AS_NODE"];
  return env;
}

export async function launchStudio(): Promise<LaunchedStudio> {
  const dir = await mkdtemp(path.join(os.tmpdir(), "studio-e2e-"));
  const removeDir = () => rm(dir, { recursive: true, force: true });
  let app: ElectronApplication;
  try {
    app = await _electron.launch({
      args: [REPO_ROOT, `--user-data-dir=${dir}`],
      cwd: REPO_ROOT,
      env: launchEnv(),
    });
  } catch (error) {
    await removeDir();
    throw error;
  }
  try {
    const page = await app.firstWindow();
    await page.waitForLoadState("domcontentloaded");
    return {
      app,
      page,
      async close() {
        try {
          await app.close();
        } finally {
          await removeDir();
        }
      },
    };
  } catch (error) {
    await app.close().catch(() => {});
    await removeDir();
    throw error;
  }
}
