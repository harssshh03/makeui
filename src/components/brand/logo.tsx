import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * MakeUI "Option 2: Spring Ribbon M" logo mark inside a rounded-square tile.
 * Built from 4 crisp, symmetrical folded-ribbon faces with subtle gradients:
 * - Light mode: charcoal faces in 3 shades on an off-white tile
 * - Dark mode: white/silver faces in 3 shades on a near-black tile
 * - Simplified high-clarity faces automatically when `size <= 16`
 */
export function MakeUIMark({
  className,
  size = 28,
  theme = "auto",
}: {
  className?: string;
  size?: number;
  theme?: "auto" | "light" | "dark";
}) {
  const uid = React.useId().replace(/:/g, "");
  const isMicro = size <= 16;

  // Option 2 Spring Ribbon M geometry (128x128 viewBox, M width = 84px ≈ 65.6%)
  // Symmetrical around cx = 64, cy = 64 with flat folded center valley
  const leftLeg = "M22 41 L41 29 L41 87 L22 99 Z";
  const rightLeg = "M106 41 L87 29 L87 87 L106 99 Z";
  const leftDiag = "M41 29 L64 57 L56 80 L41 55 Z";
  const rightDiag = "M87 29 L64 57 L72 80 L87 55 Z";
  const centerFold = "M64 57 L72 80 L56 80 Z";

  const tileBgId = `${uid}-tile`;
  const innerHiId = `${uid}-hi`;
  const lLegId = `${uid}-ll`;
  const rLegId = `${uid}-rl`;
  const lDiagId = `${uid}-ld`;
  const rDiagId = `${uid}-rd`;
  const cFoldId = `${uid}-cf`;

  const forceLight = theme === "light";
  const forceDark = theme === "dark";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn(
        "shrink-0 rounded-[24%]",
        forceLight
          ? "shadow-[0_10px_24px_-8px_rgba(17,17,19,0.18),0_2px_6px_-2px_rgba(17,17,19,0.08)]"
          : forceDark
            ? "shadow-[0_12px_28px_-8px_rgba(0,0,0,0.65),0_2px_6px_-2px_rgba(0,0,0,0.4)]"
            : "shadow-[0_10px_24px_-8px_rgba(17,17,19,0.18),0_2px_6px_-2px_rgba(17,17,19,0.08)] dark:shadow-[0_12px_28px_-8px_rgba(0,0,0,0.65),0_2px_6px_-2px_rgba(0,0,0,0.4)]",
        className,
      )}
    >
      <defs>
        <linearGradient id={tileBgId} x1="64" y1="0" x2="64" y2="128" gradientUnits="userSpaceOnUse">
          <stop
            offset="0%"
            className={
              forceLight
                ? "[stop-color:#fcfcfb]"
                : forceDark
                  ? "[stop-color:#15171d]"
                  : "[stop-color:#fcfcfb] dark:[stop-color:#15171d]"
            }
          />
          <stop
            offset="100%"
            className={
              forceLight
                ? "[stop-color:#f0f0ec]"
                : forceDark
                  ? "[stop-color:#0b0c10]"
                  : "[stop-color:#f0f0ec] dark:[stop-color:#0b0c10]"
            }
          />
        </linearGradient>

        <linearGradient id={innerHiId} x1="64" y1="2" x2="64" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={forceDark ? "0.08" : "0.85"} />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Left upright leg — medium-light outer face */}
        <linearGradient id={lLegId} x1="22" y1="30" x2="41" y2="98" gradientUnits="userSpaceOnUse">
          <stop
            offset="0%"
            className={
              forceLight
                ? "[stop-color:#4b5059]"
                : forceDark
                  ? "[stop-color:#eef1f6]"
                  : "[stop-color:#4b5059] dark:[stop-color:#eef1f6]"
            }
          />
          <stop
            offset="100%"
            className={
              forceLight
                ? "[stop-color:#262930]"
                : forceDark
                  ? "[stop-color:#aeb7c4]"
                  : "[stop-color:#262930] dark:[stop-color:#aeb7c4]"
            }
          />
        </linearGradient>

        {/* Right upright leg — deep outer face */}
        <linearGradient id={rLegId} x1="87" y1="30" x2="106" y2="98" gradientUnits="userSpaceOnUse">
          <stop
            offset="0%"
            className={
              forceLight
                ? "[stop-color:#2d3038]"
                : forceDark
                  ? "[stop-color:#d5dce6]"
                  : "[stop-color:#2d3038] dark:[stop-color:#d5dce6]"
            }
          />
          <stop
            offset="100%"
            className={
              forceLight
                ? "[stop-color:#121418]"
                : forceDark
                  ? "[stop-color:#8b95a5]"
                  : "[stop-color:#121418] dark:[stop-color:#8b95a5]"
            }
          />
        </linearGradient>

        {/* Left diagonal — darker inner fold */}
        <linearGradient id={lDiagId} x1="41" y1="29" x2="64" y2="80" gradientUnits="userSpaceOnUse">
          <stop
            offset="0%"
            className={
              forceLight
                ? "[stop-color:#1b1e24]"
                : forceDark
                  ? "[stop-color:#9aa3b2]"
                  : "[stop-color:#1b1e24] dark:[stop-color:#9aa3b2]"
            }
          />
          <stop
            offset="100%"
            className={
              forceLight
                ? "[stop-color:#2c3039]"
                : forceDark
                  ? "[stop-color:#c9d0db]"
                  : "[stop-color:#2c3039] dark:[stop-color:#c9d0db]"
            }
          />
        </linearGradient>

        {/* Right diagonal — brightest face catching top light */}
        <linearGradient id={rDiagId} x1="87" y1="29" x2="64" y2="80" gradientUnits="userSpaceOnUse">
          <stop
            offset="0%"
            className={
              forceLight
                ? "[stop-color:#5b616d]"
                : forceDark
                  ? "[stop-color:#ffffff]"
                  : "[stop-color:#5b616d] dark:[stop-color:#ffffff]"
            }
          />
          <stop
            offset="100%"
            className={
              forceLight
                ? "[stop-color:#353942]"
                : forceDark
                  ? "[stop-color:#dce2eb]"
                  : "[stop-color:#353942] dark:[stop-color:#dce2eb]"
            }
          />
        </linearGradient>

        {/* Flat bottom valley fold triangle */}
        <linearGradient id={cFoldId} x1="64" y1="57" x2="64" y2="80" gradientUnits="userSpaceOnUse">
          <stop
            offset="0%"
            className={
              forceLight
                ? "[stop-color:#23262e]"
                : forceDark
                  ? "[stop-color:#cbd2dd]"
                  : "[stop-color:#23262e] dark:[stop-color:#cbd2dd]"
            }
          />
          <stop
            offset="100%"
            className={
              forceLight
                ? "[stop-color:#3d424c]"
                : forceDark
                  ? "[stop-color:#e9edf3]"
                  : "[stop-color:#3d424c] dark:[stop-color:#e9edf3]"
            }
          />
        </linearGradient>
      </defs>

      {/* Rounded-square tile with thin border & soft inner top highlight */}
      <rect
        x="2"
        y="2"
        width="124"
        height="124"
        rx="28"
        fill={`url(#${tileBgId})`}
        strokeWidth="2.5"
        className={
          forceLight
            ? "stroke-[#111113]/12"
            : forceDark
              ? "stroke-white/8"
              : "stroke-[#111113]/12 dark:stroke-white/8"
        }
      />
      <rect
        x="4.5"
        y="4.5"
        width="119"
        height="119"
        rx="25.5"
        fill="none"
        stroke={`url(#${innerHiId})`}
        strokeWidth="2"
      />

      {isMicro ? (
        // Simplified high-clarity micro mark for 16px (fewer shades, razor crisp)
        <g>
          <path
            d={leftDiag}
            className={
              forceLight
                ? "fill-[#17191f]"
                : forceDark
                  ? "fill-[#a9b3c2]"
                  : "fill-[#17191f] dark:fill-[#a9b3c2]"
            }
          />
          <path
            d={rightDiag}
            className={
              forceLight
                ? "fill-[#484d58]"
                : forceDark
                  ? "fill-[#ffffff]"
                  : "fill-[#484d58] dark:fill-[#ffffff]"
            }
          />
          <path
            d={centerFold}
            className={
              forceLight
                ? "fill-[#2c3038]"
                : forceDark
                  ? "fill-[#dfe5ed]"
                  : "fill-[#2c3038] dark:fill-[#dfe5ed]"
            }
          />
          <path
            d={leftLeg}
            className={
              forceLight
                ? "fill-[#2c3038]"
                : forceDark
                  ? "fill-[#e2e7ef]"
                  : "fill-[#2c3038] dark:fill-[#e2e7ef]"
            }
          />
          <path
            d={rightLeg}
            className={
              forceLight
                ? "fill-[#17191f]"
                : forceDark
                  ? "fill-[#b9c2cf]"
                  : "fill-[#17191f] dark:fill-[#b9c2cf]"
            }
          />
        </g>
      ) : (
        // Full Option 2 Spring Ribbon M with crisp flat center valley and fold creases
        <g>
          <path d={leftDiag} fill={`url(#${lDiagId})`} />
          <path d={rightDiag} fill={`url(#${rDiagId})`} />
          <path d={centerFold} fill={`url(#${cFoldId})`} />
          <path d={leftLeg} fill={`url(#${lLegId})`} />
          <path d={rightLeg} fill={`url(#${rLegId})`} />

          {/* Subtle fold crease highlights */}
          <path
            d="M41 29 L41 55 M87 29 L87 55"
            strokeWidth="0.9"
            className={
              forceLight
                ? "stroke-white/16"
                : forceDark
                  ? "stroke-black/20"
                  : "stroke-white/16 dark:stroke-black/20"
            }
          />
        </g>
      )}
    </svg>
  );
}

export function MakeUILogo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-fg", className)}>
      <MakeUIMark size={28} />
      <span className="text-sm font-semibold tracking-tight text-fg">
        MakeUI
      </span>
    </span>
  );
}
