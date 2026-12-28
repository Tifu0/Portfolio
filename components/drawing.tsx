"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import {
  drawEcosystem,
  drawFires,
  drawNetwork,
  PART_ANGLES,
  PART_SECONDS,
  readPalette,
  type DrawingName,
  type Frame,
  type Palette,
} from "@/lib/drawings";
import { useMotion } from "./use-motion";
import { useTheme } from "./use-theme";

/** A moment that looks good in the three drawings while they stand still. */
const STILL_TIME = 2;
/** How long the core of the ecosystem takes to open on a new part. */
const REVEAL_SECONDS = 0.55;

type Props = {
  name: DrawingName;
  /** Only for the ecosystem. Without it, the parts take turns. */
  part?: number;
  labelled?: boolean;
  className?: string;
};

// The colours can change on any frame while the agents repaint. All the drawings share one read.
let palette: { frame: number; colours: Palette } | undefined;
function currentPalette() {
  if (palette?.frame !== gsap.ticker.frame) {
    palette = { frame: gsap.ticker.frame, colours: readPalette(document.documentElement) };
  }
  return palette.colours;
}

export function Drawing({ name, part, labelled = false, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const motion = useMotion();

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const pickedAt = gsap.ticker.time;
    let width = 0;
    let height = 0;

    const draw = () => {
      if (!width || !height) return;
      const time = motion ? gsap.ticker.time : STILL_TIME;
      const frame: Frame = {
        context,
        width,
        height,
        time,
        palette: motion ? currentPalette() : readPalette(document.documentElement),
      };
      context.clearRect(0, 0, width, height);
      if (name === "network") return drawNetwork(frame);
      if (name === "fires") return drawFires(frame);

      const elapsed = part === undefined ? time % PART_SECONDS : time - pickedAt;
      const reveal = motion ? 1 - (1 - Math.min(1, elapsed / REVEAL_SECONDS)) ** 3 : 1;
      const turn = Math.floor(time / PART_SECONDS) % PART_ANGLES.length;
      drawEcosystem(frame, { part: part ?? turn, labelled, reveal });
    };

    // Observing also reports the initial size, which gives the first drawing.
    const sizes = new ResizeObserver(() => {
      const density = Math.min(devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * density;
      canvas.height = height * density;
      context.setTransform(density, 0, 0, density, 0, 0);
      draw();
    });
    sizes.observe(canvas);

    // Only the drawings on screen move.
    const visibility = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(draw);
      if (entry.isIntersecting) gsap.ticker.add(draw);
    });
    if (motion) visibility.observe(canvas);

    return () => {
      sizes.disconnect();
      visibility.disconnect();
      gsap.ticker.remove(draw);
    };
  }, [name, part, labelled, theme, motion]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
