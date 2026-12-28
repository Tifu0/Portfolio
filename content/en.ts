import { LINKS } from "./links";
import type { Content } from "./types";

export const en: Content = {
  locale: "en",
  meta: {
    title: "Tifu0 Portfolio",
    description:
      "I’m German Arrebola and I direct and build AI agents. Computer engineering student in Granada, looking for an internship.",
  },
  otherLanguage: { locale: "es", href: "/es", label: "Español", short: "ES" },
  newTab: "(opens in a new tab)",
  nav: {
    label: "Sections",
    projects: "Projects",
    hackathon: "Hackathon",
    about: "About",
    contact: "Contact",
  },
  hero: {
    lead: "I direct and build AI agents.",
    subtitle:
      "Third-year computer engineering student in Granada. Looking for an internship in machine learning, AI or finance.",
    cta: "See my GitHub",
    cv: "Download CV",
  },
  styles: { label: "Page style", light: "Light", dusk: "Dusk" },
  swarm: {
    prompt: "Build me a portfolio to remember.",
    send: "Send",
    working: "Agents at work",
    skip: "Skip",
    finished: "The agents are done. Approve it?",
    approve: "Approve",
    again: "Build it again",
    watch: "Watch it being built",
    crooked: "This one is crooked.",
    fixed: "Fixed. Ready to ship.",
    says: {
      readPage: "Reading the page",
      pickColours: "Picking colours",
      openRepos: "Opening the repos",
      rewriteIntro: "Rewriting the intro",
      waitToReview: "Waiting to review",
      readCv: "Reading the CV",
      placeTitle: "Placing the title",
      moveIntro: "Moving the intro",
      placeProjects: "Placing projects",
      helpOut: "Lending a hand",
      moveLinks: "Moving the links",
      moveAbout: "Moving About me",
      sketchAbout: "Sketching About me",
      writeAbout: "Writing About me",
      aboutGoesDown: "This goes further down",
      carryAbout: "Taking it to its section",
      sizeTitle: "Sizing the title",
      tryFonts: "Trying typefaces",
      chooseFont: "This one",
      writeShader: "Writing a shader",
      runShader: "Running it",
      letItMove: "Letting it move",
      kerning: "Kerning",
      drawNetwork: "Drawing the network",
      linkEcosystem: "Linking the ecosystem",
      drawFires: "Drawing ALMENARA",
      linkGithub: "Linking GitHub",
      addButton: "Adding a button",
      finishMenu: "Finishing the menu",
      review: "Reviewing",
      onIt: "On it",
      repaint: "Repainting",
      newFont: "New typeface",
      redraw: "Redrawing",
      matchButton: "Matching the button",
      setHeading: "Setting the heading",
      writeSummary: "Writing the summary",
      listFacts: "Listing the facts",
      addLinks: "Linking it",
      placePicture: "Placing the picture",
    },
  },
  aiFromScratch: {
    title: "AI from Scratch",
    summary:
      "Neural networks in C++20 with no machine learning framework, from a multilayer network to a Transformer. On MNIST, accuracy went from 97.89% with the multilayer network to 98.85% with the convolutional one. The recurrent ones learned to reverse sequences but not to add numbers: 512 examples were too few.",
    facts: [
      { label: "40", text: "test suites, with gradients checked numerically" },
    ],
    links: [{ label: "Read the code", href: LINKS.aiFromScratch }],
  },
  portfolioMaster: {
    title: "PortfolioMaster",
    summary:
      "An investment ecosystem in one app. It follows 300+ tickers and shows your real return after every buy, sale, dividend and fee.",
    facts: [
      { label: "Frontend", text: "Next.js and TypeScript, on Vercel" },
      { label: "Backend", text: "FastAPI and PostgreSQL, with 1,400+ tests" },
    ],
    links: [{ label: "Try the demo", href: LINKS.portfolioMaster }],
    partsLabel: "Parts of PortfolioMaster",
    parts: [
      {
        name: "Portfolio",
        description: "Stocks, ETFs and crypto, valued in one currency.",
      },
      {
        name: "Watchlist",
        description: "300+ tickers with their latest price and a buy target.",
      },
      {
        name: "Heatmap",
        description: "Holdings by weight, coloured by the day’s change.",
      },
      {
        name: "Screener",
        description: "Finds companies in 22 markets by sector and metrics.",
      },
      {
        name: "Calendar",
        description: "Upcoming earnings and dividend dates.",
      },
      {
        name: "Transactions",
        description: "Every buy, sale, dividend and fee, also imported from Interactive Brokers and Trade Republic.",
      },
    ],
  },
  almenara: {
    title: "ALMENARA, at NASA Space Apps 2026",
    summary:
      "Two generations of NASA satellites count fires differently. Five of us made their records comparable from 2000 to 2026 in one hackathon, working with AI agents throughout.",
    facts: [
      { label: "1.5M+", text: "NASA detections from four regions" },
      { label: "14 days", text: "of fire risk forecast" },
    ],
    links: [
      { label: "Explore the fire map", href: LINKS.almenaraDemo },
      { label: "Read the code", href: LINKS.almenaraCode },
    ],
    imageAlt:
      "ALMENARA’s satellite map of La Rioja, Argentina, with a yearly timeline of fire detections",
  },
  howIWork: {
    title: "How I work",
    summary:
      "I decide what gets built and write down what it must do. Agents write the tests first, then the code. Nothing is merged until the checks pass.",
    proof:
      "AI from Scratch follows a spec-TDD workflow: 25 specs and 30 merged pull requests. Agents wrote this site too, and I decided what stayed.",
    links: [
      { label: "Read the specs", href: LINKS.specs },
      { label: "See the pull requests", href: LINKS.pullRequests },
    ],
  },
  about: {
    title: "About me",
    summary:
      "I like knowing how things work underneath, so I’m building neural networks in C++ without a machine learning framework. I also follow the stock market, so I’m building an app to track investments.",
    studies:
      "I study Computer Engineering at the University of Granada, on the Computation and Intelligent Systems track, and graduate in 2028.",
    facts: [
      {
        label: "Highest honours",
        text: "in Object-Oriented Programming and in Calculus",
      },
      {
        label: "Certified",
        text: "in Azure AI Fundamentals and Harvard’s CS50 Python",
      },
      {
        label: "Languages",
        text: "Native Spanish and Spanish Sign Language, C1 English",
      },
    ],
  },
  contact: {
    title: "Give me something to build.",
    summary:
      "I’m looking for an internship in machine learning, AI or finance. Write to me by email.",
    cv: "CV (PDF)",
  },
};
