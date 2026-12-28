import type { ReactNode } from "react";
import { fontVariables } from "./fonts";
import type { Locale } from "@/content/types";
import { buildScript } from "@/lib/motion";
import { DEFAULT_THEME, themeScript } from "@/lib/theme";

/** Each language has its own root layout, so that <html lang> is right in the static HTML. */
export function HtmlDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    <html
      lang={locale}
      data-theme={DEFAULT_THEME}
      className={fontVariables}
      // These scripts may change data-theme and data-build before React hydrates.
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: `${themeScript};${buildScript}` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
