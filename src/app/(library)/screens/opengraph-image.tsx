import { ogImage, ogSize } from "@/lib/og";

export const alt = "MakeUI screens";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return ogImage({
    kind: "screen",
    title: "Screens",
    text: "Whole pages, wired up and ready to fill.",
  });
}
