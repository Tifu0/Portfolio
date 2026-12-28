import { gsap } from "gsap";
import type { Theme } from "./theme";

/** The colours that blend when the style changes. All of them are defined in globals.css. */
const COLOURS = [
  "--ground",
  "--ink",
  "--accent",
  "--on-accent",
  "--draw-1",
  "--draw-2",
] as const;

export type Silk = { ground: string; first: string; second: string };

/** Reads a style without applying it to the page. */
function withTheme<T>(theme: Theme, read: (styles: CSSStyleDeclaration) => T): T {
  const probe = document.createElement("i");
  probe.dataset.theme = theme;
  probe.hidden = true;
  document.body.append(probe);
  const result = read(getComputedStyle(probe));
  probe.remove();
  return result;
}

export function readSilk(theme: Theme): Silk {
  return withTheme(theme, (styles) => ({
    ground: styles.getPropertyValue("--ground"),
    first: styles.getPropertyValue("--silk-1"),
    second: styles.getPropertyValue("--silk-2"),
  }));
}

/** Blends the page from the colours it has now to those of a style. */
export function blendTo(theme: Theme, duration: number) {
  const root = document.documentElement;
  const now = getComputedStyle(root);
  const from: gsap.TweenVars = {};
  const to: gsap.TweenVars = { duration, overwrite: "auto" };
  withTheme(theme, (target) => {
    for (const name of COLOURS) {
      from[name] = now.getPropertyValue(name).trim();
      to[name] = target.getPropertyValue(name).trim();
    }
  });
  return gsap.fromTo(root, from, to);
}

/** Leaves the page with the plain colours of its style. */
export function clearBlend() {
  const root = document.documentElement;
  gsap.killTweensOf(root);
  for (const name of COLOURS) root.style.removeProperty(name);
}
