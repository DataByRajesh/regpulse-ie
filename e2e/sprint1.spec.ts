import { test, expect } from "@playwright/test";
import { signIn } from "./helpers";

test.beforeEach(async ({ page }) => { await signIn(page); });

test("dashboard opens and Sprint 2 metrics render", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page.getByRole("heading", { name: "Operational resilience dashboard" })).toBeVisible();
  await expect(page.getByText("Open evidence")).toBeVisible();
  await expect(page.getByText("Awaiting approval")).toBeVisible();
});

test("evidence reject, resubmit and approve journey", async ({ page }) => {
  await page.goto("/evidence/evreq-005");
  await expect(page.getByRole("heading", { name: "EVREQ-SUBMITTED" })).toBeVisible();
  await page.getByRole("button", { name: /Start review/ }).click();
  await expect(page.getByRole("button", { name: "Reject with feedback" })).toBeVisible();
  await page.getByRole("button", { name: "Reject with feedback" }).click();
  await expect(page.getByText("Rejected").first()).toBeVisible();
  await page.getByLabel("Evidence title").fill("Improved backup evidence");
  await page.getByLabel("Evidence description").fill("Restoration test result with owner sign-off");
  await page.getByLabel("Source reference").fill("TICKET-RESUBMIT-001");
  await page.getByRole("button", { name: "Submit evidence metadata" }).click();
  await expect(page.getByText("Submitted").first()).toBeVisible();
  await signIn(page, "Sadhbh Kelly");
  await page.goto("/evidence/evreq-005");
  await page.getByRole("button", { name: /Start review/ }).click();
  await page.getByRole("button", { name: "Approve evidence" }).click();
  await expect(page.getByText("Approved").first()).toBeVisible();
  await expect(page.getByText("Audit timeline")).toBeVisible();
});

test("control detail creates requests and starts assessments", async ({ page }) => {
  await page.goto("/controls/ctl-003");
  await expect(page.getByText("Evidence requirements and requests")).toBeVisible();
  await page.getByRole("button", { name: "Create request" }).click();
  await expect(page.getByRole("heading", { name: /EVREQ-/ })).toBeVisible();
  await page.goto("/controls/ctl-003");
  await page.getByRole("button", { name: "Start assessment" }).click();
  await expect(page.getByRole("heading", { name: /ASSESS-/ })).toBeVisible();
});

test("assessment submit and approve journey", async ({ page }) => {
  await page.goto("/assessments/ass-020");
  await expect(page.getByRole("heading", { name: "ASS-DRAFT-020" })).toBeVisible();
  await page.getByRole("button", { name: "Submit assessment" }).click();
  await expect(page.getByText("Awaiting approval").first()).toBeVisible();
  await signIn(page, "Sadhbh Kelly");
  await page.goto("/assessments/ass-020");
  await page.getByRole("button", { name: /Approve assessment/ }).click();
  await expect(page.getByText("Approved").first()).toBeVisible();
  await expect(page.getByText("Audit timeline")).toBeVisible();
});

test("queues filter correctly", async ({ page }) => {
  await page.goto("/evidence?health=OVERDUE");
  await expect(page.getByText("EVREQ-OVERDUE")).toBeVisible();
  await page.goto("/assessments?status=SUBMITTED");
  await expect(page.getByText("ASS-SUBMITTED-021")).toBeVisible();
});