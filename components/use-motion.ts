import { useSyncExternalStore } from "react";
import { motionAllowed, subscribeToMotion } from "@/lib/motion";

export function useMotion(): boolean {
  return useSyncExternalStore(subscribeToMotion, motionAllowed, () => true);
}
