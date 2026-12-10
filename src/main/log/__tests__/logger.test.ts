import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createLogger } from "../logger";

let tmp: string;

beforeEach(async () => {
  tmp = await mkdtemp(path.join(os.tmpdir(), "studio-logger-"));
});

afterEach(async () => {
  vi.restoreAllMocks();
  await rm(tmp, { recursive: true, force: true });
});

const fixedClock = () => new Date("2026-01-02T03:04:05.000Z");

async function readLines(dir: string): Promise<unknown[]> {
  const text = await readFile(path.join(dir, "main.log"), "utf8");
  return text
    .trimEnd()
    .split("\n")
    .map((line) => JSON.parse(line) as unknown);
}

describe("createLogger", () => {
  it("appends one JSON line per call, in call order", async () => {
    const logger = createLogger(tmp, fixedClock);
    logger.info("first");
    logger.warn("second");
    logger.error("third");
    await logger.flush();

    const lines = await readLines(tmp);
    expect(lines.map((l) => (l as { event: string }).event)).toEqual([
      "first",
      "second",
      "third",
    ]);
  });

  it("writes the injected time, the level, the event and the detail fields", async () => {
    const logger = createLogger(tmp, fixedClock);
    logger.info("startup", { version: "1.0.0" });
    logger.warn("denied", { url: "https://example.com" });
    logger.error("gone", { reason: "crashed", exitCode: 1 });
    await logger.flush();

    expect(await readLines(tmp)).toEqual([
      {
        t: "2026-01-02T03:04:05.000Z",
        level: "info",
        event: "startup",
        version: "1.0.0",
      },
      {
        t: "2026-01-02T03:04:05.000Z",
        level: "warn",
        event: "denied",
        url: "https://example.com",
      },
      {
        t: "2026-01-02T03:04:05.000Z",
        level: "error",
        event: "gone",
        reason: "crashed",
        exitCode: 1,
      },
    ]);
  });

  it("creates a directory that does not exist yet", async () => {
    const dir = path.join(tmp, "nested", "logs");
    const logger = createLogger(dir, fixedClock);
    logger.info("startup");
    await logger.flush();

    expect(await readLines(dir)).toHaveLength(1);
  });

  it("neither throws nor rejects flush() when the directory is unwritable", async () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const notADir = path.join(tmp, "a-file");
    await writeFile(notADir, "");
    const logger = createLogger(notADir, fixedClock);

    expect(() => {
      logger.info("one");
      logger.error("two");
    }).not.toThrow();
    await expect(logger.flush()).resolves.toBeUndefined();
    expect(consoleError).toHaveBeenCalledTimes(1);
  });
});
