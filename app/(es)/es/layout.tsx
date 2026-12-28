import type { ReactNode } from "react";
import "@/app/globals.css";
import { HtmlDocument } from "@/app/html-document";
import { es } from "@/content/es";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(es);

export default function Layout({ children }: { children: ReactNode }) {
  return <HtmlDocument locale="es">{children}</HtmlDocument>;
}
