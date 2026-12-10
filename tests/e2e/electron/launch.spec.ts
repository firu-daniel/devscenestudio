// The real app on the unpackaged `dist/`: the `app://studio` origin and its header CSP, the preload's
// surface, hash routing with the lazy run-detail chunk, and the session policy's denials.
import { expect, test } from "@playwright/test";
import { CSP } from "../../../src/main/window/csp";
import type { StudioApi } from "../../../src/shared/contract/studio-api";
import { launchStudio, type LaunchedStudio } from "./launch-studio";

const ENTRY_URL = "app://studio/index.html";
const ON_ENTRY = /^app:\/\/studio\/index\.html(#.*)?$/;
const META_CSP = 'http-equiv="Content-Security-Policy"';

// A Record literal fails `tsc -b` on a missing or an extra key, so a new verb breaks this spec.
const STUDIO_API_KEYS = Object.keys({
  versions: true,
  onRunsUpdated: true,
  onIssuesUpdated: true,
  onLogLines: true,
  setVisible: true,
  getRunDetail: true,
} satisfies Record<keyof StudioApi, true>).sort();

type PageWindow = Record<string, unknown>;

const VIOLATIONS_KEY = "__launchSpecViolations";

let studio: LaunchedStudio | undefined;

test.afterEach(async () => {
  await studio?.close();
  studio = undefined;
});

test("launches on app://studio and reaches the board", async () => {
  studio = await launchStudio();
  const { app, page } = studio;

  expect(page.url().startsWith(ENTRY_URL)).toBe(true);
  await expect(page.getByTestId("board")).toBeVisible();
  await expect(
    page.locator('meta[http-equiv="Content-Security-Policy"]'),
  ).toHaveCount(0);

  const served = await app.evaluate(async ({ net }, url) => {
    const response = await net.fetch(url);
    return {
      status: response.status,
      csp: response.headers.get("content-security-policy"),
      body: await response.text(),
    };
  }, ENTRY_URL);
  expect(served.status).toBe(200);
  expect(served.csp).toBe(CSP);
  expect(served.body).not.toContain(META_CSP);
});

test("exposes only window.studio", async () => {
  studio = await launchStudio();
  const { page } = studio;

  const surface = await page.evaluate(() => {
    const w = window as unknown as PageWindow;
    const api = w["studio"] as object;
    return {
      keys: Object.keys(api).sort(),
      require: typeof w["require"],
      process: typeof w["process"],
      ipcRenderer: typeof w["ipcRenderer"],
      apiHasIpcRenderer: "ipcRenderer" in api,
    };
  });
  expect(surface.keys).toEqual(STUDIO_API_KEYS);
  expect(surface.require).toBe("undefined");
  expect(surface.process).toBe("undefined");
  expect(surface.ipcRenderer).toBe("undefined");
  expect(surface.apiHasIpcRenderer).toBe(false);
});

test("hash routing and the lazy run-detail chunk load from app://", async () => {
  studio = await launchStudio();
  const { page } = studio;
  await expect(page.getByTestId("board")).toBeVisible();

  const pageErrors: string[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });
  await page.evaluate((key: string) => {
    const violations: string[] = [];
    (window as unknown as PageWindow)[key] = violations;
    document.addEventListener("securitypolicyviolation", (event) => {
      violations.push(`${event.effectiveDirective} ${event.blockedURI}`);
    });
  }, VIOLATIONS_KEY);

  await page.evaluate(() => {
    location.hash = "#/run/" + encodeURIComponent("fixture/x");
  });

  // The preload's getRunDetail answers NotImplemented, so reaching this element proves the chunk
  // was fetched and ran under the header CSP and Trusted Types.
  await expect(page.getByTestId("run-detail-error")).toBeVisible();
  expect(page.url()).toBe(
    `${ENTRY_URL}#/run/${encodeURIComponent("fixture/x")}`,
  );

  const violations = await page.evaluate(
    (key: string) => (window as unknown as PageWindow)[key] as string[],
    VIOLATIONS_KEY,
  );
  expect(violations).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("the session policy denies window-open and permissions", async () => {
  studio = await launchStudio();
  const { app, page } = studio;
  await expect(page.getByTestId("board")).toBeVisible();

  const opened = await page.evaluate(
    () => window.open("https://example.com/") === null,
  );
  expect(opened).toBe(true);
  expect(app.windows()).toHaveLength(1);

  const permission = await page.evaluate(() =>
    Notification.requestPermission(),
  );
  expect(permission).toBe("denied");
});

test("the session policy denies a navigation away from the app", async () => {
  studio = await launchStudio();
  const { app, page } = studio;
  await expect(page.getByTestId("board")).toBeVisible();

  // Main decides the navigation, so the result is read in main. Playwright records the
  // renderer's request as a pending navigation that main's cancel never resolves, so no
  // page call may follow the attempt.
  const result = await app.evaluate(async ({ BrowserWindow }, target) => {
    const contents = BrowserWindow.getAllWindows()[0]!.webContents;
    // Electron emits will-frame-navigate before will-navigate. applySessionPolicy's guard
    // (attached at web-contents-created, so before this listener) cancels the navigation
    // there, and Electron then never emits will-navigate, so this waits on will-frame-navigate.
    const decided = new Promise<{
      url: string;
      prevented: boolean;
      isMainFrame: boolean;
    }>((resolve) => {
      contents.once("will-frame-navigate", (details) =>
        resolve({
          url: details.url,
          prevented: details.defaultPrevented,
          isMainFrame: details.isMainFrame,
        }),
      );
    });
    await contents.executeJavaScript(
      `location.href = ${JSON.stringify(target)}; true`,
    );
    const navigation = await decided;
    return {
      ...navigation,
      urlAfter: contents.getURL(),
      boardPresent: (await contents.executeJavaScript(
        `document.querySelector('[data-testid="board"]') !== null`,
      )) as boolean,
    };
  }, "https://example.com/");

  expect(result.url).toBe("https://example.com/");
  expect(result.prevented).toBe(true);
  expect(result.isMainFrame).toBe(true);
  expect(result.urlAfter).toMatch(ON_ENTRY);
  expect(result.boardPresent).toBe(true);
});
