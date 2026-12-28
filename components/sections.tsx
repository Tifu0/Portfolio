import almenara from "@/assets/almenara.jpg";
import { CV, EMAIL, LINKS } from "@/content/links";
import type { Content } from "@/content/types";
import { Drawing } from "./drawing";
import { Ecosystem } from "./ecosystem";
import { EmberImage } from "./ember-image";
import { ExternalLink } from "./external-link";
import { Flock } from "./flock";
import { Facts, Links } from "./section-text";

type Props<Name extends keyof Content> = { content: Content[Name]; newTab: string };

const section = "relative grid gap-x-[6vw] gap-y-8 px-page py-[12svh]";
const text = "grid justify-items-start gap-5.5";
const titled = `${section} items-start md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]`;
const statement = "text-[clamp(22px,2.3vw,34px)] leading-tight font-medium text-pretty";

export function AiFromScratch({ content, newTab }: Props<"aiFromScratch">) {
  return (
    <section
      id="work"
      className={`${section} min-h-svh items-center md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]`}
    >
      <div className={text}>
        <h2 data-block="heading">{content.title}</h2>
        <p data-block="summary" className="max-w-[50ch]">{content.summary}</p>
        <Facts facts={content.facts} />
        <Links links={content.links} newTab={newTab} />
      </div>
      <div data-block="picture" className="h-[44svh] overflow-hidden rounded-card bg-ink/10 md:h-[min(64svh,620px)]">
        <Drawing name="network" assembles className="size-full" />
      </div>
    </section>
  );
}

export function PortfolioMaster({ content, newTab }: Props<"portfolioMaster">) {
  return (
    <section
      id="portfoliomaster"
      className={`${section} min-h-svh items-center md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]`}
    >
      <div className={`${text} md:order-2`}>
        <h2 data-block="heading">{content.title}</h2>
        <p data-block="summary" className="max-w-[50ch]">{content.summary}</p>
        <Facts facts={content.facts} />
        <Links links={content.links} newTab={newTab} />
      </div>
      <Ecosystem label={content.partsLabel} parts={content.parts} />
    </section>
  );
}

export function Almenara({ content, newTab }: Props<"almenara">) {
  return (
    <section id="hackathon" className={section}>
      <div className="grid items-start gap-x-[6vw] gap-y-5.5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <h2 data-block="heading">{content.title}</h2>
        <div className={text}>
          <p data-block="summary" className="max-w-[50ch]">{content.summary}</p>
          <Facts facts={content.facts} />
          <Links links={content.links} newTab={newTab} />
        </div>
      </div>
      <div data-block="picture">
        <EmberImage src={almenara} alt={content.imageAlt} />
      </div>
    </section>
  );
}

export function HowIWork({ content, newTab }: Props<"howIWork">) {
  return (
    <section id="how-i-work" className={titled}>
      <div className="grid gap-y-8">
        <h2 data-block="heading">{content.title}</h2>
        <div data-block="picture" className="h-48 overflow-hidden rounded-card bg-ink/10 md:h-64">
          <Drawing name="branches" assembles className="size-full" />
        </div>
      </div>
      <div className={text}>
        <p data-block="summary" className={statement}>{content.summary}</p>
        <p data-block="summary" className="max-w-[50ch]">{content.proof}</p>
        <Links links={content.links} newTab={newTab} />
      </div>
    </section>
  );
}

export function About({ content }: Pick<Props<"about">, "content">) {
  return (
    <section id="about" className={titled}>
      <h2 data-block="heading">{content.title}</h2>
      <div className={text}>
        <p data-block="summary" className={statement}>{content.summary}</p>
        <p data-block="summary" className="max-w-[50ch]">{content.studies}</p>
        <Facts facts={content.facts} />
      </div>
    </section>
  );
}

export function Contact({ content, newTab, onIt }: Props<"contact"> & { onIt: string }) {
  const link = "inline-flex min-h-11 items-center underline";
  return (
    <footer id="contact" className="relative isolate px-page pt-[16svh] pb-[12svh]">
      <Flock onIt={onIt} />
      <h2 className="w-fit text-[clamp(44px,8.6vw,140px)]">{content.title}</h2>
      <p className="mt-8 max-w-[50ch]">{content.summary}</p>
      <p className="mt-5.5 flex flex-wrap gap-x-8 gap-y-1.5 text-xl font-semibold">
        <a className={link} href={`mailto:${EMAIL}`}>{EMAIL}</a>
        <ExternalLink className={link} href={LINKS.github} newTab={newTab}>GitHub</ExternalLink>
        <ExternalLink className={link} href={LINKS.linkedin} newTab={newTab}>LinkedIn</ExternalLink>
        <a className={link} href={CV} hrefLang="en" download>{content.cv}</a>
      </p>
    </footer>
  );
}
