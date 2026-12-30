import { expect, test } from "@playwright/test";

test.describe("home", () => {
  test("shows the pitch, the installer, the catalog and the graph", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agent skills, patched together.");
    await expect(page.getByLabel("Install every skill")).toContainText("install.sh | bash");
    const cards = page.locator("#skills article.card");
    await expect(cards).toHaveCount(22);
    await expect(page.locator("#skills .category h3").first()).toHaveText("Orchestration");

    const panel = page.locator(".hero .panel-svg:visible");
    await expect(panel).toHaveCount(1);
    await expect(panel.locator("a.node")).toHaveCount(22);
    // New Project, the most connected skill, is lit before any hover.
    await expect(panel).toHaveClass(/has-active/);
    await expect(panel.locator('a.node[data-node="new-project"]')).toHaveClass(/\bon\b/);
    await panel.locator('a.node[data-node="ship"]').hover();
    expect(await panel.locator("path.cord.on").count()).toBeGreaterThan(0);
    for (const edge of await panel.locator("path.cord.on").evaluateAll((els) => els.map((e) => e.getAttribute("data-edge")))) {
      expect(edge).toContain("ship");
    }
    await page.mouse.move(0, 0);
    await expect(panel.locator('a.node[data-node="new-project"]')).toHaveClass(/\bon\b/);

    await page.locator(".hero .edge-list summary").click();
    await expect(page.locator(".hero .edge-list li").first()).toBeVisible();
  });

  test("graph nodes are keyboard focusable and link to skill pages", async ({ page }) => {
    await page.goto("/");
    const node = page.locator('.hero .panel-svg:visible a.node[data-node="council"]');
    await node.focus();
    await expect(node).toHaveClass(/\bon\b/);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/skills\/council$/);
  });
});

test.describe("home on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("swaps in the compact panel with labels of 12px or more", async ({ page }) => {
    await page.goto("/");
    const panel = page.locator(".hero .panel-svg:visible");
    await expect(panel).toHaveClass(/panel-compact/);
    const sizes = await panel.locator("text").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height));
    // A 12px label's glyph box is at least ~12px tall.
    for (const h of sizes) expect(h).toBeGreaterThanOrEqual(12);
  });
});

test.describe("skill page", () => {
  test("header, install picker, triggers, SKILL.md and changelog", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto("/skills/ship");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ship");
    await expect(page.locator(".facts")).toContainText("Version");

    const npx = page.getByRole("tab", { name: "npx skills" });
    await expect(npx).toHaveAttribute("aria-selected", "true");
    await npx.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "Hub installer" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toContainText("bash -s -- ship");
    await page.getByRole("tab", { name: "Claude Code" }).click();
    await expect(page.getByRole("tabpanel")).toContainText("~/.claude/skills/ship");

    await page.getByRole("tabpanel").getByRole("button", { name: "Copy command" }).click();
    await expect(page.getByRole("tabpanel").getByRole("status")).toHaveText("Copied to clipboard");

    await expect(page.locator("#triggers + .trigger-list li").first()).toBeVisible();
    await expect(page.locator("table.frontmatter")).toContainText("description");
    await expect(page.locator(".prose h3").first()).toBeVisible();
    await expect(page.locator("#changelog")).toBeVisible();

    const ldScripts = await page.locator('script[type="application/ld+json"]').allTextContents();
    const ld = ldScripts.map((text) => JSON.parse(text)).find((entry) => entry["@type"] === "SoftwareSourceCode");
    expect(ld).toBeDefined();
    expect(ld!.codeRepository).toBe("https://github.com/dxbh0517/skill-ship");
  });

  test("unknown skills are a 404 in the site's design", async ({ page }) => {
    const res = await page.goto("/skills/does-not-exist");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("No line patched to that address.");
  });
});

test.describe("file browser", () => {
  test("opens a script with highlighting and deep links", async ({ page }) => {
    await page.goto("/skills/ship");
    await page.locator(".tree-inline a", { hasText: "detect.py" }).click();
    await expect(page).toHaveURL(/\/skills\/ship\/files\/scripts\/detect\.py$/);
    await expect(page.locator(".code-view pre.shiki")).toBeVisible();
    await expect(page.locator(".tree a[aria-current=page]")).toHaveText("detect.py");

    await page.locator(".tree a", { hasText: "SKILL.md" }).click();
    await expect(page).toHaveURL(/\/files\/SKILL\.md$/);
    await expect(page.locator(".doc .prose")).toBeVisible();
  });

  test("file pages are noindex, skill pages stay indexable", async ({ page }) => {
    await page.goto("/skills/ship/files/SKILL.md");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await page.goto("/skills/ship");
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe("search palette", () => {
  test("opens with the keyboard and goes to a result", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("ControlOrMeta+k");
    const box = page.getByRole("combobox", { name: /search/i });
    await expect(box).toBeFocused();
    await box.fill("detect.py");
    await expect(page.getByRole("option").first()).toContainText("ship/scripts/detect.py");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/skills\/ship\/files\/scripts\/detect\.py$/);
  });

  test("slash opens it, Escape closes it, triggers are searchable", async ({ page }) => {
    await page.goto("/try");
    await page.locator("body").click();
    await page.keyboard.press("/");
    const box = page.getByRole("combobox", { name: /search/i });
    await box.fill("ship it");
    await expect(page.getByRole("option", { name: /Trigger/ }).first()).toContainText("ship it");
    await page.keyboard.press("Escape");
    await expect(box).toBeHidden();
  });
});

test.describe("trigger tester", () => {
  test("ranks skills for a request and states it is a heuristic", async ({ page }) => {
    await page.goto("/try");
    await page.getByLabel("Your request").fill("check it on mobile, it's cut off on Safari");
    const first = page.locator(".results .result").first();
    await expect(first).toHaveAttribute("data-skill", "responsive-qa");
    await expect(first.locator(".phrase").first()).toBeVisible();
    await expect(page.getByText(/heuristic preview/i)).toBeVisible();
  });

  test("the compact tester on a skill page reports that skill's rank", async ({ page }) => {
    await page.goto("/skills/council");
    await page.getByLabel("Type a request").fill("run the council on this plan");
    await expect(page.getByTestId("focus-rank")).toHaveText("Council ranks first for this request.");
  });
});

test.describe("theme", () => {
  test("toggle switches theme and persists across reloads", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Dark theme" });
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    const before = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    const after = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(after).not.toBe(before);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("follows the system preference by default", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/");
    await expect(page.getByRole("button", { name: "Dark theme" })).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("agents and SEO", () => {
  test("llms.txt, llms-full.txt, sitemap and robots", async ({ request }) => {
    const llms = await (await request.get("/llms.txt")).text();
    expect(llms).toContain("# dxbh skills");
    expect(llms).toContain("/skills/ship");
    const full = await (await request.get("/llms-full.txt")).text();
    expect(full).toContain("name: signalbox");
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/skills/responsive-qa");
    expect(sitemap).not.toContain("/files/");
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    expect((await request.get("/skills/ship/opengraph-image")).headers()["content-type"]).toContain("image/png");
  });
});
