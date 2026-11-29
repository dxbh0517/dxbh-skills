import { describe, expect, it } from "vitest";
import { fileHref, searchItems, type SearchItem } from "@/lib/search";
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
