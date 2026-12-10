// The codebase's only dangerouslySetInnerHTML (eslint.config.js override); its HTML comes from
// renderMarkdown alone. React 19 assigns `__html` straight to innerHTML, so TrustedHTML passes through.
import { useMemo } from "react";
import type { MouseEvent } from "react";
import { renderMarkdown } from "./policy";

// Links navigate nowhere, in browser mode and in Electron, as ExternalLink: Day 2 opens external
// links through main (07 §3.1 `adapters/electron/externalLinks.ts`).
function blockLinks(event: MouseEvent<HTMLDivElement>): void {
  if (event.target instanceof Element && event.target.closest("a")) {
    event.preventDefault();
  }
}

export function SafeMarkdown({ markdown }: { markdown: string }) {
  const html = useMemo(() => renderMarkdown(markdown), [markdown]);
  return (
    <div
      data-testid="safe-markdown"
      className="safe-markdown"
      onClick={blockLinks}
      onAuxClick={blockLinks}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
