import { test as base, expect } from "@playwright/test";
import { en } from "../content/en";
import { es } from "../content/es";

export const PAGES = [
  { path: "/", content: en },
  { path: "/es", content: es },
];

/** Every test also fails if the page logs an error. */
export const test = base.extend<{ noConsoleErrors: void }>({
  noConsoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };
