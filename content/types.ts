export type Locale = "en" | "es";

export type Fact = { label: string; text: string };

export type ActionLink = { label: string; href: string };

export type EcosystemPart = { name: string; description: string };

type Section = {
  title: string;
  summary: string;
  facts: Fact[];
  links: ActionLink[];
};

export type Content = {
  locale: Locale;
  meta: { title: string; description: string };
  /** Points at the other version of the page. */
  otherLanguage: { locale: Locale; href: string; label: string; short: string };
  nav: {
    label: string;
    projects: string;
    hackathon: string;
    about: string;
    contact: string;
  };
  hero: { lead: string; subtitle: string; cta: string };
  styles: { label: string; light: string; dusk: string };
  aiFromScratch: Section;
  portfolioMaster: Section & {
    partsLabel: string;
    parts: readonly EcosystemPart[];
  };
  almenara: Section & { imageAlt: string };
  about: { title: string; summary: string; facts: Fact[] };
  contact: { title: string };
};
