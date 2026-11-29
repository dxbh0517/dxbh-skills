import { getSkills } from "@/lib/catalog";
import { llmsTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(getSkills()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
