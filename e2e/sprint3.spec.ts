import { test, expect } from "@playwright/test";
import { signIn } from "./helpers";

test.beforeEach(async ({ page }) => { await signIn(page); });

test("Sprint 3 gap closure review journey renders", async ({ page }) => {
  await page.goto("/gaps");
  await expect(page.getByRole("heading", { name: "Gap and remediation queue" })).toBeVisible();
  await page.getByRole("link", { name: /GAP-005/ }).click();
  await expect(page.getByRole("heading", { name: /GAP-005/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Independent review" })).toBeVisible();
  await page.getByRole("button", { name: "Reject closure" }).click();
  await expect(page.getByText("In progress").first()).toBeVisible();
});

test("Sprint 3 incident lifecycle surfaces root cause and closure controls", async ({ page }) => {
  await page.goto("/incidents");
  await expect(page.getByRole("heading", { name: "ICT incident register" })).toBeVisible();
  await page.getByRole("link", { name: /INC-004/ }).click();
  await expect(page.getByRole("heading", { name: /INC-004/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Root cause and internal reporting assessment" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Create gap from incident" })).toBeVisible();
});

test("Sprint 3 third-party service highlights missing exit-plan risk", async ({ page }) => {
  await page.goto("/third-parties");
  await expect(page.getByRole("heading", { name: "ICT third-party risk register" })).toBeVisible();
  await page.getByText("TPS-004").click();
  await expect(page.getByText("Action required").first()).toBeVisible();
  await expect(page.getByText("Create gap from service risk")).toBeVisible();
});

test("Sprint 3 dashboard metrics render", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByText("High/critical gaps")).toBeVisible();
  await expect(page.getByText("Open ICT incidents")).toBeVisible();
  await expect(page.getByText("Critical third parties")).toBeVisible();
});
