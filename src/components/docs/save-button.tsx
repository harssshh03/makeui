"use client";

import * as React from "react";

import { LikeButton } from "@/components/site/like-button";
import { toast } from "@/components/ui/toast";
import { useSaved } from "@/lib/saved";
import { cn } from "@/lib/utils";

/** Heart that keeps a piece in Saved. With `hotkey`, S does the same from anywhere on the page. */
export function SaveButton({
  slug,
  name,
  hotkey = false,
  className,
}: {
  slug: string;
  name: string;
  hotkey?: boolean;
  className?: string;
}) {
  const { saved, setSaved, restore } = useSaved();
  const on = saved.includes(slug);

  const change = React.useCallback(
    (next: boolean) => {
      const before = saved;
      setSaved(slug, next);
      if (!next) {
        toast(`Removed ${name} from Saved`, {
          action: { label: "Undo", onClick: () => restore(before) },
        });
      }
    },
    [name, restore, saved, setSaved, slug],
  );

  React.useEffect(() => {
    if (!hotkey) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key.toLowerCase() !== "s" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (el.isContentEditable || el.closest("input, textarea, select, [role=dialog]")) return;
      change(!on);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [change, hotkey, on]);

  return (
    <LikeButton
      liked={on}
      onLikedChange={change}
      label={on ? `Remove ${name} from Saved` : `Save ${name}`}
      title={hotkey ? "Save (S)" : undefined}
      className={cn("size-9 px-0", className)}
    />
  );
}
