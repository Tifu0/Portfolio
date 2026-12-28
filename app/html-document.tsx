import type { ReactNode } from "react";
import { fontVariables } from "./fonts";
import type { Locale } from "@/content/types";
import { buildScript } from "@/lib/motion";
import { DEFAULT_THEME, themeScript } from "@/lib/theme";

type Props = {
  locale: Locale;
  /** Whether the page has a cover for the agents to build. */
  building?: boolean;
  children: ReactNode;
};

/** Each language has its own root layout, so that <html lang> is right in the static HTML. */
export function HtmlDocument({ locale, building = true, children }: Props) {
  const scripts = building ? `${themeScript};${buildScript}` : themeScript;
  return (
    <html
      lang={locale}
      data-theme={DEFAULT_THEME}
      className={fontVariables}
      // These scripts may change data-theme and data-build before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: scripts }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
