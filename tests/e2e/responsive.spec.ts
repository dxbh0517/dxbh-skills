import { expect, test } from "@playwright/test";

const PAGES = [
  "/",
  "/skills",
  "/skills/signalbox",
  "/skills/design-pass/files/references/routing.md",
  "/skills/ship/files/scripts/detect.py",
  "/try",
  "/docs/conventions",
  "/nope",
];

test.describe("responsive", () => {
  for (const width of [320, 390, 768, 1024]) {
    test(`no horizontal page overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      for (const path of PAGES) {
        await page.goto(path);
        const [scrollWidth, innerWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
        expect(scrollWidth, `${path} at ${width}px`).toBeLessThanOrEqual(innerWidth);
      }
    });
  }

  test("file page links stay on one line and reach 44px on phones", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/skills/ship/files/scripts/detect.py");
    const box = await page.getByRole("link", { name: "View on GitHub" }).boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeLessThan(60); // one line, not wrapped
  });

  // Large monitors scale the whole layout; short windows don't, and viewport-height
  // lengths are divided by the zoom so nothing grows past the viewport.
  for (const [width, height, zoom] of [
    [1440, 900, "1"],
    [1920, 1080, "1.15"],
    [2560, 1440, "1.3"],
    [3840, 2160, "1.6"],
    [3840, 900, "1.15"],
  ] as const) {
    test(`zoom ${zoom} at ${width}x${height}, short page and palette fit`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/nope");
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).zoom)).toBe(zoom);
      const [scrollHeight, innerHeight] = await page.evaluate(() => [document.documentElement.scrollHeight, window.innerHeight]);
      expect(scrollHeight).toBeLessThanOrEqual(innerHeight + 1);

      await page.goto("/");
      const dialog = page.getByRole("dialog");
      // The shortcut listener attaches on hydration; retry the key until it opens.
      await expect(async () => {
        await page.keyboard.press("/");
        await expect(dialog).toBeVisible({ timeout: 500 });
      }).toPass({ timeout: 10_000 });
      const fits = await dialog.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.left >= 0 && r.right <= window.innerWidth + 0.5 && r.bottom <= window.innerHeight + 0.5;
      });
      expect(fits).toBe(true);
    });
  }
});
