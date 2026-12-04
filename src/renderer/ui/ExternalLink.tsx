import type { ReactNode } from "react";

// Navigates nowhere, in browser mode and in Electron: Day 2 opens external links through main
// (07 §3.1 `adapters/electron/externalLinks.ts`).
export function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className="underline"
      onClick={(event) => {
        event.preventDefault();
      }}
    >
      {children}
    </a>
  );
}
