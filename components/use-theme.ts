import { useSyncExternalStore } from "react";
import {
  DEFAULT_THEME,
  getTheme,
  subscribeToTheme,
  type Theme,
} from "@/lib/theme";

export function useTheme(): Theme {
  return useSyncExternalStore(
    subscribeToTheme,
    getTheme,
    () => DEFAULT_THEME,
  );
}
