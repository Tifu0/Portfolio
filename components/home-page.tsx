import { LINKS } from "@/content/links";
import type { Content } from "@/content/types";
import { Backdrop } from "./backdrop";
import { Crews } from "./crews";
import { Hero } from "./hero";
import {
  About,
  AiFromScratch,
  Almenara,
  Contact,
  HowIWork,
  PortfolioMaster,
} from "./sections";
import { SmoothScroll } from "./smooth-scroll";

export function HomePage({ content }: { content: Content }) {
  // Tells search engines which profiles belong to the same person.
  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "German Arrebola",
    description: content.meta.description,
    affiliation: { "@type": "CollegeOrUniversity", name: "Universidad de Granada" },
    sameAs: [LINKS.github, LINKS.linkedin],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }}
      />
      <SmoothScroll />
      <Backdrop />
      <Hero content={content} />
      <main>
        <AiFromScratch content={content.aiFromScratch} newTab={content.newTab} />
        <PortfolioMaster content={content.portfolioMaster} newTab={content.newTab} />
        <Almenara content={content.almenara} newTab={content.newTab} />
        <HowIWork content={content.howIWork} newTab={content.newTab} />
        <About content={content.about} />
      </main>
      <Crews texts={content.swarm.says} />
      <Contact content={content.contact} newTab={content.newTab} onIt={content.swarm.says.onIt} />
    </>
  );
}
