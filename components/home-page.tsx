import type { Content } from "@/content/types";
import { Backdrop } from "./backdrop";
import { Crews } from "./crews";
import { Hero } from "./hero";
import {
  About,
  AiFromScratch,
  Almenara,
  Contact,
  PortfolioMaster,
} from "./sections";
import { SmoothScroll } from "./smooth-scroll";

export function HomePage({ content }: { content: Content }) {
  return (
    <>
      <SmoothScroll />
      <Backdrop />
      <Hero content={content} />
      <main>
        <AiFromScratch content={content.aiFromScratch} />
        <PortfolioMaster content={content.portfolioMaster} />
        <Almenara content={content.almenara} />
        <About content={content.about} />
      </main>
      <Crews texts={content.swarm.says} />
      <Contact content={content.contact} />
    </>
  );
}
