import { expect, test } from "@playwright/test";
import { signIn } from "./helpers";

test.beforeEach(async ({ page }) => {
  await signIn(page);
});

test("Sprint 4 management reports expose deterministic exports", async ({ page }) => {
  await page.goto("/reports");

  await expect(page.getByRole("heading", { name: "Management report pack" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Open gap report" })).toBeVisible();
  await expect(page.getByRole("link", { name: "CSV export" }).first()).toBeVisible();

  const response = await page.request.get("/reports/export?report=open-gaps&format=csv");
  expect(response.ok()).toBeTruthy();
  const body = await response.text();
  expect(body).toContain("Gap reference");
  expect(body).toContain("Closure state");
});
