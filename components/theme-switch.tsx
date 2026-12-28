"use client";

import type { Content } from "@/content/types";
import { setTheme, THEMES } from "@/lib/theme";
import { useTheme } from "./use-theme";

export function ThemeSwitch({ labels }: { labels: Content["styles"] }) {
  const current = useTheme();

  return (
    <div
      role="group"
      aria-label={labels.label}
      className="needs-js flex items-center gap-1 rounded-full bg-white p-1.5 text-panel-ink shadow-[0_10px_40px_#0003]"
    >
      {THEMES.map((theme) => (
        <button
          key={theme}
          type="button"
          aria-pressed={theme === current}
          onClick={() => setTheme(theme)}
          className="min-h-11 cursor-pointer rounded-full px-5 font-semibold transition-colors not-aria-pressed:hover:bg-panel-ink/10 aria-pressed:bg-panel-ink aria-pressed:text-white"
        >
          {labels[theme]}
        </button>
      ))}
    </div>
  );
}
