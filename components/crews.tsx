"use client";

import { useEffect } from "react";
import type { SwarmTexts } from "@/content/types";
import { mountCrews } from "@/lib/swarm/crews";
import { useMotion } from "./use-motion";

/** Two agents build each section when the visitor reaches it. */
export function Crews({ texts }: { texts: SwarmTexts["says"] }) {
  const motion = useMotion();

  useEffect(() => {
    if (motion) return mountCrews(texts);
  }, [motion, texts]);

  return null;
}
