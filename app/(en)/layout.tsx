import type { ReactNode } from "react";
import "@/app/globals.css";
import { HtmlDocument } from "@/app/html-document";
import { en } from "@/content/en";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(en);

export default function Layout({ children }: { children: ReactNode }) {
  return <HtmlDocument locale="en">{children}</HtmlDocument>;
}
