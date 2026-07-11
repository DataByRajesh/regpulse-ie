import { test, expect } from "@playwright/test";

test("dashboard opens and metrics render", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Operational resilience dashboard" })).toBeVisible();
  await expect(page.getByText("Total obligations")).toBeVisible();
  await expect(page.getByText("18")).toBeVisible();
});

test("obligations filter and detail linked control navigation work", async ({ page }) => {
  await page.goto("/obligations");
  await page.getByLabel("Search").fill("incident");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("DORA-INC-01")).toBeVisible();
  await page.getByRole("link", { name: /DORA-INC-01/ }).click();
  await expect(page.getByRole("heading", { name: /DORA-INC-01/ })).toBeVisible();
  await page.getByRole("link", { name: /CTRL-INC-001/ }).click();
  await expect(page.getByRole("heading", { name: /CTRL-INC-001/ })).toBeVisible();
});

test("controls filter, detail and evidence requirements render", async ({ page }) => {
  await page.goto("/controls");
  await page.getByLabel("Search").fill("backup");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.getByText("CTRL-ICT-003")).toBeVisible();
  await page.getByRole("link", { name: /CTRL-ICT-003/ }).click();
  await expect(page.getByRole("heading", { name: /CTRL-ICT-003/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Evidence requirements" })).toBeVisible();
});

test("placeholder pages load without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  for (const route of ["/evidence", "/assessments", "/gaps", "/incidents", "/third-parties", "/reports", "/settings"]) {
    await page.goto(route);
    await expect(page.getByText("Read-only placeholder")).toBeVisible();
  }
  expect(errors).toEqual([]);
});
