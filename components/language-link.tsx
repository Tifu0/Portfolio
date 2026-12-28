"use client";

import Link from "next/link";
import type { Content } from "@/content/types";
import { skipNextBuild } from "@/lib/motion";

type Props = { language: Content["otherLanguage"]; className?: string };

export function LanguageLink({ language, className }: Props) {
  return (
    <Link
      className={className}
      href={language.href}
      hrefLang={language.locale}
      lang={language.locale}
      onClick={(event) => {
        // In another tab, this page stays open and must still build on its next reload.
        if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) skipNextBuild();
      }}
    >
      <span className="max-sm:hidden">{language.label}</span>
      <abbr className="no-underline sm:hidden" title={language.label}>
        {language.short}
      </abbr>
    </Link>
  );
}
