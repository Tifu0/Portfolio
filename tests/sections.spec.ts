import type { Page } from "@playwright/test";
import { en } from "../content/en";
import { expect, test } from "./fixtures";

const waiting = (page: Page, section = "main") => page.locator(`${section} [data-waiting]`);
const skip = (page: Page) => page.getByRole("button", { name: en.swarm.skip, exact: true }).click();

async function openBuilt(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: en.swarm.send, exact: true }).click();
  await skip(page);
}

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("two agents build each section when the visitor arrives", async ({ page }) => {
    await openBuilt(page);
    // The last two are short, so they come into view together.
    const visits = [["work"], ["portfoliomaster"], ["hackathon"], ["how-i-work", "about"]];
    for (const id of visits.flat()) await expect(waiting(page, `#${id}`)).not.toHaveCount(0);
    for (const ids of visits) {
      const first = page.locator(`#${ids[0]}`);
      await first.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      for (const id of ids) await expect(page.locator(`#${id} .cursor`).first()).toBeVisible();
      // The picture of ALMENARA starts below the fold.
      await first.evaluate((el) => scrollBy({ top: el.clientHeight / 3, behavior: "instant" }));
      for (const id of ids) {
        await expect(waiting(page, `#${id}`)).toHaveCount(0);
        await expect(page.locator(`#${id} .cursor`)).toHaveCount(0);
      }
    }
  });

  test("sections that a jump leaves behind are complete", async ({ page }) => {
    await openBuilt(page);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(waiting(page)).toHaveCount(0);
  });

  test("building it again starts the sections over", async ({ page }) => {
    await openBuilt(page);
    const total = await waiting(page).count();
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(waiting(page)).toHaveCount(0);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.getByRole("button", { name: en.swarm.again, exact: true }).click();
    await expect(waiting(page)).toHaveCount(total);
    await skip(page);
  });

  test("a link to a section shows it at once", async ({ page }) => {
    await page.goto("/#hackathon");
    await expect(waiting(page, "#about")).not.toHaveCount(0);
    await expect(page.locator("#hackathon h2")).not.toHaveAttribute("data-waiting", /.*/);
  });

  test("the keyboard does not wait for the agents", async ({ page }) => {
    await openBuilt(page);
    const link = page.getByRole("link", { name: en.portfolioMaster.links[0].label });
    await link.evaluate((el) => el.focus({ preventScroll: true }));
    await expect(page.locator('#portfoliomaster [data-block="links"]')).not.toHaveAttribute("data-waiting", /.*/);
  });

  test("the parts of PortfolioMaster take turns until one is picked", async ({ page }) => {
    await openBuilt(page);
    const { parts, partsLabel } = en.portfolioMaster;
    const group = page.getByRole("group", { name: partsLabel });
    await group.evaluate((el) => el.closest("section")!.scrollIntoView({ behavior: "instant" }));
    await expect(page.getByText(parts[1].description)).toBeVisible({ timeout: 6_000 });

    await group.getByRole("button", { name: parts[4].name }).click();
    await page.mouse.move(0, 0);
    await page.locator("body").evaluate(() => (document.activeElement as HTMLElement).blur());
    await page.waitForTimeout(3_500);
    await expect(page.getByText(parts[4].description)).toBeVisible();
  });
});

test("with reduced motion no section waits", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: en.swarm.watch, exact: true })).toBeVisible();
  await expect(waiting(page)).toHaveCount(0);
});
