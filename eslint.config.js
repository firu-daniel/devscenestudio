// Lint config. Which process may import which is enforced by `tsc -b` (project references);
// these rules cover what lives inside a process and the security choke points.
// Sources: research/architecture-research/07-recommendation.md §3.2, 02 §5, 05 §1, 06 §7.
// Main's and the preload's blocks sit after the renderer's, before test placement.
//
// Note on flat config: when several blocks set the same rule for a file, the LAST one wins
// (options are replaced, not merged). So each renderer and main block below repeats the
// bans its files still need.
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import { defineConfig } from "eslint/config";
import tseslint from "typescript-eslint";

const NO_ELECTRON_OR_NODE = [
  {
    group: ["electron", "electron/*"],
    message: "Only main and the preload may import electron.",
  },
  { group: ["node:*"], message: "No Node built-ins outside main." },
];

const renderer = {
  fixtures: {
    group: ["**/studio/fixture*", "**/studio/fixtures/**"],
    message: "Only main.tsx loads fixtures.",
  },
  ipc: {
    group: ["**/studio/ipc", "**/studio/ipc.*"],
    message: "Reach StudioApi through getStudio(), never the IPC adapter.",
  },
  state: {
    group: ["**/state", "**/state/**"],
    message: "ui/ is presentational: it never imports state/.",
  },
};

const rendererImports = (...extra) => [
  "error",
  { patterns: [...NO_ELECTRON_OR_NODE, ...extra] },
];

const HTML_SINKS = [
  {
    property: "innerHTML",
    message: "Render text through React; HTML only through SafeMarkdown.",
  },
  {
    property: "outerHTML",
    message: "Render text through React; HTML only through SafeMarkdown.",
  },
  {
    property: "insertAdjacentHTML",
    message: "Render text through React; HTML only through SafeMarkdown.",
  },
  {
    object: "document",
    property: "write",
    message: "document.write is banned.",
  },
  {
    object: "document",
    property: "writeln",
    message: "document.writeln is banned.",
  },
];
const CREATE_POLICY = {
  property: "createPolicy",
  message:
    "Trusted Types policies are created only in src/renderer/markdown/policy.ts.",
};
// Only studio/ipc.ts reads the preload's object (07 §3.2; src/renderer/global.d.ts).
const STUDIO_GLOBAL_MESSAGE =
  "Reach StudioApi through getStudio(); only src/renderer/studio/ipc.ts reads window.studio.";
const STUDIO_GLOBAL = ["window", "self", "globalThis"].map((object) => ({
  object,
  property: "studio",
  message: STUDIO_GLOBAL_MESSAGE,
}));

// Main's import bans, for @typescript-eslint/no-restricted-imports: core
// no-restricted-imports cannot tell `import type` from a runtime import (07 §2 row 12).
const main = {
  electron: {
    paths: [
      {
        name: "electron",
        allowTypeImports: true,
        message:
          "Runtime electron only in src/main/main.ts and src/main/window/; use import type elsewhere.",
      },
    ],
  },
  childProcess: {
    paths: ["child_process", "node:child_process"].map((name) => ({
      name,
      message: "child_process only in src/main/adapters/transport/.",
    })),
  },
  fs: {
    patterns: [
      {
        group: ["fs", "fs/*", "node:fs", "node:fs/*"],
        message: "node:fs only in src/main/adapters/fs/, log/ and perf/.",
      },
    ],
  },
  window: {
    patterns: [
      {
        regex: "(^|/)window(/|$)(?!csp$)",
        message:
          "ipc/, app/ and adapters/ never import window/, except window/csp.",
      },
    ],
  },
};

const mainImports = (...bans) => [
  "error",
  {
    paths: bans.flatMap((ban) => ban.paths ?? []),
    patterns: bans.flatMap((ban) => ban.patterns ?? []),
  },
];

