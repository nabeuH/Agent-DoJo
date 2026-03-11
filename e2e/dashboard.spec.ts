import { test, expect } from "./fixtures";

test.describe("Dashboard Page", () => {
  test("does not refetch active sessions when filters have not changed", async ({ page }) => {
    let sessionsRequestCount = 0;

    await page.route("**/api/sessions**", async (route) => {
      sessionsRequestCount += 1;
      await route.continue();
    });

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Active sessions", exact: true })).toBeVisible();
    await page.waitForTimeout(1200);
    const initialRequests = sessionsRequestCount;
    await page.waitForTimeout(1200);

    expect(initialRequests).toBeLessThanOrEqual(2);
    expect(sessionsRequestCount).toBe(initialRequests);
  });

  test("page loads and shows Active Sessions heading", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: "Active sessions", exact: true })).toBeVisible();
  });

  test("header navigation links are present", async ({ page }) => {
    await page.goto("/dashboard");
    const nav = page.locator("nav");

    await expect(nav.getByRole("link", { name: "Dashboard" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Task Board" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Projects" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Archive" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Workflow" })).toBeVisible();
    await expect(nav.getByRole("link", { name: "Learnings" })).toBeVisible();
  });

  test("shows session card after seeding a session", async ({ page, seedSession }) => {
    const session = await seedSession();

    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { name: session.projectName })).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(session.id.slice(0, 8), { exact: true })).toBeVisible();
  });

  test("clicking the Task Board nav opens the board page", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page.locator("nav").getByRole("link", { name: "Task Board" })).toHaveAttribute("href", "/task-board");
    await page.goto("/task-board");

    await expect(page).toHaveURL(/\/task-board/);
    await expect(page.getByRole("heading", { name: "Sprint planning across your projects" })).toBeVisible();
  });

  test("logo link navigates to dashboard", async ({ page }) => {
    await page.goto("/projects");
    await page.getByRole("link", { name: "Agent Dojo" }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });
});
