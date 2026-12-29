"use client";

import { SkeletonCard, SkeletonList } from "@/components/ui/skeleton";

export default function Demo() {
  return (
    <div className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      <SkeletonCard />
      <SkeletonList rows={4} />
    </div>
  );
}
