import { getSkill, getSkills } from "@/lib/catalog";
import { CATEGORY_LABEL } from "@/lib/labels";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "A dxbh agent skill";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getSkills().map((s) => ({ name: s.name }));
}

export default async function Image({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const skill = getSkill(name);
  return ogImage({
    kicker: skill ? `dxbh skills / ${CATEGORY_LABEL[skill.meta.category]} / v${skill.meta.version}` : "dxbh skills",
    title: skill?.meta.title ?? name,
    subtitle: skill?.meta.tagline ?? "",
  });
}
