"use client";

import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { siDiscord, siTwitch, siYoutube } from "simple-icons";

import { cn } from "@/lib/utils";

export interface DockItemData {
  id: string;
  label: string;
  icon: React.ReactNode;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

export interface DockProps {
  items?: DockItemData[];
  /** Base slot size in px (default 44). */
  slotSize?: number;
  /** Peak scale factor when cursor is centered on an icon (default 1.38). */
  magnification?: number;
  /** Cursor influence radius in px (default 115). */
  distance?: number;
  className?: string;
}

/**
 * Official Google 2026 multicolor Gmail icon SVG.
 * Gradient IDs use React.useId() so multiple docks never collide.
 */
export function Gmail2026Icon({ className }: { className?: string }) {
  const uid = React.useId().replace(/:/g, "");
  const gradA = `${uid}-a`;
  const gradB = `${uid}-b`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 192 192"
      fill="none"
      aria-hidden="true"
      className={cn("size-7", className)}
    >
      <path
        fill={`url(#${gradA})`}
        d="M146 44h38v110c0 6.627-5.373 12-12 12h-20a6 6 0 0 1-6-6z"
      />
      <path
        fill="#fc413d"
        d="M46 44H8v110c0 6.627-5.373 12 12 12h20a6 6 0 0 0 6-6z"
      />
      <path
        fill={`url(#${gradB})`}
        d="M39.226 30.456c-8.033-6.752-20.018-5.714-26.77 2.319-6.752 8.032-5.714 20.017 2.319 26.77l76.078 63.949a8 8 0 0 0 10.295 0l76.078-63.95c8.032-6.752 9.07-18.737 2.318-26.77-6.752-8.032-18.737-9.07-26.769-2.318L96 78.18z"
      />
      <defs>
        <linearGradient
          id={gradA}
          x1="165"
          x2="165"
          y1="44"
          y2="166"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60d673" />
          <stop offset=".17" stopColor="#42c868" />
          <stop offset=".39" stopColor="#0ebc5f" />
          <stop offset=".62" stopColor="#00a9bb" />
          <stop offset=".86" stopColor="#3c90ff" />
          <stop offset="1" stopColor="#3186ff" />
        </linearGradient>
        <linearGradient
          id={gradB}
          x1="8"
          x2="184"
          y1="46.13"
          y2="46.13"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset=".08" stopColor="#ff63a0" />
          <stop offset=".3" stopColor="#fc413d" />
          <stop offset=".5" stopColor="#fc413d" />
          <stop offset=".65" stopColor="#fc413d" />
          <stop offset=".72" stopColor="#fc5c30" />
          <stop offset=".86" stopColor="#feb10c" />
          <stop offset=".91" stopColor="#fec700" />
          <stop offset=".96" stopColor="#ffdb0f" />
        </linearGradient>
      </defs>
    </svg>
  );
}

/** Ready-made brand dock items: Discord, Gmail (multicolor), Twitch, YouTube. */
export const DEFAULT_BRAND_DOCK_ITEMS: DockItemData[] = [
  {
    id: "discord",
    label: "Discord",
    href: "https://discord.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill={`#${siDiscord.hex}`}
        aria-hidden="true"
        className="size-6"
      >
        <path d={siDiscord.path} />
      </svg>
    ),
  },
  {
    id: "gmail",
    label: "Gmail",
    href: "https://mail.google.com",
    icon: <Gmail2026Icon className="size-7" />,
  },
  {
    id: "twitch",
    label: "Twitch",
    href: "https://twitch.tv",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill={`#${siTwitch.hex}`}
        aria-hidden="true"
        className="size-6"
      >
        <path d={siTwitch.path} />
      </svg>
    ),
  },
  {
    id: "youtube",
    label: "YouTube",
    href: "https://youtube.com",
    icon: (
      <svg
        viewBox="0 0 24 24"
        fill={`#${siYoutube.hex}`}
        aria-hidden="true"
        className="size-7"
      >
        <path d={siYoutube.path} />
      </svg>
    ),
  },
];

