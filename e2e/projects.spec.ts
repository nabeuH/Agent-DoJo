import { test, expect } from "./fixtures";

test.describe("Projects Pages", () => {
  test("projects index loads and shows multiple projects", async ({ page }) => {
    await page.goto("/projects");

    await expect(page.getByRole("heading", { name: "Active projects and their current state" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Agents Dashboard" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Portfolio Rebuild" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Prompt Lab" })).toBeVisible();
  });

  test("opening a project from the index shows the project detail page", async ({ page }) => {
    await page.goto("/projects");

    await expect(page.getByRole("link", { name: /Portfolio Rebuild/ }).first()).toHaveAttribute(
      "href",
      "/projects/portfolio-rebuild"
    );
    await page.goto("/projects/portfolio-rebuild");

    await expect(page).toHaveURL(/\/projects\/portfolio-rebuild/);
    await expect(page.getByText("Clarifying narrative and interaction design")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Current backlog" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Content Pass" })).toBeVisible();
  });

  test("project detail can return to the projects index", async ({ page }) => {
    await page.goto("/projects/prompt-lab");

    await expect(page.getByRole("heading", { name: "Prompt Lab" })).toBeVisible();
    await expect(page.getByRole("link", { name: "All projects" })).toHaveAttribute("href", "/projects");
    await page.goto("/projects");
    await expect(page).toHaveURL(/\/projects$/);
  });
});
