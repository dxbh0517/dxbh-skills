import { describe, expect, it } from "vitest";
import { HUB_INSTALL_URL, hubCommand, installOptions } from "@/lib/install";

const ship = { name: "ship", repo: "dxbh0517/skill-ship", path: "skills/ship" };

describe("installOptions", () => {
  it("offers npx, the hub installer and a clone per agent", () => {
    const opts = installOptions(ship);
    expect(opts.map((o) => o.id)).toEqual(["npx", "hub", "claude-code", "codex", "cursor"]);
    expect(opts[0].command).toBe("npx skills add dxbh0517/skill-ship");
    expect(opts[1].command).toBe(`curl -fsSL ${HUB_INSTALL_URL} | bash -s -- ship`);
  });

  it("clones once and links the skill folder into the agent's folder", () => {
    const claude = installOptions(ship).find((o) => o.id === "claude-code")!;
    expect(claude.command.split("\n")).toEqual([
      "git clone https://github.com/dxbh0517/skill-ship.git ~/.local/share/dxbh-skills/skill-ship",
      "mkdir -p ~/.claude/skills",
      "ln -sfn ~/.local/share/dxbh-skills/skill-ship/skills/ship ~/.claude/skills/ship",
    ]);
    expect(installOptions(ship).find((o) => o.id === "cursor")!.command).toContain("~/.cursor/skills/ship");
  });

  it("installs everything when no names are given", () => {
    expect(hubCommand()).toBe(`curl -fsSL ${HUB_INSTALL_URL} | bash`);
    expect(HUB_INSTALL_URL).toBe("https://raw.githubusercontent.com/dxbh0517/dxbh-skills/main/install.sh");
  });
});
