import { test as plainTest, type Page } from "@playwright/test";
import { en } from "../content/en";
import { expect, test } from "./fixtures";

const { swarm } = en;
const BUILD_TIMEOUT = 30_000;

const html = (page: Page) => page.locator("html");
const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

async function expectBuilding(page: Page) {
  await expect(html(page)).toHaveAttribute("data-build", "running");
  await expect(button(page, swarm.skip)).toBeVisible();
}

/** The finished cover, with nothing left behind by the agents. */
async function expectFinished(page: Page, timeout = 5_000) {
  await expect(html(page)).not.toHaveAttribute("data-build", /.*/, { timeout });
  await expect(page.locator("header .swarm-layers > *")).toHaveCount(0);
  await expect(page.locator("header .raw")).toBeHidden();
  await expect(button(page, swarm.again)).toBeVisible();
  const leftovers = await page.evaluate(() =>
    [document.documentElement, ...document.querySelectorAll("[data-piece]")]
      .filter((el) => el.getAttribute("style") || el.classList.contains("wire"))
      .map((el) => el.outerHTML.slice(0, 200)),
  );
  expect(leftovers).toEqual([]);
}

test.describe("with motion", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test.setTimeout(60_000);

  test("the agents build the cover on arrival and on reload", async ({ page }) => {
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-build", "running");
    await expect(page.locator(".raw")).toBeVisible();
    await expect(page.locator(".about-card.held")).toHaveCount(1, { timeout: BUILD_TIMEOUT });
    await expectFinished(page, BUILD_TIMEOUT);
    await expect(page.locator("header")).not.toContainText(en.about.summary);

    await page.evaluate(() => scrollTo({ top: 1500, behavior: "instant" }));
    await page.reload();
    await expectBuilding(page);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });

  test("it can be skipped, repeated and repainted", async ({ page }) => {
    await page.goto("/");
    await button(page, swarm.send).click();
    await button(page, swarm.skip).click();
    await expectFinished(page);

    await button(page, swarm.again).click();
    await expectBuilding(page);
    await button(page, swarm.skip).click();
    await expectFinished(page);

    await button(page, "Light").click();
    await expect(page.locator(".cursor")).toHaveCount(4);
    await expect(html(page)).toHaveAttribute("data-theme", "light");
    await expect(page.locator(".cursor")).toHaveCount(0);
    await expectFinished(page);
  });

  test("scrolling does not stop it or move the cursors out of the cover", async ({ page }) => {
    await page.goto("/");
    await expectBuilding(page);
    await expect(page.locator("header .cursor")).toHaveCount(8);
    for (const distance of [150, 300, 1200]) {
      await page.mouse.wheel(0, distance);
      await page.waitForTimeout(500);
      const strays = await page.evaluate(() => {
        const cover = document.querySelector("header")!.getBoundingClientRect();
        return [...document.querySelectorAll("header .cursor")].filter(
          (cursor) => cursor.getBoundingClientRect().top > cover.bottom + cover.height * 0.15,
        ).length;
      });
      expect(strays).toBe(0);
      await expect(html(page)).toHaveAttribute("data-build", "running");
    }
    expect(await page.evaluate(() => scrollY)).toBeGreaterThan(1000);
    await expectFinished(page, BUILD_TIMEOUT);
  });

  test("moving into the cover with the keyboard finishes it", async ({ page }) => {
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-build", "running");
    await page.keyboard.press("Tab");
    await expectFinished(page);
    await expect(page.getByRole("link", { name: en.nav.projects, exact: true })).toBeFocused();
  });

  test("resizing the window while it is built leaves the finished cover", async ({ page }) => {
    await page.goto("/");
    await expectBuilding(page);
    await page.setViewportSize({ width: 900, height: 700 });
    await expectFinished(page);
  });

  test("changing the language or opening a section does not build it again", async ({ page }) => {
    await page.goto("/#about");
    await expectFinished(page);
    await page.getByRole("link", { name: "Español" }).click();
    await expect(html(page)).toHaveAttribute("lang", "es");
    await expect(html(page)).not.toHaveAttribute("data-build", /.*/);
  });

  test("opening the other language in a new tab does not stop the next construction", async ({ page }) => {
    await page.goto("/#about");
    await expectFinished(page);
    // The browser opens the tab, so what matters here is how the page treats the click.
    const cancelled = page.evaluate(
      () => new Promise<boolean>((resolve) => addEventListener("click", (event) => resolve(event.defaultPrevented), { once: true })),
    );
    await page.getByRole("link", { name: "Español" }).click({ modifiers: ["ControlOrMeta"] });
    expect(await cancelled).toBe(false);
    await page.goto("/?again");
    await expectBuilding(page);
  });

  // The blocked scripts log errors, so this one does not use the shared fixture.
  plainTest("the finished page shows if the scripts never arrive", async ({ page }) => {
    await page.route("**/*.js*", (route) => route.abort());
    await page.goto("/");
    await expect(html(page)).toHaveAttribute("data-build", "pending");
    await expect(html(page)).not.toHaveAttribute("data-build", /.*/, { timeout: 8_000 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("opacity", "1");
  });
});

test("with reduced motion the page is finished, and a button builds it", async ({ page }) => {
  await page.goto("/");
  await expect(html(page)).not.toHaveAttribute("data-build", /.*/);
  await button(page, "Light").click();
  await expect(html(page)).toHaveAttribute("data-theme", "light");
  await expect(page.locator(".cursor")).toHaveCount(0);

  await button(page, swarm.watch).click();
  await expectBuilding(page);
  await page.reload();
  await expectBuilding(page);
  await button(page, swarm.skip).click();
  await expectFinished(page);
});
