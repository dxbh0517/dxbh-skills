// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "@/lib/markdown";
import { safeHref } from "@/lib/url";

const BYPASSES: [string, string][] = [
  ["plain", "javascript:alert(1)"],
  ["upper case", "JaVaScRiPt:alert(1)"],
  ["tab inside the scheme", "java\tscript:alert(1)"],
  ["newline inside the scheme", "java\nscript:alert(1)"],
  ["leading spaces", "   javascript:alert(1)"],
  ["leading control chars", "\u0001\u001fjavascript:alert(1)"],
  ["NUL inside the scheme", "jav\u0000ascript:alert(1)"],
  ["decimal entity", "&#106;avascript:alert(1)"],
  ["hex entity", "&#x6A;avascript:alert(1)"],
  ["entity-encoded colon", "javascript&colon;alert(1)"],
  ["entity-encoded tab", "java&#9;script:alert(1)"],
  ["data", "data:text/html,<script>alert(1)</script>"],
  ["vbscript", "vbscript:msgbox(1)"],
  ["unknown scheme", "file:///etc/passwd"],
];

describe("safeHref", () => {
  it.each(BYPASSES)("blocks %s", (_label, href) => expect(safeHref(href)).toBe("#"));

  it.each([
    ["https://example.com/a?b#c", "https://example.com/a?b#c"],
    ["http://example.com", "http://example.com"],
    ["mailto:a@example.com", "mailto:a@example.com"],
    ["#section", "#section"],
    ["/skills/ship", "/skills/ship"],
    ["references/briefs.md", "references/briefs.md"],
    ["../README.md", "../README.md"],
    ["a%20b.md", "a%20b.md"],
  ])("allows %s", (href, expected) => expect(safeHref(href)).toBe(expected));
});

// Markdown inputs whose href is the bypass (marked may decode entities or reject some
// forms itself; either way the output must not carry a script-capable link).
const MD_FORMS = [
  "javascript:alert(1)",
  "JaVaScRiPt:alert(1)",
  "&#106;avascript:alert(1)",
  "&#x6A;avascript:alert(1)",
  "javascript&colon;alert(1)",
  "java&#9;script:alert(1)",
  "<java\tscript:alert(1)>",
  "<\u0001javascript:alert(1)>",
  "data:text/html,x",
  "vbscript:x",
];

function hrefs(html: string): string[] {
  return [...html.matchAll(/href="([^"]*)"/g)].map((m) =>
    m[1].replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">"),
  );
}

function assertSafe(html: string) {
  for (const h of hrefs(html)) {
    // What the browser would see after attribute decoding, with ignorable chars removed.
    const seen = h.replace(/&#(\d+);?/g, (_, d) => String.fromCodePoint(Number(d))).replace(/[\u0000- ]/g, "");
    expect(seen).not.toMatch(/^(javascript|data|vbscript):/i);
  }
}

describe("renderMarkdown href sinks", () => {
  it.each(MD_FORMS)("link [x](%s) is neutralised", async (form) => {
    const html = await renderMarkdown(`[x](${form})`);
    assertSafe(html);
  });

  it.each(MD_FORMS)("image ![x](%s) is neutralised", async (form) => {
    const html = await renderMarkdown(`![x](${form})`);
    assertSafe(html);
  });

  it("image with a javascript: href renders href=#", async () => {
    expect(await renderMarkdown("![x](javascript:alert(1))")).toContain('href="#"');
  });

  it("keeps http image links", async () => {
    expect(await renderMarkdown("![logo](https://example.com/a.png)")).toContain('href="https://example.com/a.png"');
  });

  it("neutralises reference-style links too", async () => {
    assertSafe(await renderMarkdown("[x][r]\n\n[r]: javascript:alert(1)"));
    assertSafe(await renderMarkdown("![x][r]\n\n[r]: java&#9;script:alert(1)"));
  });
});
