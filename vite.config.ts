import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, type Plugin } from "vite";
import { CSP } from "./src/main/window/csp.ts";

// Adds the CSP <meta> to built HTML only, until Day 2 serves CSP from app:// and drops the meta.
// The dev server gets the relaxed policy from studio-csp-dev instead.
function cspMeta(): Plugin {
  return {
    name: "studio-csp-meta",
    apply: "build",
    transformIndexHtml: () => [
      {
        tag: "meta",
        attrs: { "http-equiv": "Content-Security-Policy", content: CSP },
        injectTo: "head-prepend",
      },
    ],
  };
}

// Derived from CSP directive by directive so it cannot drift from the constant:
// - script-src 'unsafe-inline': the React Refresh inline preamble;
// - style-src 'unsafe-inline': the <style> tags CSS HMR injects;
// - connect-src ws: the HMR websocket;
// - require-trusted-types-for dropped: the Vite client's error overlay assigns innerHTML;
// - trusted-types 'allow-duplicates': an HMR re-evaluation of markdown/policy.ts creates its
//   policies again.
function devCsp(csp: string): string {
  return csp
    .split("; ")
    .flatMap((directive) => {
      const name = directive.split(" ", 1)[0] ?? "";
      switch (name) {
        case "script-src":
        case "style-src":
          return [`${name} 'self' 'unsafe-inline'`];
        case "connect-src":
          return ["connect-src 'self' ws://127.0.0.1:* ws://localhost:*"];
        case "require-trusted-types-for":
          return [];
        case "trusted-types":
          return [`${directive} 'allow-duplicates'`];
        default:
          return [directive];
      }
    })
    .join("; ");
}

// `vite preview` never calls configureServer, so it keeps the strict header set in `preview`.
function cspDevHeader(): Plugin {
  const policy = devCsp(CSP);
  return {
    name: "studio-csp-dev",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use((_req, res, next) => {
        res.setHeader("Content-Security-Policy", policy);
        next();
      });
    },
  };
}

// Renderer build; also the base of vitest.config.ts. `--mode browser` is browser mode
// (fixture-backed, for Playwright and the harness QA agent), built into its own folder.
// strictPort stays unset here: the harness passes `--port … --strictPort` itself.
export default defineConfig(({ mode }) => ({
  root: "src/renderer",
  base: "./", // loaded from file:// (and app:// from Day 2) in Electron
  plugins: [react(), tailwindcss(), cspMeta(), cspDevHeader()],
  // vite preview and app:// serve the unmodified CSP, and every security gate runs on
  // vite preview (05 §5, 07 §2 row 9). Set explicitly: preview.headers defaults to
  // server.headers, so the dev CSP must never go through server.headers.
  preview: { headers: { "Content-Security-Policy": CSP } },
  build: {
    outDir: mode === "browser" ? "../../dist/browser" : "../../dist/renderer",
    emptyOutDir: true,
    target: "chrome156", // Electron 45
  },
}));
