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

  for (const id of ["work", "portfoliomaster", "hackathon", "how-i-work", "about"]) {
    test(`two agents build #${id} when the visitor arrives`, async ({ page }) => {
      await openBuilt(page);
      const section = page.locator(`#${id}`);
      await expect(waiting(page, `#${id}`)).not.toHaveCount(0);
      await section.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
      await expect(section.locator(".cursor").first()).toBeVisible();
      if (id === "hackathon") {
        // Its picture starts below the fold.
        await section.evaluate((el) => scrollBy({ top: el.clientHeight / 3, behavior: "instant" }));
      }
      await expect(waiting(page, `#${id}`)).toHaveCount(0);
      await expect(section.locator(".cursor")).toHaveCount(0);
    });
  }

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

test.describe("showpieces", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("a card of the cover grows into the picture of its section", async ({ page }) => {
    await openBuilt(page);
    await page.locator('[data-piece="tile-1"]').click();
    await expect(page).toHaveURL("/#portfoliomaster");
    await expect(page.locator("#portfoliomaster")).toBeInViewport({ ratio: 0.9 });
    await expect(waiting(page, "#portfoliomaster")).toHaveCount(0);
    // Nothing keeps the name of the transition, or the next one would fail.
    await expect(page.locator('[style*="view-transition-name"]')).toHaveCount(0);
    await page.goBack();
    await expect(page.locator("h1")).toBeInViewport();
  });

  test("the drawings and the picture end up complete", async ({ page }) => {
    await openBuilt(page);
    await page.locator("#portfoliomaster").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect(page.locator('#portfoliomaster [style*="--spread"]')).toHaveCount(1);
    await expect(page.locator('#portfoliomaster [style*="--spread"]')).toHaveCount(0);

    const picture = page.locator('#hackathon [data-block="picture"]');
    await picture.evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect(picture.locator("canvas")).toBeVisible();
    await expect(picture.locator("canvas")).toBeHidden();
    await expect(picture.locator("img")).toHaveCSS("opacity", "1");
  });

  test("changing the part does not interrupt the assembly of PortfolioMaster", async ({ page }) => {
    await openBuilt(page);
    await page.locator("#portfoliomaster").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
    await expect(page.locator('#portfoliomaster [style*="--spread"]')).toHaveCount(1);
    const removals = await page.locator('#portfoliomaster [data-block="picture"]').evaluate(async (block: HTMLElement) => {
      let count = 0;
      const { style } = block;
      const remove = style.removeProperty.bind(style);
      style.removeProperty = (name) => {
        if (name === "--spread" && style.getPropertyValue(name)) count++;
        return remove(name);
      };
      block.querySelectorAll<HTMLElement>(".ecosystem-part")[4].click();
      await new Promise((resolve) => setTimeout(resolve, 3_000));
      return count;
    });
    expect(removals).toBe(1);
  });

  test("PortfolioMaster answers to the mouse until a part is picked", async ({ page }) => {
    await openBuilt(page);
    const { parts, partsLabel } = en.portfolioMaster;
    const group = page.getByRole("group", { name: partsLabel });
    const part = (i: number) => group.getByRole("button", { name: parts[i].name });
    await group.evaluate((el) => el.closest("section")!.scrollIntoView({ behavior: "instant" }));
    await expect(page.locator('#portfoliomaster [style*="--spread"]')).toHaveCount(1);
    await expect(page.locator('#portfoliomaster [style*="--spread"]')).toHaveCount(0);

    // Next to the button is enough.
    const box = (await part(3).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y - 25, { steps: 4 });
    await expect(part(3)).toHaveAttribute("aria-pressed", "true");
    await expect.poll(async () => (await part(3).boundingBox())!.y).toBeLessThan(box.y - 2);

    await part(4).click();
    await part(3).hover();
    await page.waitForTimeout(500);
    await expect(part(4)).toHaveAttribute("aria-pressed", "true");
  });

  test("the agents wait at the end of the page and one helps with the links", async ({ page }) => {
    await openBuilt(page);
    await expect(page.locator("#contact .cursor")).toHaveCount(0);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(page.locator("#contact .cursor")).toHaveCount(7);
    await page.locator("#contact").getByRole("link", { name: "LinkedIn" }).hover();
    await expect(page.locator("#contact .cursor", { hasText: en.swarm.says.onIt })).toHaveCount(1);
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator("#contact .cursor")).toHaveCount(0);
  });

  test("the agents surround the pointer wherever it goes, also over the text", async ({ page }) => {
    await openBuilt(page);
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await expect(page.locator("#contact .cursor")).toHaveCount(7);
    const title = (await page.locator("#contact h2").boundingBox())!;
    const spots = [
      [title.x + title.width / 2, title.y + title.height / 2],
      [1050, 420],
    ];
    for (const [x, y] of spots) {
      await page.mouse.move(x, y, { steps: 5 });
      const farthest = () =>
        page.locator("#contact .cursor").evaluateAll(
          (cursors, [x, y]) =>
            Math.max(
              ...cursors.map((cursor) => {
                const box = cursor.getBoundingClientRect();
                return Math.hypot(box.left - x, box.top - y);
              }),
            ),
          [x, y],
        );
      await expect.poll(farthest, { timeout: 2_500 }).toBeLessThan(190);
    }
  });
});

test("with reduced motion no section waits", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: en.swarm.watch, exact: true })).toBeVisible();
  await expect(waiting(page)).toHaveCount(0);
});
