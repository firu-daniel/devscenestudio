// Records what a browser-mode page did that a spec must fail on (05 §7; 07 §4.1 steps 8–10): CSP
// and Trusted Types violations, uncaught errors, dialogs and requests leaving the preview origin.
// The CSP under test is the one `vite preview` serves, so this never bypasses CSP and never
// intercepts or alters a response. Install it before the first `page.goto`.
import type { Page } from "@playwright/test";

export const TRUSTED_TYPES_DIRECTIVES = [
  "require-trusted-types-for",
  "trusted-types",
];

export interface CspViolation {
  effectiveDirective: string;
  blockedURI: string;
  sample: string;
}

export interface PageGuardRecord {
  violations: CspViolation[];
  pageErrors: string[];
  dialogs: string[];
  offOriginRequests: string[];
}

export interface PageGuard {
  collect(): Promise<PageGuardRecord>;
}

const VIOLATIONS_KEY = "__pageGuardViolations";

type ViolationSink = Record<string, CspViolation[] | undefined>;

export async function installPageGuard(
  page: Page,
  baseURL: string,
): Promise<PageGuard> {
  const origin = new URL(baseURL).origin;
  const pageErrors: string[] = [];
  const dialogs: string[] = [];
  const offOriginRequests: string[] = [];

  // Touches no HTML sink, so the script itself cannot trip Trusted Types.
  await page.addInitScript((key: string) => {
    const violations: CspViolation[] = [];
    (window as unknown as ViolationSink)[key] = violations;
    document.addEventListener("securitypolicyviolation", (event) => {
      violations.push({
        effectiveDirective: event.effectiveDirective,
        blockedURI: event.blockedURI,
        sample: event.sample,
      });
    });
  }, VIOLATIONS_KEY);

  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });
  page.on("dialog", (dialog) => {
    dialogs.push(dialog.message());
    void dialog.dismiss();
  });
  page.on("request", (request) => {
    const url = request.url();
    if (url.startsWith("data:")) return;
    if (new URL(url).origin !== origin) offOriginRequests.push(url);
  });

  return {
    async collect() {
      const violations: CspViolation[] = await page.evaluate(
        (key: string) => (window as unknown as ViolationSink)[key] ?? [],
        VIOLATIONS_KEY,
      );
      return {
        violations,
        pageErrors: [...pageErrors],
        dialogs: [...dialogs],
        offOriginRequests: [...offOriginRequests],
      };
    },
  };
}
