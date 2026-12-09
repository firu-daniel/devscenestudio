// The renderer's `app://studio` origin, served by one `protocol.registerSource` route with the CSP
// as a response header. Electron arrives only as types and an injected `protocol`, so this module
// unit-tests without Electron. Never add `bypassCSP`, `allowServiceWorkers`, `corsEnabled` or
// `stream` to the privileges.
//
// Fallback, if `registerSource` misbehaves (removed or renamed in an Electron minor, the board does
// not load, or the header is missing): switch this file alone to `protocol.handle(APP_SCHEME,
// handler)`, decoding before confining (01 §6):
//   1. Reject a host other than APP_HOST, and any method other than GET/HEAD.
//   2. `decodeURIComponent(pathname)`; a decode error is a refusal.
//   3. `p = path.resolve(rendererRoot, "." + decoded)`.
//   4. Reject unless `path.relative(rendererRoot, p)` is non-empty, does not start with `..` and
//      is not absolute.
//   5. Return `net.fetch(pathToFileURL(p))`, re-wrapped with `Content-Security-Policy: CSP`.
// Never register both on one scheme: "A scheme has either a handler or a source".
import path from "node:path";
import type { CustomScheme, Protocol } from "electron";
import { CSP } from "./csp";

const APP_SCHEME = "app";
const APP_HOST = "studio";
export const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
export const APP_ENTRY_URL = `${APP_ORIGIN}/index.html`;

export const APP_SCHEME_PRIVILEGES: CustomScheme = {
  scheme: APP_SCHEME,
  privileges: { standard: true, secure: true, supportFetchAPI: true },
};

export function registerAppProtocol(
  protocol: Pick<Protocol, "registerSource">,
  rendererRoot: string,
): void {
  if (!path.isAbsolute(rendererRoot)) {
    throw new Error(`renderer root must be absolute: ${rendererRoot}`);
  }
  protocol.registerSource(APP_SCHEME, {
    routes: [
      {
        match: { host: APP_HOST },
        source: {
          type: "directory",
          root: rendererRoot,
          index: "index.html",
          headers: { "Content-Security-Policy": CSP },
        },
      },
    ],
  });
}
