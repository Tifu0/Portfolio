import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { THEMES, type Theme } from "../lib/theme";
import { expect, PAGES, test } from "./fixtures";

const VIEWPORTS = [
  { width: 360, height: 740 },
  { width: 390, height: 760 },
  { width: 1280, height: 760 },
  { width: 1360, height: 800 },
];

async function open(page: Page, path: string, theme: Theme) {
  await page.addInitScript((value) => localStorage.setItem("theme", value), theme);
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready);
}

/** Text (except the hidden notes for screen readers) that leaves the page or is cut by an ancestor that hides its overflow. */
function findCutText() {
  const cut: string[] = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const text = walker.currentNode.textContent!.trim();
    const parent = walker.currentNode.parentElement!;
    if (!text || !parent.checkVisibility() || parent.closest("script, .sr-only")) continue;
    const range = document.createRange();
    range.selectNodeContents(walker.currentNode);
    const box = range.getBoundingClientRect();
    if (box.left < -1 || box.right > innerWidth + 1) cut.push(text);
    for (let el: Element | null = parent; el && el !== document.body; el = el.parentElement) {
      if (getComputedStyle(el).overflow !== "hidden") continue;
      const limit = el.getBoundingClientRect();
      if (
        box.left < limit.left - 1 ||
        box.right > limit.right + 1 ||
        box.top < limit.top - 1 ||
        box.bottom > limit.bottom + 1
      )
        cut.push(text);
    }
  }
  return cut;
}

/** Texts of the cover that sit on top of each other. */
function findOverlaps() {
  const items = [
    ...document.querySelectorAll('header nav, header h1, header p, header [data-piece="cta"], header .rounded-card, header [role=group]'),
  ].map((el) => ({ name: el.textContent!.trim(), box: el.getBoundingClientRect() }));
  return items.flatMap((a, i) =>
    items
      .slice(i + 1)
      .filter(
        ({ box }) =>
          a.box.left < box.right - 1 &&
          box.left < a.box.right - 1 &&
          a.box.top < box.bottom - 1 &&
          box.top < a.box.bottom - 1,
      )
      .map((b) => `${a.name} / ${b.name}`),
  );
}

/**
 * Lowest contrast between each text and the pixels behind it. Axe cannot judge
 * text over gradients, so this hides the text and measures the real backdrop.
 */
async function lowContrast(page: Page) {
  const failures: string[] = [];
  // Hiding the text and showing it again would start the colour transitions of the
  // page, and the next section would be read while its text is still transparent.
  await page.addStyleTag({ content: "*{transition:none!important}" });
  for (const selector of ["header", "#work", "#portfoliomaster", "#hackathon", "#how-i-work", "#about", "#contact"]) {
    await page.locator(selector).evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    const texts = await page.evaluate(() => {
      const found: { text: string; ink: string; need: number; box: number[] }[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode.textContent!.trim();
        const parent = walker.currentNode.parentElement!;
        if (!text || parent.closest("script, .sr-only") || !parent.checkVisibility()) continue;
        const range = document.createRange();
        range.selectNodeContents(walker.currentNode);
        const { color, fontSize, fontWeight } = getComputedStyle(parent);
        const size = parseFloat(fontSize);
        const isLarge = size >= 24 || (size >= 18.66 && +fontWeight >= 700);
        for (const r of range.getClientRects()) {
          if (r.top < 0 || r.bottom > innerHeight || r.width < 2) continue;
          found.push({ text, ink: color, need: isLarge ? 3 : 4.5, box: [r.x, r.y, r.width, r.height] });
        }
      }
      return found;
    });
    const hide = await page.addStyleTag({
      content: "*{color:transparent!important;text-decoration-color:transparent!important}",
    });
    const shot = (await page.screenshot({ scale: "css" })).toString("base64");
    await hide.evaluate((el) => (el as Element).remove());

    failures.push(
      ...(await page.evaluate(
        async ({ shot, texts }) => {
          const bytes = Uint8Array.from(atob(shot), (c) => c.charCodeAt(0));
          const image = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
          const context = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          context.drawImage(image, 0, 0);
          const luminance = (rgb: ArrayLike<number>) => {
            const [r, g, b] = [0, 1, 2].map((i) => {
              const v = rgb[i] / 255;
              return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
            });
            return 0.2126 * r + 0.7152 * g + 0.0722 * b;
          };
          return texts.flatMap(({ text, ink, need, box: [x, y, w, h] }) => {
            const inkLight = luminance(ink.match(/[\d.]+/g)!.map(Number));
            const { data } = context.getImageData(x, y, Math.max(1, w), Math.max(1, h));
            let worst = 21;
            for (let i = 0; i < data.length; i += 4 * 7) {
              const back = luminance(data.subarray(i, i + 3));
              const ratio = (Math.max(back, inkLight) + 0.05) / (Math.min(back, inkLight) + 0.05);
              worst = Math.min(worst, ratio);
            }
            return worst < need ? [`${text}: ${worst.toFixed(2)} (needs ${need})`] : [];
          });
        },
        { shot, texts },
      )),
    );
  }
  return [...new Set(failures)];
}

for (const { path } of PAGES) {
  for (const theme of THEMES) {
    for (const viewport of VIEWPORTS) {
      test(`${path} in ${theme} fits ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await open(page, path, theme);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow).toBe(0);
        expect(await page.evaluate(findCutText)).toEqual([]);
        expect(await page.evaluate(findOverlaps)).toEqual([]);
      });
    }

    for (const viewport of [VIEWPORTS[0], VIEWPORTS[2]]) {
      test(`${path} in ${theme} is accessible at ${viewport.width}px`, async ({ page }) => {
        await page.setViewportSize(viewport);
        await open(page, path, theme);
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
        expect(await lowContrast(page)).toEqual([]);
      });
    }
  }
}
