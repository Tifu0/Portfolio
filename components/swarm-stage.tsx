"use client";

import { useEffect, useRef, useState } from "react";
import type { Content } from "@/content/types";
import { Director } from "@/lib/swarm/director";
import { THEMES } from "@/lib/theme";
import { useMotion } from "./use-motion";
import { useTheme } from "./use-theme";

const order =
  "min-h-11 cursor-pointer rounded-full px-3 text-[15px] font-semibold whitespace-nowrap motion-safe:transition-colors sm:px-4.5 sm:text-lg";

/**
 * What the agents need on the cover: the plain HTML they start from, a layer to
 * move on and the dock where the visitor gives orders. The choreography is in lib/swarm.
 */
export function SwarmStage({ content }: { content: Content }) {
  const { swarm: texts, styles, hero, nav, about } = content;
  const raw = useRef<HTMLDivElement>(null);
  const layers = useRef<HTMLDivElement>(null);
  const ask = useRef<HTMLDivElement>(null);
  const prompt = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const orders = useRef<HTMLDivElement>(null);
  const director = useRef<Director>(null);
  const [busy, setBusy] = useState(false);
  const theme = useTheme();
  const motion = useMotion();

  useEffect(() => {
    const instance = new Director(
      {
        hero: layers.current!.closest("header")!,
        layers: layers.current!,
        raw: raw.current!,
        ask: ask.current!,
        prompt: prompt.current!,
        button: button.current!,
        orders: orders.current!,
      },
      content,
      setBusy,
    );
    director.current = instance;
    return () => instance.destroy();
  }, [content]);

  return (
    <>
      <div ref={raw} className="raw" aria-hidden="true">
        <div data-raw="title">German Arrebola</div>
        <div data-raw="intro">{hero.subtitle}</div>
        <div data-raw="cta" data-link>{hero.cta}</div>
        <div data-raw="tile-0" data-link>{content.aiFromScratch.title}</div>
        <div data-raw="tile-1" data-link>{content.portfolioMaster.title}</div>
        <div data-raw="tile-2" data-link>ALMENARA</div>
        <div data-raw="about" data-link>{about.title}</div>
        <div data-raw="nav" data-link>{nav.contact}</div>
      </div>

      <div className="needs-js absolute inset-x-page bottom-6 z-20 grid place-items-center text-panel-ink">
        <div
          ref={ask}
          className="ask col-start-1 row-start-1 min-h-14 w-full max-w-155 items-center justify-between gap-2 rounded-full border border-panel-ink/20 bg-white py-1.5 pr-1.5 pl-4 text-[15px] shadow-[0_10px_40px_#0003] sm:pl-5.5 sm:text-lg"
        >
          <span ref={prompt} className="truncate" />
          <button
            ref={button}
            type="button"
            onClick={() => director.current?.press()}
            className="min-h-11 flex-none cursor-pointer rounded-full bg-panel-ink px-5 font-bold text-white"
          />
        </div>
        <div
          ref={orders}
          role="group"
          aria-label={styles.label}
          aria-busy={busy}
          className="orders col-start-1 row-start-1 flex items-center gap-1 rounded-full bg-white p-1.5 shadow-[0_10px_40px_#0003]"
        >
          <button
            type="button"
            aria-disabled={busy}
            onClick={() => director.current?.again()}
            className={`${order} ${motion ? "hover:bg-panel-ink/10" : "bg-accent text-on-accent"}`}
          >
            {motion ? texts.again : texts.watch}
          </button>
          {THEMES.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === theme}
              aria-disabled={busy}
              onClick={() => director.current?.restyle(name)}
              className={`${order} not-aria-pressed:hover:bg-panel-ink/10 aria-pressed:bg-panel-ink aria-pressed:text-white`}
            >
              {styles[name]}
            </button>
          ))}
        </div>
      </div>

      <div ref={layers} className="swarm-layers" aria-hidden="true" />
    </>
  );
}
