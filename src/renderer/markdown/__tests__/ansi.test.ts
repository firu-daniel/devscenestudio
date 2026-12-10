import { describe, expect, it } from "vitest";
import { AnsiColor } from "../../../shared/domain/enums/ansi/ansi-colors";
import { isAnsiClassToken, parseAnsi } from "../ansi";
import type { AnsiSpan } from "../ansi";

const E = "\u001b";
const ALL = "ansi-bold ansi-dim ansi-italic ansi-underline";

const span = (text: string, cls = ""): AnsiSpan => ({ text, cls });

// Every output is also held to the closed palette and to non-empty spans.
const parse = (line: string): readonly AnsiSpan[] => {
  const spans = parseAnsi(line);
  for (const s of spans) {
    expect(s.text).not.toBe("");
    for (const token of s.cls.split(" ").filter((t) => t !== "")) {
      expect(isAnsiClassToken(token)).toBe(true);
    }
  }
  return spans;
};

describe("parseAnsi", () => {
  it("gives no spans for an empty line, one for plain text", () => {
    expect(parse("")).toEqual([]);
    expect(parse("hello\tworld")).toEqual([span("hello\tworld")]);
  });

  it("maps SGR 31 and resets on 0", () => {
    const spans = parse(`${E}[31mred${E}[0m plain`);
    expect(spans).toEqual([span("red", "ansi-fg-red"), span(" plain")]);
  });

  it("orders tokens attributes, foreground, background", () => {
    const cls = "ansi-bold ansi-fg-bright-green ansi-bg-blue";
    expect(parse(`${E}[1;92;44mx`)).toEqual([span("x", cls)]);
    const all = `${ALL} ansi-fg-black ansi-bg-blue`;
    expect(parse(`${E}[44;4;3;2;1;30mx`)).toEqual([span("x", all)]);
  });

  it("treats an empty parameter list as reset", () => {
    const spans = parse(`${E}[31ma${E}[mb`);
    expect(spans).toEqual([span("a", "ansi-fg-red"), span("b")]);
  });

  it("clears each part with 22, 23, 24, 39 and 49", () => {
    const set = (code: string) => parse(`${E}[1;2;3;4;31;41m${E}[${code}mx`);
    const colors = "ansi-fg-red ansi-bg-red";
    expect(set("22")).toEqual([
      span("x", `ansi-italic ansi-underline ${colors}`),
    ]);
    expect(set("23")).toEqual([
      span("x", `ansi-bold ansi-dim ansi-underline ${colors}`),
    ]);
    expect(set("24")).toEqual([
      span("x", `ansi-bold ansi-dim ansi-italic ${colors}`),
    ]);
    expect(set("39")).toEqual([span("x", `${ALL} ansi-bg-red`)]);
    expect(set("49")).toEqual([span("x", `${ALL} ansi-fg-red`)]);
  });

  it("maps every colour code onto its AnsiColor in SGR order", () => {
    Object.values(AnsiColor).forEach((color, n) => {
      const fg = n < 8 ? 30 + n : 90 + n - 8;
      const bg = fg + 10;
      expect(parse(`${E}[${fg}mx`)).toEqual([span("x", `ansi-fg-${color}`)]);
      expect(parse(`${E}[${bg}mx`)).toEqual([span("x", `ansi-bg-${color}`)]);
    });
  });

  it("ignores extended colours and consumes their arguments", () => {
    expect(parse(`${E}[38;2;255;0;0mx`)).toEqual([span("x")]);
    expect(parse(`${E}[38;5;196mx`)).toEqual([span("x")]);
    expect(parse(`${E}[48;5;31;1mx`)).toEqual([span("x", "ansi-bold")]);
    expect(parse(`${E}[48;2;1;31;4;3mx`)).toEqual([span("x", "ansi-italic")]);
  });

  it("ignores unknown codes", () => {
    expect(parse(`${E}[5;7;8;53mx`)).toEqual([span("x")]);
  });

  it("keeps OSC 8 link text and drops the link, BEL or ST terminated", () => {
    const url = "javascript:alert(1)";
    const bel = `${E}]8;;${url}\u0007click${E}]8;;\u0007`;
    const st = `${E}]8;;${url}${E}\\click${E}]8;;${E}\\`;
    const c1 = `\u009d8;;${url}\u009cclick\u009d8;;\u009c`;
    expect(parse(bel)).toEqual([span("click")]);
    expect(parse(st)).toEqual([span("click")]);
    expect(parse(c1)).toEqual([span("click")]);
  });

  it("leaves no text for OSC 0 and OSC 52", () => {
    expect(parse(`${E}]0;window title\u0007`)).toEqual([]);
    expect(parse(`${E}]52;c;aGVsbG8=${E}\\`)).toEqual([]);
  });

  it("drops DCS, SOS, PM and APC strings with their payload", () => {
    expect(parse(`${E}Pq#0;2;0;0;0${E}\\`)).toEqual([]);
    const esc = `a${E}Xsos${E}\\b${E}^pm${E}\\c${E}_apc${E}\\d`;
    expect(parse(esc)).toEqual([span("abcd")]);
    const c1 = "a\u0090dcs\u009cb\u0098x\u009cc\u009ey\u009cd\u009fz\u009ce";
    expect(parse(c1)).toEqual([span("abcde")]);
  });

  it("drops the rest of the line after an unterminated sequence", () => {
    expect(parse(`a${E}]8;;https://x.test/ rest`)).toEqual([span("a")]);
    expect(parse(`a${E}Pq rest`)).toEqual([span("a")]);
    expect(parse(`a${E}[31`)).toEqual([span("a")]);
  });

  it("treats 8-bit 0x9B as CSI", () => {
    expect(parse("\u009b31mred")).toEqual([span("red", "ansi-fg-red")]);
  });

  it("drops non-SGR CSI, other ESC pairs and control bytes", () => {
    expect(parse(`a${E}[2Jb${E}[10;5Hc${E}[?25ld`)).toEqual([span("abcd")]);
    expect(parse(`a${E}7b${E}c`)).toEqual([span("ab")]);
    const controls = "a\u0000b\rc\u007fd\u0085e\tf";
    expect(parse(controls)).toEqual([span("abcde\tf")]);
  });

  it("merges adjacent spans with equal classes", () => {
    const spans = parse(`${E}[31ma${E}[31mb${E}[0m${E}[mc`);
    expect(spans).toEqual([span("ab", "ansi-fg-red"), span("c")]);
  });

  it("keeps markup as literal span text", () => {
    const markup = "<img src=x onerror=alert(1)>";
    const spans = parse(`${E}[31m${markup}`);
    expect(spans).toEqual([span(markup, "ansi-fg-red")]);
  });
});

describe("isAnsiClassToken", () => {
  it("accepts exactly the closed set", () => {
    const colors = Object.values(AnsiColor);
    const closed = [
      ...ALL.split(" "),
      ...colors.map((c) => `ansi-fg-${c}`),
      ...colors.map((c) => `ansi-bg-${c}`),
    ];
    expect(closed).toHaveLength(36);
    for (const token of closed) expect(isAnsiClassToken(token)).toBe(true);
    const outside = ["", "ansi-fg-", "ansi-fg-orange", "ansi-blink", "bold"];
    for (const token of outside) expect(isAnsiClassToken(token)).toBe(false);
  });
});
