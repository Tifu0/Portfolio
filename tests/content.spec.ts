import { expect, PAGES, test } from "./fixtures";

for (const { path, content } of PAGES) {
  test.describe(path, () => {
    test("shows every section in its language", async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", content.locale);
      await expect(page).toHaveTitle(content.meta.title);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText("German Arrebola");
      await expect(page.getByText(content.hero.lead, { exact: true })).toBeVisible();
      await expect(page.getByRole("heading", { level: 2 })).toHaveText([
        content.aiFromScratch.title,
        content.portfolioMaster.title,
        content.almenara.title,
        content.about.title,
        content.contact.title,
      ]);
    });

    test("links to the other language", async ({ page }) => {
      await page.goto(path);
      await page.getByRole("link", { name: content.otherLanguage.label }).click();
      await expect(page).toHaveURL(content.otherLanguage.href);
      await expect(page.locator("html")).toHaveAttribute("lang", content.otherLanguage.locale);
    });

    test("does not publish a phone number", async ({ request }) => {
      const html = await (await request.get(path)).text();
      expect(html).not.toContain("tel:");
      expect(html).not.toMatch(/(\+|00)34|\b[67]\d{2}[ .-]?\d{3}[ .-]?\d{3}\b/);
    });

    test("only the links to other sites open in another tab", async ({ page }) => {
      await page.goto(path);
      const links = await page.locator("a").evaluateAll((all) =>
        (all as HTMLAnchorElement[]).map(({ href, target }) => ({
          href,
          external: href.startsWith("http") && new URL(href).origin !== location.origin,
          newTab: target === "_blank",
        })),
      );
      expect(links.filter(({ external }) => external)).toHaveLength(6);
      expect(links.filter(({ external, newTab }) => external !== newTab)).toEqual([]);
    });

    test("every internal link has a target", async ({ page }) => {
      await page.goto(path);
      const missing = await page
        .locator('a[href^="#"]')
        .evaluateAll((links) =>
          links
            .map((link) => link.getAttribute("href")!)
            .filter((href) => !document.getElementById(href.slice(1))),
        );
      expect(missing).toEqual([]);
    });
  });
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page is complete and hides the controls that need it", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 2 })).toHaveCount(5);
    await expect(page.getByText(PAGES[0].content.about.summary)).toBeVisible();
    await expect(page.getByRole("button", { name: "Light" })).toBeHidden();
  });
});
