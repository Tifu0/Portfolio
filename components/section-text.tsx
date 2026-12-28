import type { ActionLink, Fact } from "@/content/types";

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

export function Links({ links }: { links: ActionLink[] }) {
  return (
    <p data-block="links" className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {links.map(({ label, href }, i) => (
        <a
          key={href}
          href={href}
          className={
            i === 0
              ? "button"
              : "inline-flex min-h-12 items-center font-semibold underline"
          }
        >
          {label}
        </a>
      ))}
    </p>
  );
}
