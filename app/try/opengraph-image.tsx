import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = "Trigger tester: which dxbh skill would load for a request";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kicker: "dxbh skills / trigger tester",
    title: "Which skill would load?",
    subtitle: "Type a request, see the triggers and near misses it hits.",
  });
}
