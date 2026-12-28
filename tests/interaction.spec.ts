import { expect, PAGES, test } from "./fixtures";

const { content } = PAGES[0];

test("the chosen style survives a reload and a change of language", async ({ page }) => {
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).toHaveAttribute("data-theme", "dusk");

  await page.getByRole("button", { name: "Light" }).click();
  await expect(html).toHaveAttribute("data-theme", "light");

  for (const path of ["/", "/es"]) {
    await page.goto(path);
    await expect(html).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("button", { name: "Light" })).toHaveAttribute("aria-pressed", "true");
  }
});

test("the drawings use the colours of the style", async ({ page }) => {
  await page.goto("/");
  const inkPixels = (ink: number[]) =>
    page.locator("#work canvas").evaluate((canvas: HTMLCanvasElement, [r, g, b]) => {
      const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height);
      let count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i] === r && data[i + 1] === g && data[i + 2] === b && data[i + 3] > 200) count++;
      }
      return count;
    }, ink);

  await expect.poll(() => inkPixels([255, 255, 255])).toBeGreaterThan(100);
  await page.getByRole("button", { name: "Light" }).click();
  await expect.poll(() => inkPixels([19, 35, 63])).toBeGreaterThan(100);
});

test("the parts of PortfolioMaster can be explored with the keyboard", async ({ page }) => {
  await page.goto("/");
  const { partsLabel, parts } = content.portfolioMaster;
  const group = page.getByRole("group", { name: partsLabel });
  await expect(page.getByText(parts[0].description)).toBeVisible();

  await group.getByRole("button", { name: parts[0].name }).focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(group.getByRole("button", { name: parts[1].name })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(parts[1].description)).toBeVisible();
  await expect(page.getByText(parts[0].description)).toHaveCount(0);
});
