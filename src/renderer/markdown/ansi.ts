// One raw log line to class-tagged text spans (05 §1 row 3; 07 §3.5 "ANSI parsed at ingest").
// The output carries no HTML type and is rendered as React text only. SGR maps onto the closed
// class set below, never an inline colour; the palette's CSS rules are in the renderer's root CSS
// file, imported by main.tsx. Every OSC (OSC 8 hyperlinks included), DCS / SOS / PM / APC string
// and non-SGR control sequence is dropped, so no URL from a log line reaches the DOM as a link.
import { AnsiColor } from "../../shared/domain/enums/ansi/ansi-colors";

export interface AnsiSpan {
  readonly text: string;
  readonly cls: string;
}

// SGR order: index n is SGR 30+n for n < 8, 90+(n-8) after.
const COLORS: readonly AnsiColor[] = Object.values(AnsiColor);

const CLASS_TOKENS: ReadonlySet<string> = new Set<string>([
  "ansi-bold",
  "ansi-dim",
  "ansi-italic",
  "ansi-underline",
  ...COLORS.map((c) => `ansi-fg-${c}`),
  ...COLORS.map((c) => `ansi-bg-${c}`),
]);

export function isAnsiClassToken(token: string): boolean {
  return CLASS_TOKENS.has(token);
}

interface SgrState {
  bold: boolean;
  dim: boolean;
  italic: boolean;
  underline: boolean;
  fg: AnsiColor | null;
  bg: AnsiColor | null;
}

function resetState(): SgrState {
  return {
    bold: false,
    dim: false,
    italic: false,
    underline: false,
    fg: null,
    bg: null,
  };
}

// Token order is fixed: attributes, then foreground, then background.
function classOf(s: SgrState): string {
  const tokens: string[] = [];
  if (s.bold) tokens.push("ansi-bold");
  if (s.dim) tokens.push("ansi-dim");
  if (s.italic) tokens.push("ansi-italic");
  if (s.underline) tokens.push("ansi-underline");
  if (s.fg !== null) tokens.push(`ansi-fg-${s.fg}`);
  if (s.bg !== null) tokens.push(`ansi-bg-${s.bg}`);
  return tokens.join(" ");
}

// The colour for `code` when it is in base..base+7 or bright..bright+7.
function colorAt(code: number, base: number, bright: number) {
  if (code >= base && code <= base + 7) {
    return COLORS[code - base];
  }
  if (code >= bright && code <= bright + 7) {
    return COLORS[8 + code - bright];
  }
  return undefined;
}

function toCode(param: string): number {
  return param === "" ? 0 : Number(param);
}

function applySgr(state: SgrState, params: string): void {
  const codes = params === "" ? [0] : params.split(";").map(toCode);
  for (let i = 0; i < codes.length; i++) {
    const code = codes[i] ?? 0;
    // 38 / 48 / 58 extended colours are consumed and ignored: the palette is closed.
    if (code === 38 || code === 48 || code === 58) {
      const mode = codes[i + 1];
      if (mode === 5) {
        i += 2;
      } else if (mode === 2) {
        i += 4;
      } else if (mode !== undefined) {
        i += 1;
      }
      continue;
    }
    switch (code) {
      case 0:
        Object.assign(state, resetState());
        continue;
      case 1:
        state.bold = true;
        continue;
      case 2:
        state.dim = true;
        continue;
      case 3:
        state.italic = true;
        continue;
      case 4:
        state.underline = true;
        continue;
      case 22:
        state.bold = false;
        state.dim = false;
        continue;
      case 23:
        state.italic = false;
        continue;
      case 24:
        state.underline = false;
        continue;
      case 39:
        state.fg = null;
        continue;
      case 49:
        state.bg = null;
        continue;
    }
    const fg = colorAt(code, 30, 90);
    if (fg !== undefined) {
      state.fg = fg;
      continue;
    }
    const bg = colorAt(code, 40, 100);
    if (bg !== undefined) {
      state.bg = bg;
    }
  }
}

const ESC = 0x1b;
const BEL = 0x07;
const TAB = 0x09;
const DEL = 0x7f;
const CSI = 0x9b;
const OSC = 0x9d;
const ST = 0x9c;
const SGR_FINAL = 0x6d;
// DCS, SOS, PM, APC: 8-bit introducers, then their ESC-pair second bytes.
const STRING_C1: ReadonlySet<number> = new Set([0x90, 0x98, 0x9e, 0x9f]);
const STRING_ESC: ReadonlySet<string> = new Set(["P", "X", "^", "_"]);

function inRange(line: string, at: number, lo: number, hi: number): boolean {
  const c = line.charCodeAt(at);
  return c >= lo && c <= hi;
}

// Index just past the ST (or BEL when `bel`) ending a string that starts at
// `from`; -1 when the string is unterminated.
function endOfString(line: string, from: number, bel: boolean): number {
  for (let j = from; j < line.length; j++) {
    const c = line.charCodeAt(j);
    if (c === ST || (bel && c === BEL)) return j + 1;
    if (c === ESC && line[j + 1] === "\\") return j + 2;
  }
  return -1;
}

function isDropped(c: number): boolean {
  return (c < 0x20 && c !== TAB) || (c >= DEL && c <= 0x9f);
}

export function parseAnsi(line: string): readonly AnsiSpan[] {
  const spans: AnsiSpan[] = [];
  const state = resetState();
  let cls = "";
  let text = "";

  const flush = (): void => {
    if (text === "") return;
    const last = spans[spans.length - 1];
    if (last !== undefined && last.cls === cls) {
      spans[spans.length - 1] = { text: last.text + text, cls };
    } else {
      spans.push({ text, cls });
    }
    text = "";
  };

  // The index to resume at, or -1 when the sequence is unterminated.
  const readCsi = (from: number): number => {
    let j = from;
    while (j < line.length && inRange(line, j, 0x30, 0x3f)) j++;
    const params = line.slice(from, j);
    const paramsEnd = j;
    while (j < line.length && inRange(line, j, 0x20, 0x2f)) j++;
    if (j >= line.length) return -1;
    // A byte outside the final range aborts the sequence; scanning resumes there.
    if (!inRange(line, j, 0x40, 0x7e)) return j;
    const sgr = line.charCodeAt(j) === SGR_FINAL && j === paramsEnd;
    if (sgr && /^[0-9;]*$/.test(params)) {
      flush();
      applySgr(state, params);
      cls = classOf(state);
    }
    return j + 1;
  };

  // The index to resume at after the escape starting at `i`, or -1.
  const skipEscape = (i: number): number => {
    const c = line.charCodeAt(i);
    if (c === CSI) return readCsi(i + 1);
    if (c === OSC) return endOfString(line, i + 1, true);
    if (STRING_C1.has(c)) return endOfString(line, i + 1, false);
    if (c !== ESC) return i + 1;
    const intro = line[i + 1];
    if (intro === undefined) return i + 1;
    if (intro === "[") return readCsi(i + 2);
    if (intro === "]") return endOfString(line, i + 2, true);
    if (STRING_ESC.has(intro)) return endOfString(line, i + 2, false);
    return i + 2;
  };

  let i = 0;
  while (i < line.length) {
    const c = line.charCodeAt(i);
    if (!isDropped(c)) {
      text += line[i];
      i++;
      continue;
    }
    const next = skipEscape(i);
    if (next === -1) break;
    i = next;
  }
  flush();
  return spans;
}
