import type { ActionLink, Fact } from "@/content/types";
import { ExternalLink } from "./external-link";

export function Facts({ facts }: { facts: Fact[] }) {
  if (facts.length === 0) return null;
  return (
    <ul data-block="facts" className="grid gap-2">
      {facts.map(({ label, text }) => (
        <li key={label}>
          <b className="mr-1.5">{label}</b> {text}
        </li>
      ))}
    </ul>
  );
}

export function Links({ links, newTab }: { links: ActionLink[]; newTab: string }) {
  return (
    <p data-block="links" className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {links.map(({ label, href }, i) => (
        <ExternalLink
          key={href}
          href={href}
          newTab={newTab}
          className={
            i === 0
              ? "button"
              : "inline-flex min-h-12 items-center font-semibold underline"
          }
        >
          {label}
        </ExternalLink>
      ))}
    </p>
  );
}
