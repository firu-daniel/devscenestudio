import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StudioApi } from "../../../../shared/contract/studio-api";
import type { LogLine } from "../../../../shared/contract/studio-live";
import { RunDetailErrorCode } from "../../../../shared/domain/enums/runs/run-detail-error-codes";
import type { RepoId } from "../../../../shared/domain/repo";
import { err } from "../../../../shared/domain/result";
import { isAnsiClassToken } from "../../../markdown/ansi";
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

  it("renders SGR as a closed-palette span followed by plain text", () => {
    mount();
    lines([{ seq: 1, text: "\u001b[1;32mok\u001b[0m done" }]);
    frame();

    const row = screen.getByTestId("log-tail-row");
    const styled = row.querySelector("span.ansi-bold.ansi-fg-green");
    expect(styled).not.toBeNull();
    expect(styled?.textContent).toBe("ok");
    expect(row.childNodes).toHaveLength(2);
    expect(row.childNodes[0]).toBe(styled);
    expect(row.childNodes[1]?.nodeType).toBe(Node.TEXT_NODE);
    expect(row.childNodes[1]?.textContent).toBe(" done");
  });

  it("renders an OSC 8 hyperlink as its text, with no link", () => {
    mount();
    lines([
      {
        seq: 1,
        text: "\u001b]8;;javascript:alert(1)\u0007click\u001b]8;;\u0007",
      },
    ]);
    frame();

    expect(screen.getByTestId("log-tail-row")).toHaveTextContent("click");
    expect(screen.getByTestId("log-tail").querySelector("a")).toBeNull();
  });

  it("renders markup in a coloured line as text", () => {
    mount();
    const markup = "<img src=x onerror=alert(1)>";
    lines([{ seq: 1, text: `\u001b[31m${markup}` }]);
    frame();

    const row = screen.getByTestId("log-tail-row");
    expect(row.textContent).toBe(markup);
    expect(screen.getByTestId("log-tail").querySelector("img")).toBeNull();
  });

  it("renders an OSC-only line as one empty row, not a skipped marker", () => {
    mount();
    lines([{ seq: 1, text: "\u001b]0;title\u0007" }]);
    frame();

    const rows = screen.getAllByTestId("log-tail-row");
    expect(rows).toHaveLength(1);
    expect(rows[0]?.childNodes).toHaveLength(0);
    expect(screen.queryByTestId("log-tail-skipped")).toBeNull();
  });

  it("puts only closed-palette classes and no style inside a row", () => {
    mount();
    lines([
      { seq: 1, text: "\u001b[1;32mok\u001b[0m done" },
      { seq: 2, text: "\u001b[2;3;4;91;104mall\u001b[22;39mrest" },
      { seq: 3, text: "\u001b[38;5;196mext\u001b[48;2;1;2;3mrgb" },
      { seq: 4, text: "plain" },
    ]);
    frame();

    const rows = screen.getAllByTestId("log-tail-row");
    expect(rows).toHaveLength(4);
    let tokens = 0;
    for (const row of rows) {
      for (const el of row.querySelectorAll("*")) {
        expect(el.hasAttribute("style")).toBe(false);
        for (const token of el.classList) {
          expect(isAnsiClassToken(token)).toBe(true);
          tokens += 1;
        }
      }
    }
    expect(tokens).toBeGreaterThan(0);
  });
});
