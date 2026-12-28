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

export const fontVariables = [display, sans, sora]
  .map((font) => font.variable)
  .join(" ");
