"use client";

import { useEffect, useRef } from "react";
import { mountFlock } from "@/lib/swarm/flock";
import { useMotion } from "./use-motion";

/** The agents wait for orders at the end of the page and follow the pointer. */
export function Flock({ onIt }: { onIt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    if (motion) return mountFlock(ref.current!, onIt);
  }, [motion, onIt]);

  return <div ref={ref} className="swarm-layers -z-10 transition-opacity duration-300" aria-hidden="true" />;
}
