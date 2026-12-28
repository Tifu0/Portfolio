import { LINKS } from "./links";
import type { Content } from "./types";

export const en: Content = {
  locale: "en",
  meta: {
    title: "Tifu0 Portfolio",
    description:
      "I’m German Arrebola and I direct and build AI agents. Computer engineering student in Granada, looking for a summer 2027 internship.",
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
      "Third-year computer engineering student in Granada. Looking for a summer 2027 internship in machine learning, AI or finance.",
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
      "A modular library for building and training neural networks in C++20, with no machine learning framework underneath. One shared core powers four kinds of model: multilayer, convolutional, recurrent with attention, and Transformer.",
    facts: [
      {
        label: "OpenMP",
        text: "spreads the heaviest operations over several cores",
      },
      { label: "40 test suites", text: "cover the core and every model" },
      {
        label: "98.85%",
        text: "accuracy on MNIST, the classic test of handwritten digits",
      },
    ],
    links: [{ label: "Read the code", href: LINKS.aiFromScratch }],
  },
  portfolioMaster: {
    title: "PortfolioMaster",
    summary:
      "An investment ecosystem in one app: follow your portfolio, study the market and find new companies. It works out your real return, counting every purchase, sale, dividend and fee.",
    facts: [
      { label: "Frontend", text: "Next.js and TypeScript" },
      {
        label: "Backend",
        text: "FastAPI and PostgreSQL, with each user’s data kept apart",
      },
      { label: "1,400+ tests", text: "check the backend" },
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
        description:
          "Your full history, also imported from Interactive Brokers and Trade Republic.",
      },
    ],
  },
  almenara: {
    title: "ALMENARA, at NASA Space Apps 2026",
    summary:
      "NASA satellites have recorded fires since 2000, but each generation measures them differently. In one hackathon, five of us and our AI agents built a map that makes those records comparable, with an assistant that answers questions about them.",
    facts: [
      { label: "1.5M+", text: "satellite detections from four regions" },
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
      "AI from Scratch shows the whole process, with 25 specs and 30 merged pull requests. Agents wrote this site too.",
    links: [
      { label: "Read the specs", href: LINKS.specs },
      { label: "See the pull requests", href: LINKS.pullRequests },
    ],
  },
  about: {
    title: "About me",
    summary:
      "I like knowing how things work underneath, so I built neural networks from scratch instead of only using them. I also follow the stock market, and PortfolioMaster grew out of that.",
    studies:
      "I study Computer Engineering at the University of Granada, specialising in Computation and Intelligent Systems, and graduate in 2028.",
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
      "I’m looking for a summer 2027 internship in machine learning, AI or finance.",
    cv: "CV (PDF)",
  },
};
