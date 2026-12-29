import { ogHome, ogSize } from "@/lib/og";

export const alt = "A white plastic model kit on violet. The letters a, k, e, u and i still hang in the frame between a heart, a star, a smile and a mouse pointer; the makeui logo tile has just been taken out and floats in front.";
export const size = ogSize;
export const contentType = "image/jpeg";

export default function Image() {
  return ogHome();
}