// Member and destructured forms too: an injected constructor (`new deps.BrowserWindow`), a
// namespace import (`electron.ipcMain`) or a destructured injection (`{ ipcMain }`) would
// otherwise bypass the ban.
const NEW_BROWSER_WINDOW = {
  selector:
    "NewExpression[callee.name='BrowserWindow'], NewExpression[callee.property.name='BrowserWindow']",
  message: "new BrowserWindow only in src/main/window/.",
};
const IPC_MAIN = {
  selector:
    "ImportSpecifier[imported.name='ipcMain'], MemberExpression[property.name='ipcMain'], ObjectPattern > Property[key.name='ipcMain']",
  message:
    "ipcMain only in src/main/ipc/register.ts, and in main.ts, which injects it.",
};

export default defineConfig([
  {
    ignores: [
      "dist/**",
      "release/**",
      "coverage/**",
      ".tsbuild/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },

  tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // Plain JS (this file, scripts/) is in no tsconfig: lint it without type information.
  {
    files: ["**/*.{js,mjs,cjs}"],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: { "@typescript-eslint/switch-exhaustiveness-check": "error" },
  },

  // --- shared: pure TypeScript -------------------------------------------------------
  {
    files: ["src/shared/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...NO_ELECTRON_OR_NODE,
            { group: ["react", "react-dom", "react/*", "react-dom/*"] },
          ],
        },
      ],
    },
  },
  {
    // domain imports nothing outside domain.
    files: ["src/shared/domain/**/*.ts"],
    ignores: ["**/__tests__/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(?!\\./)",
              message: "shared/domain imports nothing outside shared/domain.",
            },
          ],
        },
      ],
    },
  },
  {
    // contract imports only domain (and typebox, in schemas.ts alone).
    files: ["src/shared/contract/**/*.ts"],
    ignores: ["**/__tests__/**", "src/shared/contract/schemas.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(?!\\./|\\.\\./domain/)",
              message: "shared/contract imports only shared/domain.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/shared/contract/schemas.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^(?!\\./|\\.\\./domain/|typebox$)",
              message: "schemas.ts imports only shared/domain and typebox.",
            },
          ],
        },
      ],
    },
  },

  // --- renderer ----------------------------------------------------------------------
  {
    files: ["src/renderer/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    rules: {
      "no-restricted-imports": rendererImports(renderer.fixtures),
      "no-restricted-properties": [
        "error",
        ...HTML_SINKS,
        CREATE_POLICY,
        ...STUDIO_GLOBAL,
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message:
            "dangerouslySetInnerHTML is allowed only in src/renderer/markdown/SafeMarkdown.tsx.",
        },
      ],
    },
  },
  // The composition root and the studio/ adapters may load fixtures.
  {
    files: ["src/renderer/main.tsx", "src/renderer/studio/**"],
    rules: { "no-restricted-imports": rendererImports() },
  },
  {
    files: ["src/renderer/features/**", "src/renderer/state/**"],
    rules: {
      "no-restricted-imports": rendererImports(renderer.fixtures, renderer.ipc),
    },
  },
  {
    files: ["src/renderer/ui/**"],
    rules: {
      "no-restricted-imports": rendererImports(
        renderer.fixtures,
        renderer.ipc,
        renderer.state,
      ),
    },
  },
  // The two security choke points.
  {
    files: ["src/renderer/markdown/SafeMarkdown.tsx"],
    rules: { "no-restricted-syntax": "off" },
  },
  {
    files: ["src/renderer/markdown/policy.ts"],
    rules: {
      "no-restricted-properties": ["error", ...HTML_SINKS, ...STUDIO_GLOBAL],
    },
  },
  // The one window.studio reader.
  {
    files: ["src/renderer/studio/ipc.ts"],
    rules: {
      "no-restricted-properties": ["error", ...HTML_SINKS, CREATE_POLICY],
    },
  },
  // Tests render components and export nothing: Fast Refresh rules don't apply.
  {
    files: ["src/renderer/**/__tests__/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },

  // --- main --------------------------------------------------------------------------
  // 07 §3.2 rows "Runtime electron only in…", "child_process only in…", "new BrowserWindow
  // only in…", "node:fs only in…": the bans every main file starts from.
  {
    files: ["src/main/**/*.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": mainImports(
        main.electron,
        main.childProcess,
        main.fs,
      ),
      "no-restricted-syntax": ["error", NEW_BROWSER_WINDOW, IPC_MAIN],
      "no-restricted-properties": [
        "error",
        {
          property: "setAsDefaultProtocolClient",
          message: "No URL scheme registration (05 §1 item 9).",
        },
        {
          object: "process",
          property: "getBuiltinModule",
          message:
            "No process.getBuiltinModule: lint cannot see a built-in fetched that way (05 §1 Limit).",
        },
      ],
    },
  },
  // 07 §3.2 row "Runtime electron only in main.ts, window/**…".
  {
    files: ["src/main/main.ts", "src/main/window/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": mainImports(
        main.childProcess,
        main.fs,
      ),
    },
  },
  // 07 §3.2 row "…ipc/, app/ and adapters/ never import window/ except csp.ts".
  {
    files: ["src/main/{ipc,app,adapters}/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": mainImports(
        main.electron,
        main.childProcess,
        main.fs,
        main.window,
      ),
    },
  },
  // 07 §3.2 row "child_process only in adapters/transport/…".
  {
    files: ["src/main/adapters/transport/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": mainImports(
        main.electron,
        main.fs,
        main.window,
      ),
    },
  },
  // 07 §3.2 row "node:fs only in adapters/fs/, log/ and perf/".
  {
    files: ["src/main/adapters/fs/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": mainImports(
        main.electron,
        main.childProcess,
        main.window,
      ),
    },
  },
  // 07 §3.2 row "node:fs only in adapters/fs/, log/ and perf/".
  {
    files: ["src/main/log/**", "src/main/perf/**"],
    rules: {
      "@typescript-eslint/no-restricted-imports": mainImports(
        main.electron,
        main.childProcess,
      ),
    },
  },
  // 07 §3.2 row "new BrowserWindow only in window/…".
  {
    files: ["src/main/window/**"],
    rules: { "no-restricted-syntax": ["error", IPC_MAIN] },
  },
  // 07 §3.2 row "…ipcMain only reaches ipc/register.ts…".
  {
    files: ["src/main/ipc/register.ts"],
    rules: { "no-restricted-syntax": ["error", NEW_BROWSER_WINDOW] },
  },
  // main.ts injects ipcMain (07 §3.2 row "…ipcMain only reaches ipc/register.ts…").
  {
    files: ["src/main/main.ts"],
    rules: { "no-restricted-syntax": ["error", NEW_BROWSER_WINDOW] },
  },

  // --- preload -----------------------------------------------------------------------
  // 07 §3.2 row "Runtime electron only in…preload.ts": guards the api.ts the IPC branch adds.
  {
    files: ["src/preload/**/*.ts"],
    ignores: ["src/preload/preload.ts"],
    rules: {
      "@typescript-eslint/no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "electron",
              allowTypeImports: true,
              message:
                "Runtime electron only in src/preload/preload.ts; use import type elsewhere.",
            },
          ],
        },
      ],
    },
  },

  // --- test placement (owner decision 2026-11-26) ------------------------------------
  // Unit and component tests live in a `__tests__/` folder beside the code they test,
  // inside the same layer. The root `tests/` folder is the cross-layer `tests` layer.
  // Kept last: it replaces any earlier no-restricted-syntax for a misplaced file.
  {
    files: ["src/**/*.{test,spec}.{ts,tsx}"],
    ignores: ["src/**/__tests__/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "Program",
          message:
            "Test files go in a __tests__/ folder beside the code they test.",
        },
      ],
    },
  },
]);
