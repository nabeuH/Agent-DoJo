import { test, expect } from "./fixtures";

test.describe("Projects Pages", () => {
  test("projects index loads and shows the Agent Ops Dojo project", async ({ page }) => {
    await page.goto("/projects");

    await expect(page.getByRole("heading", { name: "Active projects and their current state" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Agent Ops Dojo" })).toBeVisible();
  });

  test("opening a project from the index shows the project detail page", async ({ page }) => {
    await page.goto("/projects");

    await expect(page.getByRole("link", { name: /Agent Ops Dojo/ }).first()).toHaveAttribute(
      "href",
      "/projects/agent-ops-dojo"
    );
    await page.goto("/projects/agent-ops-dojo");

    await expect(page).toHaveURL(/\/projects\/agent-ops-dojo/);
    await expect(page.getByText("Turning the dashboard into an operating system")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Current backlog" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Next Up" })).toBeVisible();
  });

  test("project detail can return to the projects index", async ({ page }) => {
    await page.goto("/projects/agent-ops-dojo");

    await expect(page.getByRole("heading", { name: "Agent Ops Dojo" })).toBeVisible();
    await expect(page.getByRole("link", { name: "All projects" })).toHaveAttribute("href", "/projects");
    await page.goto("/projects");
    await expect(page).toHaveURL(/\/projects$/);
  });
});
