"use client";

import { gsap } from "gsap";
import Lenis from "lenis";
import { useEffect } from "react";
import { mountFlight } from "@/lib/flight";
import { useMotion } from "./use-motion";

export function SmoothScroll() {
  const motion = useMotion();

  useEffect(() => {
    if (!motion) return;
    const lenis = new Lenis({ anchors: { duration: 1.3 } });
    const update = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(update);
    const unmountFlight = mountFlight((target) => lenis.scrollTo(target, { immediate: true, force: true }));
    return () => {
      unmountFlight();
      gsap.ticker.remove(update);
      lenis.destroy();
    };
  }, [motion]);

  return null;
}
