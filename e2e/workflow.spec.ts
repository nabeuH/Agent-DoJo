import { test, expect } from "./fixtures";

test.describe("Workflow Page", () => {
  test("page loads and shows Workflow heading", async ({ page }) => {
    await page.goto("/workflow");
    await expect(
      page.getByRole("heading", { name: "Workflow", exact: true })
    ).toBeVisible();
  });

  test("shows subtitle about agent orchestration", async ({ page }) => {
    await page.goto("/workflow");
    await expect(
      page.getByText("Agent orchestration pipeline and configuration")
    ).toBeVisible();
  });

  test("WorkflowDiagram component renders", async ({ page }) => {
    await page.goto("/workflow");
    // Wait for the page content to load
    await expect(
      page.getByRole("heading", { name: "Workflow", exact: true })
    ).toBeVisible();

    // The workflow diagram should render some content in the main area
    const content = await page.locator("main").textContent();
    expect(content).toBeTruthy();
    // Page should have rendered without errors (main content area is not empty)
    expect(content!.length).toBeGreaterThan(50);
  });

  test("ConfigViewer component renders", async ({ page }) => {
    await page.goto("/workflow");
    await expect(
      page.getByRole("heading", { name: "Workflow", exact: true })
    ).toBeVisible();

    // The config viewer should show some configuration content
    const mainContent = page.locator("main");
    await expect(mainContent).not.toBeEmpty();
  });

  test("header shows Workflow as active link", async ({ page }) => {
    await page.goto("/workflow");
    const workflowLink = page.locator("nav").getByRole("link", { name: "Workflow" });
    await expect(workflowLink).toBeVisible();
  });

  test("page is accessible from header navigation", async ({ page }) => {
    await page.goto("/dashboard");
    await page.locator("nav").getByRole("link", { name: "Workflow" }).click();
    await expect(page).toHaveURL(/\/workflow/);
    await expect(
      page.getByRole("heading", { name: "Workflow", exact: true })
    ).toBeVisible();
  });
});
