import { getSkills } from "@/lib/catalog";
import { llmsFullTxt } from "@/lib/llms";

export const dynamic = "force-static";

export function GET() {
  return new Response(llmsFullTxt(getSkills()), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
