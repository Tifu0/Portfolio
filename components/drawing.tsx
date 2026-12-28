"use client";

import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import {
  drawBranches,
  drawEcosystem,
  drawFires,
  drawNetwork,
  ecosystemLayout,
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
  /** Only for the ecosystem: the mouse has come close to another part. */
  onPoint?: (part: number) => void;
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

export function Drawing({ name, part, labelled = false, onPoint, assembles = false, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();
  const motion = useMotion();
  // Survives when another part is picked, so the drawing does not assemble again.
  const assembledFrom = useRef<number>(undefined);
  const pointerRef = useRef<Pointer & { hovered: boolean }>({ x: 0, y: 0, strength: 0, hovered: false });

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const block = canvas.closest<HTMLElement>("[data-block]");
    const font = getComputedStyle(canvas).fontFamily;
    const pickedAt = gsap.ticker.time;
    const pointer = pointerRef.current;
    // The buttons and the title of a card are on top of the canvas or next to it.
    const area = canvas.parentElement!;
    const buttons = labelled ? [...area.querySelectorAll<HTMLElement>(".ecosystem-part")] : [];
    let pointed: number | undefined;
    let pointedAt = 0;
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
      pointer.strength += ((pointer.hovered ? 1 : 0) - pointer.strength) * 0.12;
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

      const layout = ecosystemLayout(frame, labelled);
      buttons.forEach((button, i) => {
        const { pullX, pullY } = layout.parts[i];
        button.style.setProperty("--pull-x", `${pullX.toFixed(1)}px`);
        button.style.setProperty("--pull-y", `${pullY.toFixed(1)}px`);
      });
      if (layout.pointed !== pointed) {
        pointed = layout.pointed;
        pointedAt = time;
        if (pointed !== undefined) onPoint?.(pointed);
      }

      const shownFrom = part !== undefined ? pickedAt : pointed !== undefined ? pointedAt : undefined;
      const elapsed = shownFrom === undefined ? time % PART_SECONDS : time - shownFrom;
      const reveal = motion ? 1 - (1 - Math.min(1, elapsed / REVEAL_SECONDS)) ** 3 : 1;
      const turn = Math.floor(time / PART_SECONDS) % PART_ANGLES.length;
      drawEcosystem(frame, { part: part ?? pointed ?? turn, labelled, reveal });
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
      if (event.pointerType !== "mouse") return;
      const box = canvas.getBoundingClientRect();
      pointer.hovered = true;
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
    };
    const handleLeave = () => {
      pointer.hovered = false;
    };
    area.addEventListener("pointermove", handleMove);
    area.addEventListener("pointerleave", handleLeave);

    return () => {
      sizes.disconnect();
      visibility.disconnect();
      gsap.ticker.remove(draw);
      area.removeEventListener("pointermove", handleMove);
      area.removeEventListener("pointerleave", handleLeave);
      block?.style.removeProperty("--spread");
    };
  }, [name, part, labelled, onPoint, assembles, theme, motion]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
