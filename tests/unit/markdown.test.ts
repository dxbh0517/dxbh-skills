// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderMarkdown, slugify, trimChangelog } from "@/lib/markdown";

describe("renderMarkdown", () => {
  it("escapes raw HTML and neutralises javascript links", async () => {
    const html = await renderMarkdown('<script>alert(1)</script>\n\n[x](javascript:alert(1))');
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain('href="#"');
  });

  it("links relative paths into the file browser and offsets headings", async () => {
    const html = await renderMarkdown("# Top\n\nSee [briefs](references/briefs.md).", {
      skill: "signalbox",
      files: ["references/briefs.md"],
      headingOffset: 2,
    });
    expect(html).toContain('<h3 id="top">');
    expect(html).toContain('href="/skills/signalbox/files/references/briefs.md"');
  });

  it("sends other relative links to linkBase", async () => {
    const html = await renderMarkdown("[t](notify-hub.yml) [a](#x)", { linkBase: "https://github.com/o/r/blob/main/kit/" });
    expect(html).toContain('href="https://github.com/o/r/blob/main/kit/notify-hub.yml"');
    expect(html).toContain('href="#x"');
  });

  it("highlights code with CSS-variable colours", async () => {
    const html = await renderMarkdown("```python\nprint('x')\n```");
    expect(html).toContain("shiki");
    expect(html).toContain("var(--code-");
  });
});

describe("helpers", () => {
  it("slugifies headings", () => expect(slugify("Harness notes!")).toBe("harness-notes"));
  it("drops the changelog preamble", () => expect(trimChangelog("# Changelog\n\nintro\n\n## [1.0.0]\n- x")).toBe("## [1.0.0]\n- x"));
});
