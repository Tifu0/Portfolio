export type Locale = "en" | "es";

export type Fact = { label: string; text: string };

export type ActionLink = { label: string; href: string };

export type EcosystemPart = { name: string; description: string };

/** Everything the cursors say and write while they build the cover. */
export type SwarmTexts = {
  prompt: string;
  send: string;
  working: string;
  skip: string;
  finished: string;
  approve: string;
  again: string;
  watch: string;
  crooked: string;
  fixed: string;
  says: {
    readPage: string;
    pickColours: string;
    openRepos: string;
    rewriteIntro: string;
    waitToReview: string;
    readCv: string;
    placeTitle: string;
    moveIntro: string;
    placeProjects: string;
    helpOut: string;
    moveLinks: string;
    moveAbout: string;
    sketchAbout: string;
    writeAbout: string;
    aboutGoesDown: string;
    carryAbout: string;
    sizeTitle: string;
    tryFonts: string;
    chooseFont: string;
    writeShader: string;
    runShader: string;
    letItMove: string;
    kerning: string;
    drawNetwork: string;
    linkEcosystem: string;
    drawFires: string;
    linkGithub: string;
    addButton: string;
    finishMenu: string;
    review: string;
    onIt: string;
    repaint: string;
    newFont: string;
    redraw: string;
    matchButton: string;
    setHeading: string;
    writeSummary: string;
    listFacts: string;
    addLinks: string;
    placePicture: string;
  };
};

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
  /** Read aloud after every link that opens in another tab. */
  newTab: string;
  nav: {
    label: string;
    projects: string;
    hackathon: string;
    about: string;
    contact: string;
  };
  hero: { lead: string; subtitle: string; cta: string; cv: string };
  styles: { label: string; light: string; dusk: string };
  swarm: SwarmTexts;
  aiFromScratch: Section;
  portfolioMaster: Section & {
    partsLabel: string;
    parts: readonly EcosystemPart[];
  };
  almenara: Section & { imageAlt: string };
  howIWork: { title: string; summary: string; proof: string; links: ActionLink[] };
  about: { title: string; summary: string; studies: string; facts: Fact[] };
  contact: { title: string; summary: string; cv: string };
};
