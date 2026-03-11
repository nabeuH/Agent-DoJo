import { test, expect } from "./fixtures";

test.describe("Task Board Page", () => {
  test("page loads and shows Trello-style columns", async ({ page }) => {
    await page.goto("/task-board");

    await expect(page.getByRole("heading", { name: "Sprint planning across your projects" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Backlog" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "In Progress" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "On Hold" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Testing" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Done" })).toBeVisible();
  });

  test("cards can be edited", async ({ page }) => {
    await page.goto("/task-board");

    await page.getByRole("button", { name: "Edit Persist projects and tasks in SQLite" }).click();
    await page.getByLabel("Title").fill("Persist projects and tasks in SQLite v2");
    await page.getByRole("button", { name: "Save card" }).click();

    await expect(page.getByText("Persist projects and tasks in SQLite v2")).toBeVisible();
  });

  test("cards can be moved between columns", async ({ page }) => {
    await page.goto("/task-board");

    const doneColumn = page.getByTestId("task-column-done");
    await page.getByRole("button", { name: "Edit Persist projects and tasks in SQLite" }).click();
    await page.getByRole("combobox", { name: "Status" }).selectOption("done");
    await page.getByRole("button", { name: "Save card" }).click();

    await expect(doneColumn.getByText("Persist projects and tasks in SQLite")).toBeVisible();
  });

  test("new cards can be added", async ({ page }) => {
    await page.goto("/task-board");

    await page.getByRole("button", { name: "Add card" }).click();
    await page.getByLabel("Title").fill("Keyboard shortcuts for board actions");
    await page.getByRole("textbox", { name: "Project", exact: true }).fill("Agent Ops Dojo");
    await page.getByRole("textbox", { name: "Project slug" }).fill("agent-ops-dojo");
    await page.getByLabel("Description").fill("Add single-key shortcuts for opening the editor and archiving done cards.");
    await page.getByLabel("Tags").fill("UX, keyboard");
    await page.getByRole("button", { name: "Save card" }).click();

    await expect(page.getByText("Keyboard shortcuts for board actions")).toBeVisible();
  });
});
