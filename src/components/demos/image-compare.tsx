"use client";

import { ImageCompare } from "@/components/ui/image-compare";
import { cn } from "@/lib/utils";

function Picture({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/images/nature/lavender-1600.avif" alt="Lavender beside a lake at sunset" draggable={false} className={cn("block aspect-[4/3] w-full object-cover", className)} />;
}

export default function Demo() {
  return <ImageCompare labels={["Straight from the camera", "Finished"]} before={<Picture className="brightness-90 contrast-75 saturate-[0.35]" />} after={<Picture />} />;
}
