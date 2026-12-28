import localFont from "next/font/local";

const display = localFont({
  src: "./fonts/display.woff2",
  weight: "300 800",
  variable: "--font-funnel-display",
});

const sans = localFont({
  src: "./fonts/sans.woff2",
  weight: "300 800",
  variable: "--font-funnel-sans",
});

// Only the Light style uses Sora, so it is not worth preloading on every visit.
const sora = localFont({
  src: "./fonts/sora.woff2",
  weight: "100 800",
  variable: "--font-sora",
  preload: false,
});

// The agents only try these two while they choose a typeface for the title.
const anybody = localFont({
  src: "./fonts/anybody.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
  variable: "--font-anybody",
  preload: false,
});

const reemKufi = localFont({
  src: "./fonts/reem.woff2",
  weight: "400 700",
  variable: "--font-reem-kufi",
  preload: false,
});

export const fontVariables = [display, sans, sora, anybody, reemKufi]
  .map((font) => font.variable)
  .join(" ");
