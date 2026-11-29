import type { Metadata } from "next";
import { TriggerTester } from "@/components/trigger-tester";
import { getSkills } from "@/lib/catalog";
import { examplePrompts } from "@/lib/panel";
import { toScoreInput } from "@/lib/search";

export const metadata: Metadata = {
  title: "Trigger tester",
  description: "Type a request and see which dxbh skill its triggers and evals point to. A heuristic preview, not the agent's choice.",
  alternates: { canonical: "/try" },
};

export default function TryPage() {
  const skills = getSkills();
  return (
    <div className="container">
      <header className="page-head">
        <h1>Which skill would load?</h1>
        <p className="lede">
          Scored against every skill’s description, trigger phrases and its should and should-not trigger examples.
        </p>
      </header>
      <div className="try-layout">
        <TriggerTester skills={skills.map(toScoreInput)} examples={examplePrompts(skills, 6)} limit={7} label="Your request" />
      </div>
    </div>
  );
}
