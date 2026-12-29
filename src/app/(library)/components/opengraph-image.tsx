import { ogImage, ogSize } from "@/lib/og";

export const alt = "MakeUI components";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kind: "component",
    title: "Components",
    text: "Single parts, from a button to a dock.",
  });
}
