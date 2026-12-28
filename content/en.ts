import { LINKS } from "./links";
import type { Content } from "./types";

export const en: Content = {
  locale: "en",
  meta: {
    title: "German Arrebola, computer engineering student",
    description:
      "I direct and build AI agents. Computer engineering student in Granada, looking for an internship.",
  },
  otherLanguage: { locale: "es", href: "/es", label: "Español", short: "ES" },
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
      "Computer engineering student in Granada, looking for an internship.",
    cta: "See the projects",
  },
  styles: { label: "Page style", light: "Light", dusk: "Dusk" },
  aiFromScratch: {
    title: "AI from Scratch",
    summary:
      "A neural network library in C++20 with no machine learning framework underneath. Multilayer, convolutional and recurrent networks with attention are done. A Transformer comes next.",
    facts: [
      { label: "97.89%", text: "accuracy on MNIST" },
      { label: "34", text: "test suites, with gradients checked numerically" },
    ],
    links: [{ label: "Read the code", href: LINKS.aiFromScratch }],
  },
  portfolioMaster: {
    title: "PortfolioMaster",
    summary:
      "A whole investment ecosystem in one app. What you own, what you watch and what you trade share the same market data, and each user only sees their own.",
    facts: [
      { label: "Frontend", text: "Next.js and TypeScript, on Vercel" },
      { label: "Backend", text: "FastAPI and PostgreSQL" },
    ],
    links: [{ label: "Open the live app", href: LINKS.portfolioMaster }],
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
        description: "Finds companies by market, sector and metrics.",
      },
      {
        name: "Calendar",
        description: "Upcoming earnings and dividend dates.",
      },
      {
        name: "Transactions",
        description: "Every buy, sale, dividend and fee, with the real return.",
      },
    ],
  },
  almenara: {
    title: "ALMENARA, at NASA Space Apps 2026",
    summary:
      "Two generations of NASA satellites count fires differently. Five of us made their records comparable from 2000 to 2026 in one hackathon, working with AI agents throughout.",
    facts: [],
    links: [
      { label: "Explore the fire map", href: LINKS.almenaraDemo },
      { label: "Read the code", href: LINKS.almenaraCode },
    ],
    imageAlt:
      "ALMENARA’s satellite map of La Rioja, Argentina, with a yearly timeline of fire detections",
  },
  about: {
    title: "About me",
    summary:
      "I’m a Computer Engineering student at the University of Granada, specialising in intelligent systems. I graduate in 2028.",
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
        text: "Spanish, English (C1) and Spanish Sign Language",
      },
    ],
  },
  contact: { title: "Give me something to build." },
};
