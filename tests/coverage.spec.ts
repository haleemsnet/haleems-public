import { test, expect } from "@playwright/test";
test("map failure leaves directory usable", async ({ page }) => {
  await page.route("https://tiles.openfreemap.org/**", (r) => r.abort());
  await page.goto("/");
  await page.getByText("Load interactive map").click();
  await expect(page.getByText(/Map unavailable/)).toBeVisible({ timeout: 21000 });
  await expect(page.getByRole("searchbox")).toBeEnabled();
});
test("test-only places, filter, cluster, marker and directory", async ({ page }) => {
  test.skip(!process.env.MAP_FIXTURES, "Requires temporary sample dataset");
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text().slice(0, 140));
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const search = page.getByRole("searchbox");
  const status = page.getByLabel("Coverage status");
  const items = page.locator(".coverage li");
  await expect(items).toHaveCount(4);
  await search.fill("south");
  await expect(items).toHaveCount(1);
  await search.clear();
  for (const s of ["available", "deploying", "soon", "planned"]) {
    await status.selectOption(s);
    await expect(items).toHaveCount(1);
  }
  await status.selectOption("");
  await page.getByText("Load interactive map").click();
  await expect(page.getByRole("button", { name: "Locate me" })).toBeEnabled({ timeout: 22000 });
  const map = page.locator(".mapbox");
  await map.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
  const rect = await page.locator("canvas").boundingBox();
  if (!rect) throw Error("No canvas");
  const center = { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  await page.mouse.move(center.x, center.y);
  await expect(page.locator("canvas")).toHaveCSS("cursor", "pointer");
  await page.mouse.click(center.x, center.y);
  await page.waitForTimeout(900);
  await expect(page.locator(".panel")).toHaveCount(0);
  await status.selectOption("available");
  await map.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1200);
  await page.locator("canvas").click();
  await expect(page.locator(".panel")).toContainText("Sample North");
  await page.getByLabel("Close", { exact: true }).click();
  await status.selectOption("planned");
  await items.getByText("View on map").click();
  await expect(page.locator(".panel")).toContainText("Sample South");
  expect(errors).toEqual([]);
});
