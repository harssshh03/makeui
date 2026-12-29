import { ogImage, ogSize } from "@/lib/og";

export const alt = "MakeUI blocks";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kind: "block",
    title: "Blocks",
    text: "Finished sections you drop into a page.",
  });
}
