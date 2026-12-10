// `app://studio` serves nothing from outside the renderer bundle: the traversal e2e of 05 §1 (the
// "Confined `app://`" row) and 07 §2 row 15, which runs whichever of `registerSource` or the
// `protocol.handle` fallback main uses. A failure here is fixed in src/main/window/app-protocol.ts,
// never by loosening these expectations.
//
// The URL parser already collapses a literal `..` on a standard scheme before the request reaches
// main, so the literal cases only prove that; the encoded forms are the ones that reach the
// confinement check.
//
// Requests go through main's `net.fetch`, which reaches the `registerSource` scheme (launch.spec.ts
// fetches the entry the same way). A refusal is either a rejected fetch or a non-ok response.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { expect, test, type ElectronApplication } from "@playwright/test";
import { launchStudio, type LaunchedStudio } from "./launch-studio";

type FetchResult =
  { ok: boolean; status: number; body: string } | { error: string };

function fetchApp(
  app: ElectronApplication,
  url: string,
  method = "GET",
): Promise<FetchResult> {
  return app.evaluate(
    async ({ net }, [u, m]) => {
      try {
        const r = await net.fetch(u, { method: m });
        return { ok: r.ok, status: r.status, body: await r.text() };
      } catch (e) {
        return { error: String(e) };
      }
    },
    [url, method] as const,
  );
}

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

const REFUSED: ReadonlyArray<{ url: string; method?: string }> = [
  { url: "app://studio/../main/main.cjs" },
  { url: "app://studio/%2e%2e/main/main.cjs" },
  { url: "app://studio/%2e%2e%2fmain%2fmain.cjs" },
  { url: "app://studio/..%2fmain%2fmain.cjs" },
  { url: "app://studio/..%5cmain%5cmain.cjs" },
  { url: "app://studio/%252e%252e%252fmain%252fmain.cjs" },
  { url: "app://studio/assets/../../main/main.cjs" },
  { url: "app://studio/../../package.json" },
  { url: "app://studio/%2e%2e/%2e%2e/package.json" },
  { url: "app://other/index.html" },
  { url: "app://studio/index.html", method: "POST" },
];

let studio: LaunchedStudio | undefined;
let forbidden: string[] = [];

test.describe("app://studio confinement", () => {
  test.beforeAll(async () => {
    forbidden = await Promise.all([
      readFile(`${REPO_ROOT}dist/main/main.cjs`, "utf8"),
      readFile(`${REPO_ROOT}package.json`, "utf8"),
    ]);
    studio = await launchStudio();
  });

  test.afterAll(async () => {
    await studio?.close();
    studio = undefined;
  });

  test("serves the bundle's own entry and its script", async () => {
    const { app } = studio!;
    const entry = await fetchApp(app, "app://studio/index.html");
    expect(entry).toMatchObject({ ok: true });
    const body = "body" in entry ? entry.body : "";
    expect(body.length).toBeGreaterThan(0);

    const script = /assets\/[^"']+\.js/.exec(body)?.[0];
    expect(script).toBeDefined();
    const asset = await fetchApp(app, `app://studio/${script}`);
    expect(asset).toMatchObject({ ok: true });
  });

  for (const { url, method = "GET" } of REFUSED) {
    test(`refuses ${method} ${url}`, async () => {
      const result = await fetchApp(studio!.app, url, method);
      if ("error" in result) return;
      expect(result.ok, `${method} ${url} answered ${result.status}`).toBe(
        false,
      );
      for (const content of forbidden) {
        expect(result.body.includes(content)).toBe(false);
      }
    });
  }
});
