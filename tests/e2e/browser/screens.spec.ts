// Drives every browser-mode screen on `vite preview` under the served CSP and enforced Trusted
// Types (07 §4.1 steps 8 and 10). Scenarios load with `?speed=0`, so the timed card move is
// proven by its end state: the snapshot has `fixture/card-001` queued in To Do.
import { expect, test } from "@playwright/test";
import {
  installPageGuard,
  type PageGuard,
  TRUSTED_TYPES_DIRECTIVES,
} from "./page-guard";

const BUSY_BOARD = "/?scenario=busyBoard&speed=0";
const BUSY_BOARD_CARDS = 300;
const MOVED_CARD = '[data-card-id="run:fixture/card-001"]';
const LOGGED_BRANCH = "fixture/card-002";

type PerfWindow = { __perf?: { logTailFrames: number } };

let guard: PageGuard;

test.beforeEach(async ({ page, baseURL }) => {
  if (!baseURL) throw new Error("The browser project must set baseURL.");
  guard = await installPageGuard(page, baseURL);
});

// Playwright requires the fixtures argument to be a destructuring pattern, even an empty one.
test.afterEach(async ({}, testInfo) => {
  const record = await guard.collect();
  await testInfo.attach("page-guard", {
    body: JSON.stringify(record, null, 2),
    contentType: "application/json",
  });
  expect(record.pageErrors).toEqual([]);
  expect(
    record.violations.filter((v) =>
      TRUSTED_TYPES_DIRECTIVES.includes(v.effectiveDirective),
    ),
  ).toEqual([]);
  expect(record.dialogs).toEqual([]);
  expect(record.offOriginRequests).toEqual([]);
});

test("the board shows every busyBoard card and applies the timed move", async ({
  page,
}) => {
  await page.goto(BUSY_BOARD);

  await expect(page.getByTestId("board")).toBeVisible();
  for (const column of ["todo", "inProgress", "done"]) {
    await expect(page.getByTestId(`board-column-${column}`)).toBeVisible();
  }
  await expect(page.getByTestId("board-card")).toHaveCount(BUSY_BOARD_CARDS);
  await expect(page.getByTestId("connection-status")).toBeVisible();
  await expect(page.getByTestId("versions")).toContainText("fixture");

  const moved = page.getByTestId("board-column-inProgress").locator(MOVED_CARD);
  await expect(moved).toBeVisible();
  await expect(moved.getByTestId("run-card-phase")).toHaveText("running");
  await expect(
    page.getByTestId("board-column-todo").locator(MOVED_CARD),
  ).toHaveCount(0);

  const marks: number = await page.evaluate(
    () => performance.getEntriesByName("board-populated", "mark").length,
  );
  expect(marks).toBe(1);
});

test("the run detail shows the Issue body and a followed, coloured log tail", async ({
  page,
}) => {
  await page.goto(BUSY_BOARD);
  await page
    .getByTestId("run-card-link")
    .filter({ hasText: new RegExp(`^${LOGGED_BRANCH}$`) })
    .click();

  await expect(page).toHaveURL(/#\/run\/fixture%2Fcard-002$/);
  await expect(page.getByTestId("run-detail-branch")).toHaveText(LOGGED_BRANCH);
  await expect(page.getByTestId("run-detail-issue")).toContainText("#201");

  const markdown = page
    .getByTestId("run-detail-issue-body")
    .getByTestId("safe-markdown");
  await expect(markdown.locator("strong").first()).toBeVisible();
  await expect(markdown.locator("code").first()).toBeVisible();
  await expect(markdown.locator("a").first()).toHaveAttribute(
    "href",
    /^https:/,
  );

  const follow = page.getByTestId("log-tail-follow");
  await expect(page.getByTestId("log-tail-row").first()).toBeVisible();
  await expect(follow).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByTestId("log-tail-row").locator(".ansi-fg-green").first(),
  ).toBeVisible();
  await expect
    .poll(async () => {
      const frames: number = await page.evaluate(
        () => (window as unknown as PerfWindow).__perf?.logTailFrames ?? 0,
      );
      return frames;
    })
    .toBeGreaterThan(0);

  await follow.click();
  await expect(follow).toHaveAttribute("aria-pressed", "false");

  await page.getByRole("link", { name: "Back to board" }).click();
  await expect(page.getByTestId("board")).toBeVisible();
});

test("an unknown run shows the detail error state", async ({ page }) => {
  await page.goto(`${BUSY_BOARD}#/run/fixture%2Fno-such-run`);
  await expect(page.getByTestId("run-detail-error")).toBeVisible();
});

test("the empty scenario shows a board with no cards", async ({ page }) => {
  await page.goto("/?scenario=empty");
  await expect(page.getByTestId("board")).toBeVisible();
  await expect(page.getByTestId("board-card")).toHaveCount(0);
});

test("an unknown scenario shows the startup error", async ({ page }) => {
  await page.goto("/?scenario=nope");
  await expect(page.getByTestId("startup-error")).toContainText(
    'Unknown scenario "nope"',
  );
});
