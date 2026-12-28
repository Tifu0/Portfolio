"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { EcosystemPart } from "@/content/types";
import { PART_ANGLES, PART_SECONDS } from "@/lib/drawings";
import { Drawing } from "./drawing";
import { useMotion } from "./use-motion";

type Props = { label: string; parts: readonly EcosystemPart[] };

/**
 * The core of the drawing shows one part at a time. They take turns until the
 * visitor picks one, and they wait while the pointer or the keyboard is on them.
 * Until then, the mouse opens the part it comes close to.
 */
export function Ecosystem({ label, parts }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [picked, setPicked] = useState(false);
  const motion = useMotion();

  useEffect(() => {
    if (!motion || picked) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(ref.current!);
    const timer = setInterval(() => {
      const inUse = ref.current?.matches(":hover, :focus-within");
      if (visible && !inUse) setCurrent((part) => (part + 1) % parts.length);
    }, PART_SECONDS * 1000);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [motion, picked, parts.length]);

  return (
    <div
      ref={ref}
      data-block="picture"
      className="relative h-[max(54svh,400px)] overflow-hidden rounded-card bg-ink/10 md:h-[min(64svh,620px)]"
    >
      <div className="ecosystem relative size-full">
        <Drawing name="ecosystem" part={current} labelled onPoint={picked ? undefined : setCurrent} assembles className="size-full" />
        <div role="group" aria-label={label}>
          {parts.map((part, i) => (
            <button
              key={part.name}
              type="button"
              lang="en"
              aria-pressed={i === current}
              onClick={() => {
                setCurrent(i);
                setPicked(true);
              }}
              style={{ "--angle": `${PART_ANGLES[i]}deg` } as CSSProperties}
              className="ecosystem-part min-h-11 cursor-pointer rounded-full border-[1.5px] border-ink/45 bg-ground px-3 text-[15px] font-semibold whitespace-nowrap motion-safe:transition-colors aria-pressed:border-transparent aria-pressed:bg-accent aria-pressed:text-on-accent md:px-4.5 md:text-lg"
            >
              {part.name}
            </button>
          ))}
        </div>
        <p
          aria-live={picked ? "polite" : "off"}
          className="absolute inset-x-4 bottom-3 text-center leading-tight font-medium text-balance"
        >
          {parts[current].description}
        </p>
      </div>
    </div>
  );
}
