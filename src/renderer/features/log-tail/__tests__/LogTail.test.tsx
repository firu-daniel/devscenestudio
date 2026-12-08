import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StudioApi } from "../../../../shared/contract/studio-api";
import type { LogLine } from "../../../../shared/contract/studio-live";
import { RunDetailErrorCode } from "../../../../shared/domain/enums/runs/run-detail-error-codes";
import type { RepoId } from "../../../../shared/domain/repo";
import { err } from "../../../../shared/domain/result";
import { installStudio } from "../../../studio/studio";
import { LogTail } from "../LogTail";

const REPO = "owner/repo" as RepoId;
const ROW_PX = 16;
const VIEWPORT_PX = 480;
const VIEWPORT_ROWS = VIEWPORT_PX / ROW_PX;

type LinesCb = (lines: readonly LogLine[]) => void;

let deliver: LinesCb | undefined;

function fakeStudio(): StudioApi {
  return {
    versions: { electron: "0", chrome: "0", node: "0" },
    onRunsUpdated: () => () => {},
    onIssuesUpdated: () => () => {},
    onLogLines: (_repo, _branch, cb) => {
      deliver = cb;
      return () => {
        deliver = undefined;
      };
    },
    setVisible: () => {},
    getRunDetail: () =>
      Promise.resolve(
        err({ code: RunDetailErrorCode.NotFound, message: "not found" }),
      ),
  };
}

function lines(batch: readonly LogLine[]): void {
  const cb = deliver;
  if (!cb) throw new Error("onLogLines was not subscribed");
  act(() => cb(batch));
}

function frame(): void {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

function textLines(from: number, to: number): LogLine[] {
  const out: LogLine[] = [];
  for (let seq = from; seq <= to; seq += 1) {
    out.push({ seq, text: `line ${seq}` });
  }
  return out;
}

// jsdom has no layout and no Element.scrollTo: give this one scroll element a content height read
// off the virtualiser's sizer, the fixed viewport height, and a scrollTo that lands and reports.
function layOut(el: HTMLElement): void {
  let top = 0;
  const contentHeight = () =>
    Number.parseFloat((el.firstElementChild as HTMLElement).style.height) || 0;
  const max = () => Math.max(contentHeight() - VIEWPORT_PX, 0);
  Object.defineProperty(el, "scrollHeight", {
    configurable: true,
    get: contentHeight,
  });
  Object.defineProperty(el, "clientHeight", {
    configurable: true,
    get: () => VIEWPORT_PX,
  });
  Object.defineProperty(el, "scrollTop", {
    configurable: true,
    get: () => top,
    set: (value: number) => {
      top = Math.min(Math.max(value, 0), max());
    },
  });
  Object.defineProperty(el, "scrollTo", {
    configurable: true,
    value: (options: ScrollToOptions) => {
      el.scrollTop = options.top ?? top;
      el.dispatchEvent(new Event("scroll"));
    },
  });
}

function mount(): HTMLElement {
  render(<LogTail repo={REPO} branch="feat/a" />);
  const el = screen.getByTestId("log-tail");
  layOut(el);
  frame();
  return el;
}

function follow(): HTMLElement {
  return screen.getByTestId("log-tail-follow");
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["requestAnimationFrame", "cancelAnimationFrame"],
  });
  installStudio(fakeStudio());
});

afterEach(() => {
  vi.useRealTimers();
  delete window.__perf;
  deliver = undefined;
});

describe("LogTail", () => {
  it("follows the end of a backfill and appends, rendering only a window of rows", () => {
    mount();
    expect(follow()).toHaveAttribute("aria-pressed", "true");

    lines(textLines(1, 200));
    frame();
    lines(textLines(201, 230));
    lines(textLines(231, 260));
    frame();
    lines(textLines(261, 300));
    frame();

    expect(follow()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("line 300")).toBeInTheDocument();
    expect(screen.queryByText("line 1")).not.toBeInTheDocument();

    const rendered = screen.getAllByTestId("log-tail-row").length;
    expect(rendered).toBeGreaterThan(0);
    expect(rendered).toBeLessThan(300 / 4);
    // Viewport rows plus overscan on both sides.
    expect(rendered).toBeLessThanOrEqual(VIEWPORT_ROWS + 2 * 5 + 1);
  });

  it("renders a skipped line as a marker", () => {
    mount();
    lines([...textLines(1, 3), { seq: 4, skipped: 42 }, ...textLines(46, 48)]);
    frame();

    expect(screen.getByTestId("log-tail-skipped")).toHaveTextContent(
      "… 42 lines skipped",
    );
    expect(screen.getAllByTestId("log-tail-row")).toHaveLength(6);
  });

  it("switches follow off and on with the toggle", () => {
    mount();
    lines(textLines(1, 200));
    frame();

    fireEvent.click(follow());
    expect(follow()).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(follow());
    expect(follow()).toHaveAttribute("aria-pressed", "true");
  });

  it("switches follow off when the user scrolls up, and stays put on appends", () => {
    const el = mount();
    lines(textLines(1, 200));
    frame();

    act(() => {
      el.scrollTop = 0;
      el.dispatchEvent(new Event("scroll"));
    });
    expect(follow()).toHaveAttribute("aria-pressed", "false");

    lines(textLines(201, 220));
    frame();
    expect(el.scrollTop).toBe(0);
    expect(screen.getByText("line 1")).toBeInTheDocument();
    expect(screen.queryByText("line 220")).not.toBeInTheDocument();
  });
});
