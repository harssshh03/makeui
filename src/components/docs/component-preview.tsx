"use client";

import { DEMOS } from "@/components/demos";

/** The running demo of one piece. */
export function ComponentPreview({ slug }: { slug: string }) {
  const Demo = DEMOS[slug];
  return Demo ? <Demo /> : null;
}