// Smooth macOS-like critically damped spring — zero jitter
const DOCK_SPRING = { stiffness: 320, damping: 28, mass: 0.45 } as const;

function DockIconButton({
  item,
  mouseX,
  slotSize,
  magnification,
  distance,
}: {
  item: DockItemData;
  mouseX: MotionValue<number>;
  slotSize: number;
  magnification: number;
  distance: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = React.useState(false);

  const dist = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return Infinity;
    return val - (bounds.left + bounds.width / 2);
  });

  // Smooth cosine falloff width so neighbors slide apart cleanly without overlapping
  const targetWidth = useTransform(dist, (d) => {
    if (prefersReducedMotion || !Number.isFinite(d)) return slotSize;
    const abs = Math.abs(d);
    if (abs >= distance) return slotSize;
    const ratio = Math.cos(((abs / distance) * Math.PI) / 2);
    return slotSize + (slotSize * magnification - slotSize) * ratio;
  });

  const width = useSpring(targetWidth, DOCK_SPRING);
  const scale = useTransform(width, (w) => w / slotSize);
  const y = useTransform(scale, (s) => -(s - 1) * 10);

  const inner = (
    <motion.span
      style={{
        scale,
        y,
        transformOrigin: "50% 100%",
      }}
      className="flex size-full items-center justify-center will-change-transform [&>svg]:size-[62%]"
    >
      {item.icon}
    </motion.span>
  );

  const commonClass =
    "relative flex size-full cursor-pointer items-center justify-center rounded-xl border-0 bg-transparent p-0 text-fg no-underline shadow-none outline-none focus-visible:ring-2 focus-visible:ring-ring/35";

  return (
    <motion.div
      ref={ref}
      style={{ width, height: slotSize }}
      className="relative flex shrink-0 flex-col items-center justify-end overflow-visible"
    >
      <AnimatePresence>
        {hovered ? (
          <motion.span
            role="tooltip"
            initial={{ opacity: 0, y: 4, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.94 }}
            transition={{ duration: 0.12 }}
            className="pointer-events-none absolute -top-10 z-20 rounded-md bg-fg px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-bg shadow-sm"
          >
            {item.label}
          </motion.span>
        ) : null}
      </AnimatePresence>

      {item.href ? (
        <motion.a
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={item.label}
          onClick={item.onClick}
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          data-cuelume-tap=""
          className={commonClass}
        >
          {inner}
        </motion.a>
      ) : (
        <motion.button
          type="button"
          aria-label={item.label}
          onClick={item.onClick}
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          whileTap={prefersReducedMotion ? undefined : { scale: 0.9 }}
          data-cuelume-tap=""
          className={commonClass}
        >
          {inner}
        </motion.button>
      )}

      {item.active ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-1.5 size-1 rounded-full bg-fg"
        />
      ) : null}
    </motion.div>
  );
}

export function Dock({
  items = DEFAULT_BRAND_DOCK_ITEMS,
  slotSize = 44,
  magnification = 1.38,
  distance = 115,
  className,
}: DockProps) {
  const mouseX = useMotionValue(Infinity);

  return (
    <div
      role="toolbar"
      aria-label="Application dock"
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") mouseX.set(e.clientX);
      }}
      onPointerLeave={() => mouseX.set(Infinity)}
      className={cn(
        // Fixed height baseline, overflow-visible so magnified icons rise cleanly
        "inline-flex h-16 items-end gap-2 overflow-visible rounded-2xl border border-line bg-surface/85 px-3 pb-2.5 backdrop-blur-md shadow-[var(--shadow-tactile-surface)] sm:gap-2.5 sm:px-3.5",
        className,
      )}
    >
      {items.map((item) => (
        <DockIconButton
          key={item.id}
          item={item}
          mouseX={mouseX}
          slotSize={slotSize}
          magnification={magnification}
          distance={distance}
        />
      ))}
    </div>
  );
}
