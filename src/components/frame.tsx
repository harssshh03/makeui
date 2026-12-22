import * as React from "react";
import { cn } from "@/lib/utils";

/** Small "+" mark that sits on the corner where a rule meets the frame edge. */
function Tick({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("absolute top-1/2 size-2.5 -translate-y-1/2", className)}
    >
      <span className="absolute top-1/2 left-0 h-px w-full -translate-y-1/2 bg-foreground/35" />
      <span className="absolute top-0 left-1/2 h-full w-px -translate-x-1/2 bg-foreground/35" />
    </span>
  );
}

/**
 * Full-bleed dashed rule with scale ticks where it crosses the content frame.
 * Drop it inside any `relative` parent; it hugs the top or bottom edge.
 */
export function Rule({
  position = "bottom",
  className,
}: {
  position?: "top" | "bottom";
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 z-10 h-px",
        position === "bottom" ? "bottom-0" : "top-0",
        className,
      )}
    >
      <span className="absolute top-0 left-1/2 w-screen -translate-x-1/2 border-t border-dashed border-line" />
      <Tick className="left-0 -translate-x-1/2" />
      <Tick className="right-0 translate-x-1/2" />
    </div>
  );
}

/** Decorative dotted band, matching the top of the MakeUI frame. */
export function DotBand({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn("dot-pattern h-12", className)} />
  );
}

/** Centered content frame with subtle vertical border guides and no horizontal scroll. */
export function Frame({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full overflow-x-clip">
      <div
        className={cn(
          "relative mx-auto min-h-dvh w-full max-w-5xl border-x border-dashed border-line bg-bg",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

/** Framed horizontal section bounded by a bottom dashed rule and intersection ticks. */
export function FrameSection({
  className,
  children,
  topRule = false,
  bottomRule = true,
  id,
}: {
  className?: string;
  children: React.ReactNode;
  topRule?: boolean;
  bottomRule?: boolean;
  id?: string;
}) {
  return (
    <section id={id} className={cn("relative", className)}>
      {topRule && <Rule position="top" />}
      {children}
      {bottomRule && <Rule position="bottom" />}
    </section>
  );
}
