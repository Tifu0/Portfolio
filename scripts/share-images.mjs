// Takes the images that show when someone shares the site, one per language.
// Usage: npm run build && npm run start -- --port 3100, then node scripts/share-images.mjs
import { chromium } from "@playwright/test";

const SHOTS = [
  { path: "/", file: "app/(en)/opengraph-image.jpg" },
  { path: "/es", file: "app/(es)/es/opengraph-image.jpg" },
];
/** Cursors that stay in the picture: name, text, colours and position. */
const CURSORS = {
  "/": [
    ["Antigravity", "Letting it move", "#f2a33a", "#231400", 960, 90],
    ["Codex", "Kerning", "#111827", "#ffffff", 610, 292],
    ["Copilot", "Adding a button", "#c23a6b", "#ffffff", 190, 520],
  ],
  "/es": [
    ["Antigravity", "Dejándolo moverse", "#f2a33a", "#231400", 960, 90],
    ["Codex", "Ajustando el kerning", "#111827", "#ffffff", 610, 292],
    ["Copilot", "Añadiendo un botón", "#c23a6b", "#ffffff", 190, 520],
  ],
};

const browser = await chromium.launch();
for (const { path, file } of SHOTS) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await page.goto(`http://127.0.0.1:3100${path}`);
  // The page empties the cursor layer when it starts, so let it settle first.
  await page.locator(".backdrop canvas").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
  await page.addStyleTag({ content: "header nav, header .orders { visibility: hidden }" });
  await page.evaluate((cursors) => {
    for (const [name, text, colour, ink, x, y] of cursors) {
      const cursor = document.createElement("div");
      cursor.className = "cursor";
      cursor.style.cssText = `--cursor:${colour};--cursor-text:${ink};left:${x}px;top:${y}px;scale:1.3;transform-origin:0 0`;
      cursor.innerHTML = `<svg width="24" height="26" viewBox="0 0 24 26"><path d="M2 2l19 9-8.3 2.7L9 22z" fill="${colour}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/></svg><span>${name}<small>${text}</small></span>`;
      document.querySelector("header .swarm-layers").append(cursor);
    }
  }, CURSORS[path]);
  await page.screenshot({ path: file, type: "jpeg", quality: 88 });
}
await browser.close();
