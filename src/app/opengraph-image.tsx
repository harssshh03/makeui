import { ogHome, ogSize } from "@/lib/og";

export const alt = "The word makeui spelled in things: a logo tile, a knitted a, a toy brick k, a doughnut e, a magnet u and a pencil i.";
export const size = ogSize;
export const contentType = "image/jpeg";

export default function Image() {
  return ogHome();
}
