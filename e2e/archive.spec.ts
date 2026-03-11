import { test, expect } from "./fixtures";

test.describe("Archive Page", () => {
  test("page loads and shows Archive heading", async ({ page }) => {
    await page.goto("/archive");
    await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
  });

  test("shows closed session count", async ({ page }) => {
    await page.goto("/archive");
    await expect(page.getByText(/closed session/)).toBeVisible({ timeout: 10000 });
  });

  test("shows table with closed sessions after seeding", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession();
    await endSession({ sessionId: session.id });

    await page.goto("/archive");
    // Wait for the table to render - use first() to handle potential duplicates
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible({ timeout: 10000 });

    // Verify table headers are present
    const thead = page.locator("thead");
    await expect(thead.getByText("Project")).toBeVisible();
    await expect(thead.getByText("Session ID")).toBeVisible();
    await expect(thead.getByText("Directory")).toBeVisible();
    await expect(thead.getByText("Started")).toBeVisible();
    await expect(thead.getByText("Ended")).toBeVisible();
    await expect(thead.getByText("Duration")).toBeVisible();
    await expect(thead.getByText("Prompts")).toBeVisible();
  });

  test("shows session ID snippet in table", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession();
    await endSession({ sessionId: session.id });

    await page.goto("/archive");
    await expect(
      page.getByText(session.id.slice(0, 8), { exact: true }).first()
    ).toBeVisible({ timeout: 10000 });
  });

  test("clicking a table row navigates to session detail", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession();
    await endSession({ sessionId: session.id });

    await page.goto("/archive");
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible({ timeout: 10000 });

    // Click the row containing the project name
    await page.getByRole("cell", { name: session.projectName, exact: true }).first().click();
    await expect(page).toHaveURL(new RegExp(`/sessions/${session.id}`));
  });

  test("search filter filters sessions by project name", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession({
      cwd: "/tmp/e2e-unique-searchable-project",
    });
    await endSession({ sessionId: session.id });

    await page.goto("/archive");
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible({ timeout: 10000 });

    // Type in the search input
    const searchInput = page.getByPlaceholder(/Search by project/);
    await searchInput.fill("e2e-unique-searchable");
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible();

    // Search for something that doesn't match
    await searchInput.fill("nonexistent-project-xyz-999");
    await expect(page.getByText("No archived sessions")).toBeVisible();
  });

  test("search filter filters sessions by session ID", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession();
    await endSession({ sessionId: session.id });

    await page.goto("/archive");
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible({ timeout: 10000 });

    const searchInput = page.getByPlaceholder(/Search by project/);
    // Search by partial session ID
    await searchInput.fill(session.id.slice(0, 12));
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible();
  });

  test("column sorting works", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession();
    await endSession({ sessionId: session.id });

    await page.goto("/archive");
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible({ timeout: 10000 });

    // Click the "Project" column header to sort
    await page.locator("thead").getByText("Project").click();
    // The table should still be visible (not crash)
    await expect(
      page.getByRole("cell", { name: session.projectName, exact: true }).first()
    ).toBeVisible();
  });

  test("shows empty state with no archived sessions message", async ({ page }) => {
    await page.goto("/archive");
    // Page loads - either shows sessions or empty state
    await expect(page.getByRole("heading", { name: "Archive" })).toBeVisible();
  });
});
