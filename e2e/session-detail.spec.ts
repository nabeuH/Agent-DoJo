import { test, expect } from "./fixtures";

test.describe("Session Detail Page", () => {
  test.describe.configure({ mode: "serial" });

  test("shows Session not found for non-existent session", async ({ page }) => {
    await page.goto("/sessions/nonexistent-session-id-12345", { waitUntil: "networkidle", timeout: 30000 });
    await expect(page.getByText("Session not found")).toBeVisible({ timeout: 30000 });
  });

  test("Back to dashboard button navigates to dashboard from not-found", async ({
    page,
  }) => {
    await page.goto("/sessions/nonexistent-session-id-12345", { waitUntil: "networkidle", timeout: 30000 });
    await expect(page.getByText("Session not found")).toBeVisible({ timeout: 30000 });
    await page.getByRole("button", { name: /Back to dashboard/ }).click();
    await expect(page).toHaveURL(/\/dashboard/);
  });

  test("shows session metadata after seeding", async ({
    page,
    seedSession,
  }) => {
    const session = await seedSession();

    await page.goto(`/sessions/${session.id}`, { waitUntil: "networkidle", timeout: 30000 });

    // Project name as heading
    await expect(page.getByRole("heading", { name: session.projectName })).toBeVisible({
      timeout: 30000,
    });

    // Status badge (rendered as "Active" capitalized)
    await expect(page.getByText("Active", { exact: true })).toBeVisible();

    // Session ID (first 12 chars)
    await expect(page.getByText(session.id.slice(0, 12), { exact: true }).first()).toBeVisible();

    // Directory
    await expect(page.getByText(session.cwd)).toBeVisible();

    // Metadata labels - use exact match to avoid matching partial text
    await expect(page.getByText("Session ID", { exact: true })).toBeVisible();
    await expect(page.getByText("Directory", { exact: true })).toBeVisible();
    await expect(page.getByText("Duration", { exact: true })).toBeVisible();
    await expect(page.getByText("Prompts", { exact: true })).toBeVisible();
    await expect(page.getByText("Started", { exact: true })).toBeVisible();
  });

  test("Back button is present on detail page", async ({
    page,
    seedSession,
  }) => {
    const session = await seedSession();

    await page.goto(`/sessions/${session.id}`, { waitUntil: "networkidle", timeout: 30000 });
    await expect(page.getByRole("heading", { name: session.projectName })).toBeVisible({
      timeout: 30000,
    });

    await expect(page.getByRole("button", { name: "Back" })).toBeVisible();
  });

  test("shows prompt timeline with seeded prompts", async ({
    page,
    seedSession,
    seedPrompt,
  }) => {
    const session = await seedSession();
    await seedPrompt({ sessionId: session.id, text: "First E2E prompt" });
    await seedPrompt({ sessionId: session.id, text: "Second E2E prompt" });

    await page.goto(`/sessions/${session.id}`, { waitUntil: "networkidle", timeout: 30000 });

    // Wait for the page to load
    await expect(page.getByRole("heading", { name: session.projectName })).toBeVisible({
      timeout: 30000,
    });

    // Prompt Timeline section heading
    await expect(page.getByRole("heading", { name: "Prompt timeline" })).toBeVisible();

    // Prompt text should be visible in the timeline
    await expect(page.getByText("First E2E prompt")).toBeVisible();
    await expect(page.getByText("Second E2E prompt")).toBeVisible();
  });

  test("shows Ended timestamp for closed sessions", async ({
    page,
    seedSession,
    endSession,
  }) => {
    const session = await seedSession();
    await endSession({ sessionId: session.id });

    await page.goto(`/sessions/${session.id}`, { waitUntil: "networkidle", timeout: 30000 });

    await expect(page.getByRole("heading", { name: session.projectName })).toBeVisible({
      timeout: 30000,
    });

    // Status should show Closed (capitalized)
    await expect(page.getByText("Closed", { exact: true })).toBeVisible();

    // Ended metadata label should be visible
    await expect(page.getByText("Ended", { exact: true })).toBeVisible();
  });

  test("prompts count reflects seeded data", async ({
    page,
    seedSession,
    seedPrompt,
  }) => {
    const session = await seedSession();
    await seedPrompt({ sessionId: session.id, text: "Prompt one" });
    await seedPrompt({ sessionId: session.id, text: "Prompt two" });
    await seedPrompt({ sessionId: session.id, text: "Prompt three" });

    await page.goto(`/sessions/${session.id}`, { waitUntil: "networkidle", timeout: 30000 });
    await expect(page.getByRole("heading", { name: session.projectName })).toBeVisible({
      timeout: 30000,
    });

    const promptsCard = page.locator("div").filter({ has: page.getByText("Prompts", { exact: true }) }).filter({ hasText: "3" }).first();
    await expect(promptsCard).toBeVisible();
  });
});
