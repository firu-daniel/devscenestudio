// A mounted log tail's ring and its render clock (07 §2 rows 6–7, §3.5 "Log tail"): batches are
// ingested on arrival, React re-renders at most once per animation frame, and nothing renders
// while the page is hidden because rAF stops (07 §2 row 8). ANSI is parsed at ingest (07 §3.5), so
// a frame re-renders without re-parsing.
import { useEffect, useState } from "react";
import type { LogLine } from "../../shared/contract/studio-live";
import { LogRing } from "../../shared/domain/log-ring";
import type { RepoId } from "../../shared/domain/repo";
import { type AnsiSpan, parseAnsi } from "../markdown/ansi";
import { getStudio } from "../studio/studio";
import { countLogTailFrame } from "./perf";

export type TailLine =
  | { readonly seq: number; readonly spans: readonly AnsiSpan[] }
  | { readonly seq: number; readonly skipped: number };

export interface LogTail {
  readonly ring: LogRing<TailLine>;
  readonly version: number;
}

function toTailLine(line: LogLine): TailLine {
  if ("skipped" in line) return line;
  return { seq: line.seq, spans: parseAnsi(line.text) };
}

export function useLogTail(repo: RepoId, branch: string): LogTail {
  const [tail, setTail] = useState<LogTail>(() => ({
    ring: new LogRing<TailLine>(),
    version: 0,
  }));
  useEffect(() => {
    // Each subscription starts empty: main backfills it as ordinary batches.
    const ring = new LogRing<TailLine>();
    let frame: number | undefined;
    const publish = () => {
      frame = undefined;
      setTail({ ring, version: ring.version });
      countLogTailFrame();
    };
    const schedule = () => {
      frame ??= requestAnimationFrame(publish);
    };
    // Publishes the empty ring, so a changed branch stops showing the previous one's lines.
    schedule();
    const off = getStudio().onLogLines(repo, branch, (lines) => {
      const before = ring.version;
      ring.push(lines.map(toTailLine));
      if (ring.version !== before) schedule();
    });
    return () => {
      off();
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [repo, branch]);
  return tail;
}
