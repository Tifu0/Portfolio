import type { Metadata } from "next";
import type { Content } from "@/content/types";

export function pageMetadata({ meta, locale }: Content): Metadata {
  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: locale === "en" ? "/" : "/es",
      languages: { en: "/", es: "/es", "x-default": "/" },
    },
  };
}
