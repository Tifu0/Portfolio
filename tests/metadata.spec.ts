import { expect, PAGES, test } from "./fixtures";

for (const { path, content } of PAGES) {
  test(`${path} has its own image and texts for sharing`, async ({ page, request }) => {
    await page.goto(path);
    const meta = (key: string) => page.locator(`meta[property="${key}"], meta[name="${key}"]`).first();
    await expect(meta("og:title")).toHaveAttribute("content", content.meta.title);
    await expect(meta("description")).toHaveAttribute("content", content.meta.description);
    await expect(meta("og:image:alt")).toHaveAttribute("content", /.+/);

    const image = new URL((await meta("og:image").getAttribute("content"))!);
    const response = await request.get(image.pathname + image.search);
    expect(response.headers()["content-type"]).toBe("image/jpeg");
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(3);
  });
}

test("search engines find both languages", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<loc>/g)).toHaveLength(2);
  expect(await (await request.get("/robots.txt")).text()).toContain("/sitemap.xml");
});

test("every page carries the security headers", async ({ request }) => {
  for (const path of ["/", "/es", "/nothing-here"]) {
    const headers = (await request.get(path)).headers();
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(headers["x-powered-by"]).toBeUndefined();
  }
});

test.describe("an unknown address", () => {
  test("leads back to the portfolio", async ({ request }) => {
    const response = await request.get("/nothing-here");
    expect(response.status()).toBe(404);
    const html = await response.text();
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/es"');
    expect(html).not.toContain("data-build");
  });
});
