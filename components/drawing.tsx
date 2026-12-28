"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import {
  drawBranches,
  drawEcosystem,
  drawFires,
  drawNetwork,
  ecosystemSpread,
  PART_ANGLES,
  PART_SECONDS,
  readPalette,
  type DrawingName,
  type Frame,
  type Palette,
  type Pointer,
} from "@/lib/drawings";
import { useMotion } from "./use-motion";
import { useTheme } from "./use-theme";

/** A moment that looks good in the three drawings while they stand still. */
const STILL_TIME = 2;
/** How long the core of the ecosystem takes to open on a new part. */
const REVEAL_SECONDS = 0.55;
const ASSEMBLY_SECONDS = 2.2;

type Props = {
  name: DrawingName;
  /** Only for the ecosystem. Without it, the parts take turns. */
  part?: number;
  labelled?: boolean;
  /** Puts itself together when its section is built. */
  assembles?: boolean;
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

export function Drawing({ name, part, labelled = false, assembles = false, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const motion = useMotion();
  // Survives when another part is picked, so the drawing does not assemble again.
  const assembledFrom = useRef<number>(undefined);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const block = canvas.closest<HTMLElement>("[data-block]");
    const font = getComputedStyle(canvas).fontFamily;
    const pickedAt = gsap.ticker.time;
    const pointer: Pointer = { x: 0, y: 0, strength: 0 };
    let hovered = false;
    let width = 0;
    let height = 0;

    const readAssembly = (time: number) => {
      if (!motion || !assembles) return 1;
      if (block && "waiting" in block.dataset) assembledFrom.current = undefined;
      else assembledFrom.current ??= time;
      return Math.min(1, (time - (assembledFrom.current ?? time)) / ASSEMBLY_SECONDS);
    };

    const draw = () => {
      if (!width || !height) return;
      const time = motion ? gsap.ticker.time : STILL_TIME;
      const assembly = readAssembly(time);
      pointer.strength += ((hovered ? 1 : 0) - pointer.strength) * 0.12;
      const frame: Frame = {
        context,
        width,
        height,
        time,
        palette: motion ? currentPalette() : readPalette(document.documentElement),
        assembly,
        pointer,
      };
      context.clearRect(0, 0, width, height);
      if (name === "network") return drawNetwork(frame);
      if (name === "fires") return drawFires(frame);
      if (name === "branches") return drawBranches(frame, font);

      // The HTML buttons travel with the drawing.
      if (assembly < 1) block?.style.setProperty("--spread", `${ecosystemSpread(assembly)}`);
      else block?.style.removeProperty("--spread");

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

    const handleMove = (event: PointerEvent) => {
      hovered = true;
      pointer.x = event.offsetX;
      pointer.y = event.offsetY;
    };
    const handleLeave = () => {
      hovered = false;
    };
    canvas.addEventListener("pointermove", handleMove);
    canvas.addEventListener("pointerleave", handleLeave);

    return () => {
      sizes.disconnect();
      visibility.disconnect();
      gsap.ticker.remove(draw);
      canvas.removeEventListener("pointermove", handleMove);
      canvas.removeEventListener("pointerleave", handleLeave);
      block?.style.removeProperty("--spread");
    };
  }, [name, part, labelled, assembles, theme, motion]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
