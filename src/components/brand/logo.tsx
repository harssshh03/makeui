import * as React from "react";

import { cn } from "@/lib/utils";

/** Change the brand color here. Everything in the mark derives from it. */
const TONE = {
  top: "#9A9DF8",
  bottom: "#6C70F1",
  shadow: "99 102 241",
  glyphShadow: "#1E1B6B",
};

const LEFT = "M8.5 23V15.5a3.75 3.75 0 0 1 7.5 0V23";
const RIGHT = "M16 15.5a3.75 3.75 0 0 1 7.5 0V23";

/**
 * makeui mark: a soft tile with an "m" made of two arches. Put `group` on the parent link:
 * on hover the arches bounce one after the other and a glint sweeps across.
 * The keyframes are in globals.css (.logo-hump, .logo-glint).
 */
export function LogoMark({ className }: { className?: string }) {
  // The mark appears more than once on a page, so its gradients need their own ids.
  const id = React.useId();
  const glyph = {
    fill: "none",
    strokeWidth: 3.4,
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;

  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      style={{ filter: `drop-shadow(0 1.5px 2.5px rgb(${TONE.shadow} / 0.28))` }}
      className={cn(
        "size-8 overflow-visible transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:-rotate-3 group-hover:scale-110 motion-reduce:transform-none",
        className,
      )}
    >
      <defs>
        <linearGradient id={`${id}body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={TONE.top} />
          <stop offset="1" stopColor={TONE.bottom} />
        </linearGradient>
        <linearGradient id={`${id}sheen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}glint`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id={`${id}clip`}>
          <rect x="1" y="1" width="30" height="30" rx="9" />
        </clipPath>
      </defs>

      <rect x="1" y="1" width="30" height="30" rx="9" fill={`url(#${id}body)`} />
      <rect x="1" y="1" width="30" height="30" rx="9" fill={`url(#${id}sheen)`} />
      <g clipPath={`url(#${id}clip)`}>
        {/* The skew sits on the group, because the CSS animation owns the rect's transform. */}
        <g transform="skewX(-18)">
          <rect className="logo-glint" x="-14" y="-4" width="10" height="40" fill={`url(#${id}glint)`} />
        </g>
      </g>

      <g className="logo-hump logo-hump-l">
        <path d={LEFT} {...glyph} stroke={TONE.glyphShadow} strokeOpacity="0.35" transform="translate(0 .9)" />
        <path d={LEFT} {...glyph} stroke="#fff" />
      </g>
      <g className="logo-hump logo-hump-r">
        <path d={RIGHT} {...glyph} stroke={TONE.glyphShadow} strokeOpacity="0.35" transform="translate(0 .9)" />
        <path d={RIGHT} {...glyph} stroke="#fff" />
      </g>
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="size-7" />
      <span className="text-[17px] leading-none font-semibold tracking-[-0.04em] text-fg">
        makeui
      </span>
    </span>
  );
}
