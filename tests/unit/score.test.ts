import { describe, expect, it } from "vitest";
import catalog from "@/content/generated/catalog.json";
import { band, rankSkills, scoreSkill, tokens, type ScoreInput } from "@/lib/score";
import { toScoreInput } from "@/lib/search";
import type { Catalog } from "@/lib/types";

const ship: ScoreInput = {
  name: "ship",
  title: "Ship",
  description: "Takes finished work out: opens the PR, gets checks green, merges and deploys.",
  triggers: ["ship it", "merge and deploy"],
  should_trigger: ["ship it: merge and deploy the open PR", "create a PR and merge it"],
  should_not_trigger: ["review this PR", "triage the review comments on PR 42"],
};
const council: ScoreInput = {
  name: "council",
  title: "Council",
  description: "Several models review the same work and score it.",
  triggers: ["run the council", "council review"],
  should_trigger: ["run the council on this design doc"],
  should_not_trigger: ["ship it"],
};

describe("tokens", () => {
  it("lowercases, drops stop words and stems", () => {
    expect(tokens("Checks FAILED on the PRs")).toEqual(["check", "fail", "pr"]);
  });
});

describe("scoreSkill", () => {
  it("rewards an exact trigger phrase and reports it", () => {
    const m = scoreSkill("ok, ship it", ship);
    expect(m.matched).toContain("ship it");
    expect(band(m.score)).toBe("strong");
  });

  it("lowers a skill when the request is one of its near misses", () => {
    const m = scoreSkill("review this PR", ship);
    expect(m.nearMiss).toBe("review this PR");
    expect(m.score).toBeLessThan(scoreSkill("merge and deploy the PR", ship).score);
  });

  it("scores an empty request as zero", () => {
    expect(scoreSkill("   ", ship).score).toBe(0);
  });
});

describe("rankSkills", () => {
  it("ranks the intended skill first", () => {
    expect(rankSkills("run the council on my plan", [ship, council])[0].name).toBe("council");
    expect(rankSkills("ship it", [ship, council])[0].name).toBe("ship");
  });

  it("matches the real catalog's own examples", () => {
    const skills = (catalog as unknown as Catalog).skills.map(toScoreInput);
    const cases: [string, string][] = [
      ["check it on mobile", "responsive-qa"],
      ["how much codex usage is left", "signalbox"],
      ["checks failed on PR 12", "pr-triage"],
      ["make the landing page look less generic", "design-pass"],
      ["make sure every feature works", "feature-audit"],
    ];
    for (const [q, want] of cases) expect(rankSkills(q, skills)[0]?.name, q).toBe(want);
  });
});
