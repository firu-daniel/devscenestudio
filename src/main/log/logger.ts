// Main's logger: a plain module, not a port; main.ts injects its directory (07 §2 rows 12 and 22).
// It only appends to Studio's own file under the injected directory, never under a repository path.
import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

type Detail = Readonly<Record<string, unknown>>;

export interface Logger {
  info(event: string, detail?: Detail): void;
  warn(event: string, detail?: Detail): void;
  error(event: string, detail?: Detail): void;
  flush(): Promise<void>;
}

export function createLogger(
  dir: string,
  now: () => Date = () => new Date(),
): Logger {
  const file = path.join(dir, "main.log");
  let dirMade = false;
  let reported = false;
  let chain: Promise<void> = Promise.resolve();

  const write = (level: string, event: string, detail: Detail = {}) => {
    const head = { t: now().toISOString(), level, event };
    // The trailing spread keeps `head` first in key order and stops a detail field overwriting it.
    const line = `${JSON.stringify({ ...head, ...detail, ...head })}\n`;
    chain = chain
      .then(async () => {
        if (!dirMade) {
          await mkdir(dir, { recursive: true });
          dirMade = true;
        }
        await appendFile(file, line);
      })
      .catch((err: unknown) => {
        if (reported) return;
        reported = true;
        console.error("studio logger: write failed", file, err);
      });
  };

  return {
    info: (event, detail) => write("info", event, detail),
    warn: (event, detail) => write("warn", event, detail),
    error: (event, detail) => write("error", event, detail),
    flush: () => chain,
  };
}
