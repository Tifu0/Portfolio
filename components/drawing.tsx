"use client";

import { useEffect, useRef } from "react";
import {
  drawEcosystem,
  drawFires,
  drawNetwork,
  readPalette,
  type DrawingName,
  type Frame,
} from "@/lib/drawings";
import { useTheme } from "./use-theme";

/** A moment that looks good in the three drawings while they stand still. */
const STILL_TIME = 2;

type Props = {
  name: DrawingName;
  /** Only for the ecosystem. */
  part?: number;
  labelled?: boolean;
  className?: string;
};

export function Drawing({ name, part = 0, labelled = false, className }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const draw = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      const density = Math.min(devicePixelRatio || 1, 2);
      canvas.width = width * density;
      canvas.height = height * density;
      context.setTransform(density, 0, 0, density, 0, 0);
      const frame: Frame = {
        context,
        width,
        height,
        time: STILL_TIME,
        palette: readPalette(canvas),
      };
      if (name === "network") drawNetwork(frame);
      else if (name === "fires") drawFires(frame);
      else drawEcosystem(frame, { part, labelled });
    };

    // Observing also reports the initial size, which gives the first drawing.
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [name, part, labelled, theme]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
