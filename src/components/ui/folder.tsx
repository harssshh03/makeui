"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const FOLDER_SPRING = {
  type: "spring",
  stiffness: 360,
  damping: 26,
  mass: 0.85,
} as const;

const PAPER_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 24,
  mass: 0.8,
} as const;

const folderVariants = cva(
  "relative isolate inline-flex cursor-pointer select-none flex-col items-center justify-end overflow-visible rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/45",
  {
    variants: {
      size: {
        sm: "h-28 w-32",
        default: "h-36 w-40",
        lg: "h-44 w-48",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const TONE_MAP = {
  blue: {
    backTop: "#2563eb",
    backBottom: "#1d4ed8",
    backStroke: "rgba(30, 58, 138, 0.55)",
    frontTop: "#60a5fa",
    frontMid: "#3b82f6",
    frontBottom: "#2563eb",
    frontStroke: "rgba(30, 64, 175, 0.45)",
    shadow: "rgba(37, 99, 235, 0.28)",
  },
  graphite: {
    backTop: "#3f3f46",
    backBottom: "#27272a",
    backStroke: "rgba(24, 24, 27, 0.65)",
    frontTop: "#71717a",
    frontMid: "#52525b",
    frontBottom: "#3f3f46",
    frontStroke: "rgba(24, 24, 27, 0.5)",
    shadow: "rgba(24, 24, 27, 0.28)",
  },
  amber: {
    backTop: "#d97706",
    backBottom: "#b45309",
    backStroke: "rgba(120, 53, 15, 0.55)",
    frontTop: "#fbbf24",
    frontMid: "#f59e0b",
    frontBottom: "#d97706",
    frontStroke: "rgba(146, 64, 14, 0.45)",
    shadow: "rgba(217, 119, 6, 0.28)",
  },
  emerald: {
    backTop: "#059669",
    backBottom: "#047857",
    backStroke: "rgba(6, 78, 59, 0.55)",
    frontTop: "#34d399",
    frontMid: "#10b981",
    frontBottom: "#059669",
    frontStroke: "rgba(6, 95, 70, 0.45)",
    shadow: "rgba(16, 185, 129, 0.28)",
  },
} as const;

export type FolderTone = keyof typeof TONE_MAP;

export interface FolderPaper {
  id: string;
  label?: string;
  accent?: string;
}

export interface FolderProps
  extends Omit<React.ComponentProps<"button">, "color">,
    VariantProps<typeof folderVariants> {
  label?: string;
  count?: number;
  tone?: FolderTone;
  papers?: FolderPaper[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Disable hover open on desktop if you only want click/keyboard. */
  openOnHover?: boolean;
}

const DEFAULT_PAPERS: FolderPaper[] = [
  { id: "p1", label: "spec.md" },
  { id: "p2", label: "tokens.css" },
  { id: "p3", label: "index.tsx" },
];

export function Folder({
  label,
  count,
  tone = "blue",
  size = "default",
  papers = DEFAULT_PAPERS,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  openOnHover = true,
  className,
  ...props
}: FolderProps) {
  const uid = React.useId().replace(/:/g, "");
  const prefersReducedMotion = useReducedMotion();
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const [hovered, setHovered] = React.useState(false);

  const isControlled = controlledOpen !== undefined;
  const pinnedOpen = isControlled ? controlledOpen : uncontrolledOpen;
  const isOpen = pinnedOpen || (openOnHover && hovered);

  const toggle = () => {
    const next = !pinnedOpen;
    if (!isControlled) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const colors = TONE_MAP[tone];
  const visiblePapers = papers.slice(0, 3);
  const bodyHeightClass =
    size === "sm" ? "h-[78px]" : size === "lg" ? "h-[126px]" : "h-[102px]";

  // Resting staggered peek so all 3 sheets are clearly visible inside the folder
  const restConfigs = [
    { x: -10, y: -4, rotate: -4 },
    { x: 0, y: -12, rotate: 0 },
    { x: 10, y: -7, rotate: 4 },
  ];

  // Open fanned rise — crisp staggered arc with zero clipping
  const openConfigs = [
    { x: -28, y: -32, rotate: -13 },
    { x: 0, y: -44, rotate: 0 },
    { x: 28, y: -30, rotate: 13 },
  ];

  const reducedOpenConfigs = [
    { x: -18, y: -16, rotate: -6 },
    { x: 0, y: -24, rotate: 0 },
    { x: 18, y: -16, rotate: 6 },
  ];

  const backGradId = `${uid}-back`;
  const frontGradId = `${uid}-front`;

  return (
    <div className="inline-flex flex-col items-center gap-2.5 overflow-visible">
      <button
        type="button"
        aria-expanded={pinnedOpen}
        aria-label={label ? `${label} folder` : "Toggle folder"}
        data-state={isOpen ? "open" : "closed"}
        data-cuelume-tap=""
        onClick={toggle}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setHovered(false);
        }}
        className={cn(folderVariants({ size }), className)}
        style={{ perspective: "780px" }}
        {...props}
      >
        <div className={cn("relative w-full overflow-visible", bodyHeightClass)}>
          {/* 1. Back panel with smooth curved tab joined as ONE single SVG shape */}
          <svg
            viewBox="0 0 160 118"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[108%] w-full overflow-visible drop-shadow-[0_10px_20px_rgba(0,0,0,0.16)] dark:drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
          >
            <defs>
              <linearGradient id={backGradId} x1="80" y1="2" x2="80" y2="116" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor={colors.backTop} />
                <stop offset="100%" stopColor={colors.backBottom} />
              </linearGradient>
            </defs>
            <path
              d="M14 4 H52 C61 4 65 14 74 14 H146 C152.6 14 158 19.4 158 26 V104 C158 110.6 152.6 116 146 116 H14 C7.4 116 2 110.6 2 104 V16 C2 9.4 7.4 4 14 4 Z"
              fill={`url(#${backGradId})`}
              stroke={colors.backStroke}
              strokeWidth="1.25"
            />
            {/* Soft top edge highlight along the joined tab */}
            <path
              d="M14 5.2 H52 C60 5.2 64.2 15.2 74 15.2 H146"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </svg>

          {/* 2. Three separate sheets inside, peeking at staggered heights with faint lines */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-[10%] top-[10%] bottom-[14%] overflow-visible"
          >
            {visiblePapers.map((paper, index) => {
              const rest = restConfigs[index] ?? restConfigs[1]!;
              const target = prefersReducedMotion
                ? (reducedOpenConfigs[index] ?? reducedOpenConfigs[1]!)
                : (openConfigs[index] ?? openConfigs[1]!);
              return (
                <motion.div
                  key={paper.id}
                  initial={false}
                  animate={
                    isOpen
                      ? {
                          x: target.x,
                          y: target.y,
                          rotate: target.rotate,
                          scale: 1,
                        }
                      : {
                          x: rest.x,
                          y: rest.y,
                          rotate: rest.rotate,
                          scale: 0.96,
                        }
                  }
                  transition={
                    prefersReducedMotion
                      ? { duration: 0.14 }
                      : { ...PAPER_SPRING, delay: isOpen ? index * 0.045 : (2 - index) * 0.02 }
                  }
                  style={{ zIndex: index + 1 }}
                  className={cn(
                    "absolute inset-x-0 top-0 flex h-[92%] flex-col justify-between rounded-[9px] border border-black/10 bg-[#fafaf9] p-2 text-left text-neutral-700 shadow-[0_6px_14px_-6px_rgba(0,0,0,0.26),inset_0_1px_0_0_rgba(255,255,255,0.95)] dark:border-white/15 dark:bg-[#f2f2f0] dark:text-neutral-800",
                    paper.accent,
                  )}
                >
                  <div className="space-y-1.5">
                    <span className="block h-[3px] w-3/5 rounded-full bg-neutral-300/90" />
                    <span className="block h-[3px] w-full rounded-full bg-neutral-200" />
                    <span className="block h-[3px] w-4/5 rounded-full bg-neutral-200" />
                  </div>
                  {paper.label ? (
                    <span className="truncate font-mono text-[7.5px] font-medium tracking-tight text-neutral-500">
                      {paper.label}
                    </span>
                  ) : null}
                </motion.div>
              );
            })}
          </div>

          {/* 3. Slightly tapered front pocket in front of sheets, tilts forward in 3D */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={
              isOpen
                ? {
                    rotateX: prefersReducedMotion ? -14 : -34,
                    scaleY: 0.96,
                  }
                : {
                    rotateX: 0,
                    scaleY: 1,
                  }
            }
            transition={prefersReducedMotion ? { duration: 0.14 } : FOLDER_SPRING}
            style={{
              transformOrigin: "50% 100%",
              zIndex: 10,
            }}
            className="pointer-events-none absolute inset-x-[-2%] bottom-0 h-[78%] overflow-visible"
          >
            <svg
              viewBox="0 0 166 90"
              fill="none"
              className="h-full w-full overflow-visible drop-shadow-[0_6px_14px_rgba(0,0,0,0.22)] dark:drop-shadow-[0_8px_18px_rgba(0,0,0,0.52)]"
            >
              <defs>
                <linearGradient id={frontGradId} x1="83" y1="2" x2="83" y2="88" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor={colors.frontTop} />
                  <stop offset="48%" stopColor={colors.frontMid} />
                  <stop offset="100%" stopColor={colors.frontBottom} />
                </linearGradient>
              </defs>
              {/* Slightly tapered trapezoid pocket */}
              <path
                d="M14 4 H152 C158.6 4 163.5 9.6 162.8 16.2 L157.8 75.5 C157.3 82.1 151.8 87.2 145.2 87.2 H20.8 C14.2 87.2 8.7 82.1 8.2 75.5 L3.2 16.2 C2.5 9.6 7.4 4 14 4 Z"
                fill={`url(#${frontGradId})`}
                stroke={colors.frontStroke}
                strokeWidth="1.2"
              />
              {/* Crisp top rim highlight */}
              <path
                d="M15 5.4 H151"
                stroke="rgba(255,255,255,0.5)"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              {/* Subtle inner bottom fold shade */}
              <path
                d="M20 85.4 H146"
                stroke="rgba(0,0,0,0.22)"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              {/* Centered tactile grip notch */}
              <rect
                x="69"
                y="14"
                width="28"
                height="2.5"
                rx="1.25"
                fill="rgba(255,255,255,0.38)"
              />
            </svg>
            {typeof count === "number" ? (
              <span className="absolute right-4 bottom-2.5 rounded-sm bg-black/22 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/95 backdrop-blur-xs">
                {count}
              </span>
            ) : null}
          </motion.div>
        </div>
      </button>

      {label ? (
        <span className="text-xs font-medium text-fg">{label}</span>
      ) : null}
    </div>
  );
}
