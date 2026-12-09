// Origin as `<scheme>//<host>`. Never compare `URL.origin` instead: WHATWG `URL.origin` is
// "null" for non-special schemes such as `app:`, so every `app:` URL would share one origin.
// Node also keeps a non-special host's case, while Chromium lowercases the host of a standard
// scheme, so the host is lowercased here. A URL that does not parse yields "", which matches no origin.
export function originOf(url: string): string {
  try {
    const u = new URL(url);
    return `${u.protocol}//${u.host.toLowerCase()}`;
  } catch {
    return "";
  }
}
