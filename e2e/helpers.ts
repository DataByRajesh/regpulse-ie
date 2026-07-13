import { expect, type Page } from "@playwright/test";

export async function signIn(page: Page, name = "Roisin Admin") {
  await page.context().clearCookies();
  await page.goto("/login");
  await page.getByRole("button", { name: new RegExp(name) }).click();
  await page.waitForURL("**/dashboard");
  await expect(page.getByText(name)).toBeVisible();
}