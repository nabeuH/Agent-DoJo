import { test, expect } from "./fixtures";

test.describe("Lessons Page", () => {
  test("page loads and shows heading", async ({ page }) => {
    await page.goto("/lessons");
    await expect(
      page.getByRole("heading", { name: "Learnings" })
    ).toBeVisible();
  });

  test("shows subtitle", async ({ page }) => {
    await page.goto("/lessons");
    await expect(
      page.getByText("Track mistakes and lessons learned across agents")
    ).toBeVisible();
  });

  test("Log Lesson button is visible", async ({ page }) => {
    await page.goto("/lessons");
    await expect(page.getByRole("button", { name: /Log Lesson/ })).toBeVisible();
  });

  test("clicking Log Lesson opens the form", async ({ page }) => {
    await page.goto("/lessons");
    await page.getByRole("button", { name: /Log Lesson/ }).click();

    // Form should be visible with its heading
    await expect(page.getByText("Log a New Lesson")).toBeVisible();

    // Form fields should be present
    const form = page.locator("form");
    await expect(form.getByText("Agent", { exact: true })).toBeVisible();
    await expect(form.getByText("Category", { exact: true })).toBeVisible();
    await expect(form.getByText("Severity", { exact: true })).toBeVisible();
    await expect(page.getByPlaceholder("What went wrong...")).toBeVisible();
    await expect(page.getByPlaceholder("What should be done differently...")).toBeVisible();
    await expect(page.getByPlaceholder("The prompt that led to the mistake...")).toBeVisible();
    await expect(page.getByPlaceholder("The response that was incorrect...")).toBeVisible();
    await expect(page.getByPlaceholder("Link to a session...")).toBeVisible();
  });

  test("Cancel button closes the form", async ({ page }) => {
    await page.goto("/lessons");
    await page.getByRole("button", { name: /Log Lesson/ }).click();
    await expect(page.getByText("Log a New Lesson")).toBeVisible();

    await page.getByRole("button", { name: /Cancel/ }).click();
    await expect(page.getByText("Log a New Lesson")).not.toBeVisible();
  });

  test("submitting a lesson via the form adds it to the list", async ({ page }) => {
    await page.goto("/lessons");

    // Open the form
    await page.getByRole("button", { name: /Log Lesson/ }).click();
    await expect(page.getByText("Log a New Lesson")).toBeVisible();

    const uniqueDesc = `E2E form test lesson ${Date.now()}`;
    const uniqueLesson = `E2E form test lesson detail ${Date.now()}`;

    // Fill in the form
    await page.getByPlaceholder("What went wrong...").fill(uniqueDesc);
    await page.getByPlaceholder("What should be done differently...").fill(uniqueLesson);

    // Submit
    await page.getByRole("button", { name: /Save Lesson/ }).click();

    // Wait for the form to close and the lesson to appear in the list
    await expect(page.getByText("Log a New Lesson")).not.toBeVisible({ timeout: 5000 });
    await expect(page.getByText(uniqueDesc).first()).toBeVisible({ timeout: 10000 });
  });

  test("submitting a lesson with prompt and response context", async ({ page }) => {
    await page.goto("/lessons");

    await page.getByRole("button", { name: /Log Lesson/ }).click();

    const uniqueDesc = `E2E context lesson ${Date.now()}`;
    const uniqueLesson = `E2E context lesson detail ${Date.now()}`;
    const promptText = "Build the feature without tests";
    const responseText = "Here is the code without any tests...";

    await page.getByPlaceholder("What went wrong...").fill(uniqueDesc);
    await page.getByPlaceholder("What should be done differently...").fill(uniqueLesson);
    await page.getByPlaceholder("The prompt that led to the mistake...").fill(promptText);
    await page.getByPlaceholder("The response that was incorrect...").fill(responseText);

    await page.getByRole("button", { name: /Save Lesson/ }).click();

    await expect(page.getByText("Log a New Lesson")).not.toBeVisible({ timeout: 5000 });
    await expect(page.getByText(uniqueDesc).first()).toBeVisible({ timeout: 10000 });

    // Expand to see the context
    await page.getByText(uniqueDesc).first().click();
    await expect(page.getByText("Prompt / Response Context")).toBeVisible();
    await expect(page.getByText(promptText)).toBeVisible();
    await expect(page.getByText(responseText)).toBeVisible();
  });

  test("shows stats summary after seeding lessons", async ({
    page,
    seedLesson,
  }) => {
    await seedLesson({ severity: "high", description: "Stats test lesson" });

    await page.goto("/lessons");
    // Stats should show Total card
    await expect(page.getByText("Total").first()).toBeVisible({ timeout: 10000 });
  });

  test("shows seeded lessons in the list", async ({
    page,
    seedLesson,
  }) => {
    await seedLesson({
      agent: "frontend",
      category: "style",
      severity: "low",
      description: "E2E seeded lesson for list test",
      lesson: "E2E seeded lesson detail for list test",
    });

    await page.goto("/lessons");
    await expect(page.getByText("E2E seeded lesson for list test").first()).toBeVisible({
      timeout: 10000,
    });
  });

  test("clicking a lesson entry expands it to show details", async ({
    page,
    seedLesson,
  }) => {
    const uniqueDesc = `E2E expandable lesson ${Date.now()}`;
    const uniqueLesson = `E2E expandable lesson detail ${Date.now()}`;
    await seedLesson({
      description: uniqueDesc,
      lesson: uniqueLesson,
    });

    await page.goto("/lessons");
    await expect(page.getByText(uniqueDesc).first()).toBeVisible({ timeout: 10000 });

    // Click to expand
    await page.getByText(uniqueDesc).first().click();

    // Expanded section should show Lesson Learned label and content
    await expect(page.getByText("Lesson Learned").first()).toBeVisible();
    await expect(page.getByText(uniqueLesson, { exact: true })).toBeVisible();
  });

  test("clicking again collapses the expanded lesson", async ({
    page,
    seedLesson,
  }) => {
    const uniqueDesc = `E2E collapsible lesson ${Date.now()}`;
    const uniqueLesson = `E2E collapsible lesson detail ${Date.now()}`;
    await seedLesson({
      description: uniqueDesc,
      lesson: uniqueLesson,
    });

    await page.goto("/lessons");
    await expect(page.getByText(uniqueDesc).first()).toBeVisible({ timeout: 10000 });

    // Expand
    await page.getByText(uniqueDesc).first().click();
    await expect(page.getByText(uniqueLesson, { exact: true })).toBeVisible();

    // Collapse
    await page.getByRole("button", { name: new RegExp(uniqueDesc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
    await expect(page.getByText(uniqueLesson, { exact: true })).not.toBeVisible();
  });

  test("filter by agent works", async ({
    page,
    seedLesson,
  }) => {
    const uniqueDesc = `E2E tester agent lesson ${Date.now()}`;
    await seedLesson({
      agent: "tester",
      description: uniqueDesc,
      lesson: "E2E tester lesson",
    });

    await page.goto("/lessons");
    await expect(page.getByText(uniqueDesc).first()).toBeVisible({ timeout: 10000 });

    // Select the agent filter
    const agentFilter = page.locator("select").filter({ hasText: "All Agents" });
    await agentFilter.selectOption("tester");

    // The tester lesson should still be visible
    await expect(page.getByText(uniqueDesc).first()).toBeVisible();
  });

  test("deleting a lesson removes it from the UI and database", async ({
    page,
    request,
    seedLesson,
  }) => {
    const uniqueDesc = `E2E deletable lesson ${Date.now()}`;
    const created = await seedLesson({
      description: uniqueDesc,
      lesson: "E2E delete lesson detail",
    });

    const beforeResponse = await request.get("/api/lessons");
    expect(beforeResponse.ok()).toBeTruthy();
    const beforeBody = await beforeResponse.json() as { stats: { total: number } };

    await page.goto("/lessons");
    const description = page.getByText(uniqueDesc).first();
    await expect(description).toBeVisible({ timeout: 10000 });

    const card = description.locator("xpath=ancestor::div[@data-lesson-card='true'][1]");

    await description.click();
    await card.getByRole("button", { name: "Delete", exact: true }).click();

    await expect(card).toHaveCount(0, { timeout: 10000 });

    const response = await request.get("/api/lessons");
    expect(response.ok()).toBeTruthy();
    const body = await response.json() as {
      lessons: Array<{ id: number }>;
      stats: { total: number };
    };
    expect(body.lessons.some((lesson) => lesson.id === created.id)).toBeFalsy();
    expect(body.stats.total).toBe(Math.max(0, beforeBody.stats.total - 1));
  });

  test("page is accessible from header navigation", async ({ page }) => {
    await page.goto("/dashboard");
    await page.locator("nav").getByRole("link", { name: "Learnings" }).click();
    await expect(page).toHaveURL(/\/lessons/);
    await expect(
      page.getByRole("heading", { name: "Learnings" })
    ).toBeVisible();
  });

  test("old /mistakes URL redirects to /lessons", async ({ page }) => {
    await page.goto("/mistakes");
    await expect(page).toHaveURL(/\/lessons/);
  });
});
