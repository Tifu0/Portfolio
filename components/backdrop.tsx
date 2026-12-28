"use client";

import { useEffect, useRef } from "react";
import { mountBackground } from "@/lib/background";
import { useMotion } from "./use-motion";

/** The silk. The CSS gradient of .backdrop shows until it is ready, or when there is no WebGL. */
export function Backdrop() {
  const ref = useRef<HTMLDivElement>(null);
  const motion = useMotion();

  useEffect(() => {
    const unmount = mountBackground(ref.current!, motion);
    if (unmount) return unmount;
  }, [motion]);

  return <div ref={ref} className="backdrop" aria-hidden="true" />;
}
