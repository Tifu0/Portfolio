import type { Content } from "@/content/types";
import { Hero } from "./hero";
import {
  About,
  AiFromScratch,
  Almenara,
  Contact,
  PortfolioMaster,
} from "./sections";

export function HomePage({ content }: { content: Content }) {
  return (
    <>
      <div className="backdrop" aria-hidden="true" />
      <Hero content={content} />
      <main>
        <AiFromScratch content={content.aiFromScratch} />
        <PortfolioMaster content={content.portfolioMaster} />
        <Almenara content={content.almenara} />
        <About content={content.about} />
      </main>
      <Contact content={content.contact} />
    </>
  );
}
