import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StudioApi } from "../../../shared/contract/studio-api";
import type { LogLine } from "../../../shared/contract/studio-live";
import { RunDetailErrorCode } from "../../../shared/domain/enums/runs/run-detail-error-codes";
import type { RepoId } from "../../../shared/domain/repo";
import { err } from "../../../shared/domain/result";
import { installStudio } from "../../studio/studio";
import { useLogTail } from "../use-log-tail";

const REPO = "owner/repo" as RepoId;

type LinesCb = (lines: readonly LogLine[]) => void;

interface Fake {
  readonly api: StudioApi;
  readonly onLogLines: ReturnType<typeof vi.fn>;
  readonly offs: ReturnType<typeof vi.fn>[];
  lines(batch: readonly LogLine[]): void;
}

function fakeStudio(): Fake {
  let cb: LinesCb | undefined;
  const offs: ReturnType<typeof vi.fn>[] = [];
  const onLogLines = vi.fn((_repo: RepoId, _branch: string, next: LinesCb) => {
    cb = next;
    const off = vi.fn();
    offs.push(off);
    return off;
  });
  const api: StudioApi = {
    versions: { electron: "0", chrome: "0", node: "0" },
    onRunsUpdated: () => () => {},
    onIssuesUpdated: () => () => {},
    onLogLines,
    setVisible: () => {},
    getRunDetail: () =>
      Promise.resolve(
        err({ code: RunDetailErrorCode.NotFound, message: "not found" }),
      ),
  };
  return {
    api,
    onLogLines,
    offs,
    lines(batch) {
      if (!cb) throw new Error("onLogLines was not subscribed");
      const current = cb;
      act(() => current(batch));
    },
  };
}

function text(seq: number): LogLine {
  return { seq, text: `line ${seq}` };
}

function frame(): void {
  act(() => {
    vi.advanceTimersToNextFrame();
  });
}

function frames(): number {
  return window.__perf?.logTailFrames ?? 0;
}

let fake: Fake;

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["requestAnimationFrame", "cancelAnimationFrame"],
  });
  fake = fakeStudio();
  installStudio(fake.api);
});

afterEach(() => {
  vi.useRealTimers();
  delete window.__perf;
});

function mount(branch = "feat/a") {
  let renders = 0;
  const hook = renderHook(
    ({ b }: { b: string }) => {
      renders += 1;
      return useLogTail(REPO, b);
    },
    { initialProps: { b: branch } },
  );
  // Flush the frame that publishes the new, empty ring.
  frame();
  return { ...hook, renders: () => renders };
}

describe("useLogTail", () => {
  it("subscribes with repo and branch", () => {
    mount("feat/a");
    expect(fake.onLogLines).toHaveBeenCalledTimes(1);
    expect(fake.onLogLines).toHaveBeenCalledWith(
      REPO,
      "feat/a",
      expect.any(Function),
    );
  });

  it("renders once per frame however many batches arrive before it", () => {
    const { result, renders } = mount();
    const rendersBefore = renders();
    const framesBefore = frames();

    fake.lines([text(1), text(2)]);
    fake.lines([text(3)]);
    fake.lines([text(4), text(5)]);
    expect(renders()).toBe(rendersBefore);
    expect(result.current.ring.size).toBe(5);

    frame();
    expect(renders()).toBe(rendersBefore + 1);
    expect(result.current.version).toBe(result.current.ring.version);
    expect(frames()).toBe(framesBefore + 1);
  });

  it("schedules another frame for a batch after the frame", () => {
    const { result, renders } = mount();
    fake.lines([text(1)]);
    frame();
    const rendersBefore = renders();
    const versionBefore = result.current.version;

    fake.lines([text(2)]);
    frame();
    expect(renders()).toBe(rendersBefore + 1);
    expect(result.current.version).toBeGreaterThan(versionBefore);
    expect(result.current.ring.size).toBe(2);
  });

  it("holds a skipped line in the ring", () => {
    const { result } = mount();
    fake.lines([text(1), { seq: 2, skipped: 40 }, text(43)]);
    frame();
    expect(result.current.ring.size).toBe(3);
    expect(result.current.ring.at(0)).toEqual({
      seq: 1,
      spans: [{ text: "line 1", cls: "" }],
    });
    expect(result.current.ring.at(1)).toEqual({ seq: 2, skipped: 40 });
    expect(result.current.ring.at(2)).toEqual({
      seq: 43,
      spans: [{ text: "line 43", cls: "" }],
    });
  });

  it("parses an ANSI line to spans once, at ingest", () => {
    const { result } = mount();
    fake.lines([{ seq: 1, text: "\u001b[31mred\u001b[0m" }]);
    frame();
    const first = result.current.ring.at(0);
    expect(first).toEqual({
      seq: 1,
      spans: [{ text: "red", cls: "ansi-fg-red" }],
    });

    fake.lines([text(2)]);
    frame();
    const again = result.current.ring.at(0);
    if (!first || !again || !("spans" in first) || !("spans" in again)) {
      throw new Error("expected a text line at index 0");
    }
    expect(again.spans).toBe(first.spans);
  });

  it("unsubscribes the old branch and starts an empty ring on a branch change", () => {
    const { result, rerender } = mount("feat/a");
    fake.lines([text(1), text(2)]);
    frame();
    const oldRing = result.current.ring;

    rerender({ b: "feat/b" });
    frame();
    expect(fake.offs[0]).toHaveBeenCalledTimes(1);
    expect(fake.onLogLines).toHaveBeenLastCalledWith(
      REPO,
      "feat/b",
      expect.any(Function),
    );
    expect(result.current.ring).not.toBe(oldRing);
    expect(result.current.ring.size).toBe(0);
  });

  it("unsubscribes and cancels a pending frame on unmount", () => {
    const { unmount, renders } = mount();
    fake.lines([text(1)]);
    const rendersBefore = renders();
    const framesBefore = frames();

    unmount();
    expect(fake.offs[0]).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    frame();
    expect(renders()).toBe(rendersBefore);
    expect(frames()).toBe(framesBefore);
  });
});
