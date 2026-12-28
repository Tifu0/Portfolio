"use client";

import { useState, type CSSProperties } from "react";
import type { EcosystemPart } from "@/content/types";
import { PART_ANGLES } from "@/lib/drawings";
import { Drawing } from "./drawing";

type Props = { label: string; parts: readonly EcosystemPart[] };

/** Pick a part and the core of the drawing shows it. */
export function Ecosystem({ label, parts }: Props) {
  const [selected, setSelected] = useState(0);

  return (
    <div className="ecosystem relative h-[max(54svh,400px)] overflow-hidden rounded-card bg-ink/10 md:h-[min(64svh,620px)]">
      <Drawing name="ecosystem" part={selected} labelled className="size-full" />
      <div role="group" aria-label={label}>
        {parts.map((part, i) => (
          <button
            key={part.name}
            type="button"
            lang="en"
            aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            style={{ "--angle": `${PART_ANGLES[i]}deg` } as CSSProperties}
            className="ecosystem-part min-h-11 cursor-pointer rounded-full border-[1.5px] border-ink/45 bg-ground px-3 text-[15px] font-semibold whitespace-nowrap motion-safe:transition-colors aria-pressed:border-transparent aria-pressed:bg-accent aria-pressed:text-on-accent md:px-4.5 md:text-lg"
          >
            {part.name}
          </button>
        ))}
      </div>
      <p
        aria-live="polite"
        className="absolute inset-x-4 bottom-3 text-center leading-tight font-medium text-balance"
      >
        {parts[selected].description}
      </p>
    </div>
  );
}
