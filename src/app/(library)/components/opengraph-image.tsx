import { ogImage, ogSize } from "@/lib/og";

// Picture of 2026-12-30. Put a new date here when it changes: that gives it a new address (see src/lib/og.tsx).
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
