import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { HtmlDocument } from "./html-document";

export const metadata: Metadata = { title: "404, page not found" };

/** An unknown address has no language, so this page speaks both. */
export default function GlobalNotFound() {
  return (
    <HtmlDocument locale="en" building={false}>
      <div className="backdrop" aria-hidden="true" />
      <main className="grid min-h-svh content-center justify-items-start gap-6 px-page">
        <h1 className="font-(family-name:--font-funnel-display) text-[clamp(44px,8.6vw,140px)] leading-[.96] font-bold tracking-[-.035em]">
          Nobody has built this page yet.
        </h1>
        <Link className="button" href="/">Go to the portfolio</Link>
        <p lang="es">
          Nadie ha construido esta página todavía.{" "}
          <Link className="inline-flex min-h-11 items-center underline" href="/es">Ir al portfolio en español</Link>
        </p>
      </main>
    </HtmlDocument>
  );
}
