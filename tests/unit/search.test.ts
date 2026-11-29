import { describe, expect, it } from "vitest";
import { fileHref, filePathFromParams, searchItems, type SearchItem } from "@/lib/search";
import { buildTree } from "@/lib/tree";

const items: SearchItem[] = [
  { kind: "skill", label: "Ship", detail: "PR to merged", href: "/skills/ship" },
  { kind: "trigger", label: "ship it", detail: "Ship", href: "/skills/ship#triggers" },
  { kind: "file", label: "ship/scripts/detect.py", detail: "Ship", href: "/skills/ship/files/scripts/detect.py" },
  { kind: "skill", label: "Council", detail: "Models review", href: "/skills/council" },
];

describe("searchItems", () => {
  it("puts the skill above its trigger and file", () => {
    expect(searchItems(items, "ship").map((i) => i.kind)).toEqual(["skill", "trigger", "file"]);
  });
  it("needs every term", () => {
    expect(searchItems(items, "ship detect").map((i) => i.label)).toEqual(["ship/scripts/detect.py"]);
  });
  it("lists skills when empty", () => {
    expect(searchItems(items, "").every((i) => i.kind === "skill")).toBe(true);
  });
});

describe("file paths", () => {
  it("encodes each segment", () => {
    expect(fileHref("ship", "scripts/a b.py")).toBe("/skills/ship/files/scripts/a%20b.py");
  });
  it("nests folders before files with SKILL.md first", () => {
    const t = buildTree(["scripts/b.py", "SKILL.md", "references/x.md", "scripts/sub/c.py", "README.md"]);
    expect(t.files.map((f) => f.name)).toEqual(["SKILL.md", "README.md"]);
    expect(t.dirs.map((d) => d.name)).toEqual(["references", "scripts"]);
    expect(t.dirs[1].dirs[0].files[0].path).toBe("scripts/sub/c.py");
  });
});

describe("file routes", () => {
  // generateStaticParams returns raw segments; Next 16 encodes each one and passes the
  // encoded form to the page (checked against a real build with these names).
  const nextParams = (file: string) => file.split("/").map(encodeURIComponent);
  const segmentsOf = (href: string) => href.replace(/^\/skills\/[^/]+\/files\//, "").split("/");

  it.each(["100% done.md", "scripts/a b.py", "dir with space/50%25 off %41.txt", "plain/SKILL.md"])(
    "round-trips %s through the route params, fileHref and the page lookup",
    (file) => {
      const href = fileHref("ship", file);
      expect(href).not.toMatch(/ /);
      // The link requests the same encoded segments Next prerendered under.
      expect(segmentsOf(href)).toEqual(nextParams(file));
      // The page turns those params back into the exact file path, decoding once.
      expect(filePathFromParams(nextParams(file))).toBe(file);
      // The canonical URL built from the looked-up path is the link itself.
      expect(fileHref("ship", filePathFromParams(nextParams(file)))).toBe(href);
    },
  );

  it("encodes % and space once", () => {
    expect(fileHref("ship", "a/100% b.md")).toBe("/skills/ship/files/a/100%25%20b.md");
  });

  it("does not throw on a malformed segment", () => {
    expect(filePathFromParams(["a", "100%"])).toBe("a/100%");
  });
});
