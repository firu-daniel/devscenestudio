// SGR order: index n of `Object.values(AnsiColor)` is SGR 30+n for n < 8, 90+(n-8) after.
export const AnsiColor = {
  Black: "black",
  Red: "red",
  Green: "green",
  Yellow: "yellow",
  Blue: "blue",
  Magenta: "magenta",
  Cyan: "cyan",
  White: "white",
  BrightBlack: "bright-black",
  BrightRed: "bright-red",
  BrightGreen: "bright-green",
  BrightYellow: "bright-yellow",
  BrightBlue: "bright-blue",
  BrightMagenta: "bright-magenta",
  BrightCyan: "bright-cyan",
  BrightWhite: "bright-white",
} as const;
export type AnsiColor = (typeof AnsiColor)[keyof typeof AnsiColor];
