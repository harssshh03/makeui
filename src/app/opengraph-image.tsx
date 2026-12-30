import { ogHome, ogSize } from "@/lib/og";

// Picture of 2026-12-30. Put a new date here when it changes: that gives it a new address (see src/lib/og.tsx).
export const alt = "A mouse pointer with a long pink tail has come out of a mouse hole in a white wall and sneaks up on the makeui logo tile. The name makeui is on the wall in big black letters.";
export const size = ogSize;
export const contentType = "image/jpeg";

export default function Image() {
  return ogHome();
}
