// A run's live log as plain text (07 §4.1 step 6, §3.5 "Log tail"): virtualised fixed-height rows
// keyed by the wire `seq`, a follow toggle, and visible `skipped` markers. Lines are React text
// nodes only: each row renders the spans parsed at ingest, styled solely by the closed ANSI class
// palette (05 §1 row 3), never an inline style, a link or HTML.
import { useVirtualizer } from "@tanstack/react-virtual";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import type { RepoId } from "../../../shared/domain/repo";
import { type TailLine, useLogTail } from "../../state/use-log-tail";

const LOG_ROW_HEIGHT_PX = 16;
const LOG_VIEWPORT_HEIGHT_PX = 480;
const LOG_OVERSCAN_ROWS = 5;

function LogRow({ line }: { line: TailLine }) {
  if ("skipped" in line) {
    return (
      <span data-testid="log-tail-skipped" className="italic opacity-60">
        {`… ${String(line.skipped)} lines skipped`}
      </span>
    );
  }
  return (
    <span data-testid="log-tail-row">
      {line.spans.map((span, i) =>
        span.cls === "" ? (
          <Fragment key={i}>{span.text}</Fragment>
        ) : (
          <span key={i} className={span.cls}>
            {span.text}
          </span>
        ),
      )}
    </span>
  );
}

export function LogTail({ repo, branch }: { repo: RepoId; branch: string }) {
  const { ring, version } = useLogTail(repo, branch);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [follow, setFollow] = useState(true);

  // The viewport's height is fixed by its own CSS, so it is reported rather than measured: the
  // rendered window is then bounded the same in a browser and in jsdom, which has no layout.
  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Virtual's documented hook; nothing here is memoised by the compiler
  const virtualizer = useVirtualizer<HTMLDivElement, HTMLDivElement>({
    count: ring.size,
    getScrollElement: () => scrollRef.current,
    estimateSize: () => LOG_ROW_HEIGHT_PX,
    getItemKey: (i) => ring.at(i)?.seq ?? i,
    overscan: LOG_OVERSCAN_ROWS,
    observeElementRect: (_instance, cb) => {
      cb({ width: 0, height: LOG_VIEWPORT_HEIGHT_PX });
      return undefined;
    },
  });

  const scrollToEnd = useCallback(() => {
    if (ring.size > 0) {
      virtualizer.scrollToIndex(ring.size - 1, { align: "end" });
    }
  }, [ring, virtualizer]);

  useEffect(() => {
    if (follow) scrollToEnd();
  }, [follow, version, scrollToEnd]);

  // A programmatic scroll to the end lands at the end, so only the user leaving it switches off.
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const fromEnd = el.scrollHeight - el.clientHeight - el.scrollTop;
    if (fromEnd > LOG_ROW_HEIGHT_PX) setFollow(false);
  };

  return (
    <div className="flex flex-col gap-1">
      <button
        type="button"
        aria-pressed={follow}
        data-testid="log-tail-follow"
        className="self-end rounded border px-2 py-0.5 text-xs"
        onClick={() => setFollow((on) => !on)}
      >
        Follow
      </button>
      <div
        ref={scrollRef}
        data-testid="log-tail"
        onScroll={onScroll}
        className="overflow-auto font-mono text-xs"
        style={{ height: LOG_VIEWPORT_HEIGHT_PX }}
      >
        <div
          className="relative w-full"
          style={{ height: virtualizer.getTotalSize() }}
        >
          {virtualizer.getVirtualItems().map((item) => {
            const line = ring.at(item.index);
            if (!line) return null;
            return (
              <div
                key={item.key}
                className="absolute left-0 w-full whitespace-pre"
                style={{
                  top: item.start,
                  height: LOG_ROW_HEIGHT_PX,
                  lineHeight: `${String(LOG_ROW_HEIGHT_PX)}px`,
                }}
              >
                <LogRow line={line} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
