import { ogHome, ogSize } from "@/lib/og";

export const alt = "Interfaces that feel finished: a trading screen, a ticket, a colour orb and a calendar bar from the MakeUI library.";
export const size = ogSize;
export const contentType = "image/jpeg";

export default function Image() {
  return ogHome();
}
