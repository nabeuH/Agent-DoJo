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
    const initialColorScheme = await html.evaluate((node) => getComputedStyle(node).colorScheme);

    await toggle.click();

    // Allow time for DOM updates and transitions
    await page.waitForTimeout(300);

    const afterToggleClass = (await html.getAttribute("class")) || "";
    const afterToggleIsDark = afterToggleClass.includes("dark");
    const afterToggleColorScheme = await html.evaluate((node) => getComputedStyle(node).colorScheme);

    expect(afterToggleIsDark).toBe(!initialIsDark);
    expect(afterToggleColorScheme).toBe(afterToggleIsDark ? "dark" : "light");
    expect(afterToggleColorScheme).not.toBe(initialColorScheme);

    // Reload and ensure the theme choice persists
    await page.reload();
    const afterReloadClass = (await html.getAttribute("class")) || "";
    const afterReloadIsDark = afterReloadClass.includes("dark");
    const afterReloadColorScheme = await html.evaluate((node) => getComputedStyle(node).colorScheme);

    expect(afterReloadIsDark).toBe(afterToggleIsDark);
    expect(afterReloadColorScheme).toBe(afterToggleColorScheme);
  });
});
