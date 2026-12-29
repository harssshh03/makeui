"use client";

import * as React from "react";
import { useInView } from "motion/react";

import { AnimatedCounter } from "@/components/ui/animated-counter";

/**
 * Total page views from Vercel Web Analytics, by way of /api/page-views.
 * Shows nothing until a real number arrives. The README says which keys it needs.
 */
export function PageViews() {
  const ref = React.useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true });
  const [views, setViews] = React.useState<number | null>();

  React.useEffect(() => {
    fetch("/api/page-views")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setViews(typeof d?.pageviews === "number" ? d.pageviews : null))
      .catch(() => setViews(null));
  }, []);

  if (typeof views !== "number") return null;

  return (
    <div ref={ref} className="sm:text-right">
      <AnimatedCounter value={seen ? views : 0} className="heading text-3xl text-fg" />
      <p className="mt-1.5 text-[13px] text-muted">page views so far</p>
    </div>
  );
}
