"use client";

import * as React from "react";
import { Eye } from "lucide-react";

/** Footer counter. Stays hidden until a real number arrives. */
export function PageViews() {
  const [views, setViews] = React.useState<number | null>(null);

  React.useEffect(() => {
    fetch("/api/page-views")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setViews(typeof d?.pageviews === "number" ? d.pageviews : null))
      .catch(() => {});
  }, []);

  if (views === null) return null;

  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium tabular-nums text-body">
      <Eye className="size-3.5 text-muted" aria-hidden="true" />
      {views.toLocaleString("en-US")} views
    </span>
  );
}