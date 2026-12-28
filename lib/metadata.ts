import type { Metadata } from "next";
import type { Content } from "@/content/types";
import { SITE_URL } from "./site";

const PATHS = { en: "/", es: "/es" };
const OPEN_GRAPH_LOCALES = { en: "en_GB", es: "es_ES" };

/** The image for sharing comes from the opengraph-image.jpg next to each page. */
export function pageMetadata({ meta, locale, otherLanguage }: Content): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: PATHS[locale],
      languages: { ...PATHS, "x-default": PATHS.en },
    },
    openGraph: {
      type: "profile",
      firstName: "German",
      lastName: "Arrebola",
      siteName: "German Arrebola",
      title: meta.title,
      description: meta.description,
      url: PATHS[locale],
      locale: OPEN_GRAPH_LOCALES[locale],
      alternateLocale: OPEN_GRAPH_LOCALES[otherLanguage.locale],
    },
    twitter: { card: "summary_large_image" },
  };
}
