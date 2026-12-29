import { ogImage, ogSize } from "@/lib/og";

export const alt = "MakeUI pieces for AI products";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kind: "ai",
    title: "AI pieces",
    text: "Prompts, streaming replies and approvals.",
  });
}
