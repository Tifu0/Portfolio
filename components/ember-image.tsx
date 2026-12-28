"use client";

import { gsap } from "gsap";
import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { drawEmbers, EMBER_SECONDS } from "@/lib/embers";
import { readPalette } from "@/lib/drawings";
import { useMotion } from "./use-motion";

type Props = { src: StaticImageData; alt: string };

/** A picture that spreads like a fire, one hexagon at a time, when its section is built. */
export function EmberImage({ src, alt }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const frame = ref.current!;
    const image = frame.querySelector("img")!;
    const canvas = frame.querySelector("canvas")!;
    const context = canvas.getContext("2d");
    const block = frame.closest<HTMLElement>("[data-block]");
    if (!motion || !context || !block) return;
    let startedAt: number | undefined;
    let pending = false;

    const finish = () => {
      pending = false;
      startedAt = undefined;
      canvas.hidden = true;
      image.style.removeProperty("opacity");
    };
    const update = () => {
      if ("waiting" in block.dataset) {
        pending = true;
        startedAt = undefined;
        image.style.opacity = "0";
        return;
      }
      if (!pending || !image.complete) return;
      if (!image.naturalWidth) return finish();
      if (startedAt === undefined) {
        startedAt = gsap.ticker.time;
        const density = Math.min(devicePixelRatio || 1, 2);
        canvas.hidden = false;
        canvas.width = frame.clientWidth * density;
        canvas.height = frame.clientHeight * density;
      }
      const progress = (gsap.ticker.time - startedAt) / EMBER_SECONDS;
      if (progress >= 1) return finish();
      drawEmbers(context, image, progress, readPalette(document.documentElement));
    };

    const visibility = new IntersectionObserver(([entry]) => {
      gsap.ticker.remove(update);
      if (entry.isIntersecting) gsap.ticker.add(update);
    });
    visibility.observe(frame);
    return () => {
      visibility.disconnect();
      gsap.ticker.remove(update);
      finish();
    };
  }, [motion]);

  return (
    <div ref={ref} className="relative overflow-hidden rounded-card">
      <Image src={src} alt={alt} sizes="100vw" className="h-auto w-full" />
      <canvas hidden aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  );
}
