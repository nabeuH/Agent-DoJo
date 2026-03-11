import { test, expect } from "./fixtures";

test.describe("Theme toggle", () => {
  test("toggle is visible on main pages", async ({ page }) => {
    const paths = ["/dashboard", "/archive", "/workflow", "/mistakes"];

    for (const path of paths) {
      await page.goto(path);
      await expect(
        page.getByRole("button", { name: /Switch to (light|dark) mode/ })
      ).toBeVisible();
    }
  });

  test("toggling theme updates and persists preference", async ({ page }) => {
    await page.goto("/dashboard");

    const html = page.locator("html");
    const toggle = page.getByRole("button", { name: /Switch to (light|dark) mode/ });

    const initialClass = (await html.getAttribute("class")) || "";
    const initialIsDark = initialClass.includes("dark");

    await toggle.click();

    // Allow time for DOM updates and transitions
    await page.waitForTimeout(300);

    const afterToggleClass = (await html.getAttribute("class")) || "";
    const afterToggleIsDark = afterToggleClass.includes("dark");

    expect(afterToggleIsDark).toBe(!initialIsDark);

    // Reload and ensure the theme choice persists
    await page.reload();
    const afterReloadClass = (await html.getAttribute("class")) || "";
    const afterReloadIsDark = afterReloadClass.includes("dark");

    expect(afterReloadIsDark).toBe(afterToggleIsDark);
  });
});

