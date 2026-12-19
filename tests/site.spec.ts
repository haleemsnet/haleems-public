import { test, expect } from "@playwright/test";
for (const width of [1440, 768, 375, 320])
  test("layout " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (e) => {
      if (e.type() === "error") errors.push(e.text());
    });
    await page.setViewportSize({ width, height: width === 1440 ? 910 : 844 });
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: "test-results/home-" + width + ".png" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    expect(
      await page
        .locator(".city .wave")
        .first()
        .evaluate((e) => getComputedStyle(e).animationName),
    ).toBe("none");
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip")).toBeFocused();
    if (width < 1151) {
      await page.getByRole("button", { name: "Menu" }).click();
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Menu" }).click();
    }
    await page.locator("header nav a").nth(1).click();
    await expect(page).toHaveURL(/#solutions$/);
    await page.locator("summary").first().focus();
    await page.keyboard.press("Enter");
    await expect(page.locator("details").first()).toHaveAttribute("open", "");
    await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.getByRole("button", { name: "Appearance" }).click();
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/light/);
    await page.getByRole("button", { name: "Appearance" }).click();
    await page.getByLabel("Language").selectOption("ha");
    await expect(page.locator("html")).toHaveAttribute("lang", "ha");
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "ha");
    await page.waitForTimeout(400);
    await page.screenshot({ path: "test-results/ha-" + width + ".png" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await page.getByLabel("Harshe").selectOption("en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    expect(errors).toEqual([]);
  });
test("static routes and links", async ({ page, request }) => {
  for (const base of ["/", "/ha/"]) {
    for (const slug of ["", "privacy/", "terms/", "acceptable-use/"]) {
      const r = await page.goto(base + slug);
      expect(r?.ok()).toBeTruthy();
      expect(await r?.text()).toContain("<h1");
      await expect(page.locator("h1")).toBeVisible();
      for (const src of await page
        .locator("img")
        .evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src)))
        expect((await request.get(src)).ok()).toBeTruthy();
    }
    await page.goto(base);
    for (const link of await page
      .locator("a")
      .evaluateAll((els) => els.map((e) => e.getAttribute("href") || ""))) {
      expect(link).toBeTruthy();
      if (link.includes("#")) expect(await page.locator("#" + link.split("#")[1]).count()).toBe(1);
      else if (link.startsWith("/")) expect((await request.get(link)).ok()).toBeTruthy();
    }
  }
});
test("interactive coverage", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 12, longitude: 8.52 });
  await page.goto("/");
  expect(await page.locator("canvas").count()).toBe(0);
  await page.getByRole("button", { name: "Load interactive map" }).click();
  await expect(page.locator("canvas")).toBeVisible({ timeout: 11000 });
  await page.getByRole("button", { name: "Locate me" }).click({ timeout: 23000 });
  await expect(page.locator(".maplibregl-marker")).toHaveCount(1);
  await page.getByLabel("Zoom in", { exact: true }).click();
  await page.getByLabel("Zoom out", { exact: true }).click();
  await page.getByLabel("Full screen", { exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByLabel("Reset view").click();
  await page.getByLabel("Coverage status").selectOption("planned");
  await page.getByRole("searchbox").fill("xyz");
  await expect(page.getByRole("status").last()).toBeVisible();
  await page.getByRole("button", { name: "Appearance" }).click();
  await expect(page.getByRole("button", { name: "Locate me" })).toBeEnabled({ timeout: 20000 });
  await page.evaluate(() =>
    Object.defineProperty(navigator, "geolocation", {
      value: { getCurrentPosition: (_: unknown, no: () => void) => no() },
    }),
  );
  await page.getByRole("button", { name: "Locate me" }).click();
  await expect(page.getByText(/Location unavailable/)).toBeVisible();
});
test("section actions, language-specific links and motion", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".city")).toHaveClass(/in-view/);
  expect(
    await page
      .locator(".packet")
      .first()
      .evaluate((n) => getComputedStyle(n).animationName),
  ).toBe("transmit");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const link of [".desktop", ".intro .btn", ".intro .link"]) {
    const cta = page.locator(link);
    const hash = await cta.getAttribute("href");
    await cta.click();
    expect(new URL(page.url()).hash).toEqual(hash?.slice(hash.indexOf("#")));
  }
  const steps = page.locator(".flow button");
  for (let i = 0; i < 5; i++) {
    await steps.nth(i).click();
    await expect(steps.nth(i)).toHaveAttribute("aria-pressed", "true");
  }
  await page.goto("/privacy/");
  await page.getByLabel("Language").selectOption("ha");
  await expect(page).toHaveURL(/\/ha\/privacy\/?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ha");
});
test("theme icon visible and contact channel is honest", async ({ page }) => {
  await page.setViewportSize({ width: 350, height: 760 });
  await page.goto("/");
  await expect(page.locator("button[aria-label=Appearance] svg")).toBeVisible();
  await expect(page.locator("#partner")).toContainText(/contact channels|Contact our team/);
  await expect(page.locator(".brand span img").first()).toHaveAttribute("alt", "Haleems Network");
  await page.setViewportSize({ width: 1160, height: 900 });
  await page.goto("/ha/");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(1160);
});
test("app walkthrough connects and loops automatically", async ({ page }) => {
  await page.goto("/");
  await page.locator(".phone").scrollIntoViewIfNeeded();
  await expect(page.locator(".access-demo .signin")).toHaveCSS("opacity", "1");
  await expect(page.locator(".access-demo .online")).toHaveCSS("opacity", "1", { timeout: 7500 });
  await expect(page.locator(".stage button")).toHaveCount(0);
  const hold = await page.locator(".sequence").evaluate((el) => {
    const fade = el.getAnimations()[0].effect as KeyframeEffect;
    const connected = el.querySelector(".online")!.getAnimations()[0].effect as KeyframeEffect;
    return (
      Number(fade.getTiming().duration) *
      (fade.getKeyframes()[1].computedOffset - connected.getKeyframes()[2].computedOffset)
    );
  });
  expect(hold).toBeCloseTo(1500, 0);
  await expect(page.locator(".access-demo .online")).toHaveCSS("opacity", "0", { timeout: 6000 });
  await expect(page.locator(".purchase-demo")).toHaveCSS("opacity", "1");
  await expect(page.locator(".plan-choice svg:last-child")).toHaveCSS("opacity", "1");
  await expect(page.locator(".purchase-demo .online")).toHaveCSS("opacity", "1");
  await expect(page.locator(".map-demo")).toHaveCSS("opacity", "1");
  await expect(page.locator(".mini-results")).toHaveCSS("opacity", "1", { timeout: 7500 });
  await expect(page.locator(".mini-results")).toContainText("350 m");
  await expect(page.locator(".mini-user")).toHaveCSS("background-color", "rgb(0, 129, 84)");
  await expect(page.locator(".mini-pin").first()).toHaveCSS("background-color", "rgb(16, 76, 228)");
  await expect(page.locator(".mini-pin").first()).toHaveCSS("animation-name", /hotspot-ring/);
  await expect(page.locator(".mini-streets")).toHaveCSS("transform", /matrix3d/);
  await expect(page.locator(".access-demo")).toHaveCSS("opacity", "1");
});
