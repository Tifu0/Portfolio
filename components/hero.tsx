import { CV, LINKS } from "@/content/links";
import type { Content } from "@/content/types";
import { Drawing } from "./drawing";
import { ExternalLink } from "./external-link";
import { LanguageLink } from "./language-link";
import { SwarmStage } from "./swarm-stage";

export function Hero({ content }: { content: Content }) {
  const { nav, hero, otherLanguage } = content;
  const tiles = [
    { href: "#work", drawing: "network", title: content.aiFromScratch.title },
    { href: "#portfoliomaster", drawing: "ecosystem", title: content.portfolioMaster.title },
    { href: "#hackathon", drawing: "fires", title: "ALMENARA" },
  ] as const;
  const navLink = "inline-flex min-h-11 items-center";

  return (
    <header className="relative flex h-svh min-h-150 flex-col overflow-hidden px-page pt-5 pb-24 md:pb-26">
      <nav
        data-piece="nav"
        aria-label={nav.label}
        className="flex justify-end gap-x-3.5 text-[15px] font-semibold sm:gap-x-7 sm:text-lg"
      >
        <a className={navLink} href="#work">{nav.projects}</a>
        <a className={`${navLink} max-sm:hidden`} href="#hackathon">{nav.hackathon}</a>
        <a className={navLink} href="#about">{nav.about}</a>
        <a className={navLink} href="#contact">{nav.contact}</a>
        <LanguageLink className={navLink} language={otherLanguage} />
      </nav>

      <div className="@container my-auto">
        <h1 data-piece="title" className="hero-title">
          <span>German</span> <span>Arrebola</span>
        </h1>
      </div>

      <div className="grid grid-cols-3 items-end gap-tiles md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
        <div className="max-md:col-span-3 max-md:pb-2 md:pr-[2vw]">
          <p data-piece="lead" className="text-[clamp(28px,2.9vw,44px)] leading-[1.05] font-medium tracking-[-.02em] text-pretty">
            {hero.lead}
          </p>
          <p data-piece="subtitle" className="mt-3 mb-4.5">{hero.subtitle}</p>
          <div data-piece="cta" className="flex w-fit flex-wrap items-center gap-x-5 gap-y-1">
            <ExternalLink className="button" href={LINKS.github} newTab={content.newTab}>{hero.cta}</ExternalLink>
            <a className="inline-flex min-h-12 items-center font-semibold underline" href={CV} hrefLang="en" download>
              {hero.cv}
            </a>
          </div>
        </div>
        {tiles.map(({ href, drawing, title }, i) => (
          <a
            key={href}
            href={href}
            data-piece={`tile-${i}`}
            className="grid h-[17svh] grid-rows-[minmax(0,1fr)_auto] overflow-hidden rounded-card bg-ground/78 md:h-[min(32svh,300px)]"
          >
            <Drawing name={drawing} className="size-full" />
            <b className="px-1.75 pt-1.5 pb-1.75 text-xs tracking-[-.03em] md:px-3.5 md:pt-2.5 md:pb-3 md:text-lg md:tracking-normal">
              {title}
            </b>
          </a>
        ))}
      </div>

      <SwarmStage content={content} />
    </header>
  );
}
