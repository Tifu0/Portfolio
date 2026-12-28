import type { ReactNode } from "react";

type Props = { href: string; newTab: string; className?: string; children: ReactNode };

/** Opens in another tab, so the visitor does not leave the portfolio. */
export function ExternalLink({ href, newTab, className, children }: Props) {
  return (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {children}
      <span className="sr-only"> {newTab}</span>
    </a>
  );
}
