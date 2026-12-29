"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { field } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ColorPickerProps {
  /** Colour as #rrggbb. */
  value: string;
  onValueChange: (value: string) => void;
  /** Colours to keep close by. */
  swatches?: string[];
  className?: string;
}

function toHsv(hex: string) {
  const n = Number.parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const h = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return { h: h * 60, s: max ? d / max : 0, v: max };
}

function toHex({ h, s, v }: { h: number; s: number; v: number }) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
}

const clamp = (n: number, top = 1) => Math.min(top, Math.max(0, n));

/** The ring starts at the lower left and ends at the lower right. Degrees, from the top and to the right. */
const RING = { from: 220, long: 280 };
/** A place as text. Two digits are enough, and every machine agrees on them. */
const at = (n: number) => `${n.toFixed(2)}%`;
/** The bead stays this far inside the edge of the orb. */
const REACH = 0.84;

/** An orb with every colour on it: round is which one, outwards is how strong. The ring around it is how light. */
export function ColorPicker({ value, onValueChange, swatches = [], className }: ColorPickerProps) {
  const [own, setOwn] = React.useState(() => ({ ...toHsv(value), hex: value.toLowerCase() }));
  const [draft, setDraft] = React.useState<string | null>(null);
  const [held, setHeld] = React.useState<"orb" | "ring" | null>(null);
  // Grey has no hue, so keep the last one instead of jumping to red.
  const hsv = own.hex === value.toLowerCase() ? own : { ...toHsv(value), hex: value };
  const put = (next: Partial<{ h: number; s: number; v: number }>) => {
    const all = { h: hsv.h, s: hsv.s, v: hsv.v, ...next };
    const hex = toHex(all);
    setOwn({ ...all, hex });
    onValueChange(hex);
  };
  /** Where the pointer is, counted from the middle. 1 is the edge. */
  const from = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * 2 - 1, ((e.clientY - box.top) / box.height) * 2 - 1] as const;
  };
  const onOrb = (e: React.PointerEvent<HTMLElement>) => {
    const [x, y] = from(e);
    put({ h: ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360, s: clamp(Math.hypot(x, y) / REACH) });
  };
  const onRing = (e: React.PointerEvent<HTMLElement>) => {
    const [x, y] = from(e);
    const deg = ((Math.atan2(x, -y) * 180) / Math.PI - RING.from + 720) % 360;
    // In the gap at the bottom the nearest end counts.
    put({ v: deg > RING.long ? (deg > RING.long + (360 - RING.long) / 2 ? 0 : 1) : deg / RING.long });
  };
  const grab = (part: "orb" | "ring", move: (e: React.PointerEvent<HTMLElement>) => void) => ({
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      if (e.target !== e.currentTarget) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setHeld(part);
      move(e);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
    },
    onPointerUp: () => setHeld(null),
    onPointerCancel: () => setHeld(null),
  });
  const turn = (hsv.h * Math.PI) / 180;
  const angle = ((RING.from + RING.long * hsv.v) * Math.PI) / 180;
  const end = (deg: number) => ({ left: at(50 + Math.sin((deg * Math.PI) / 180) * 47.4), top: at(50 - Math.cos((deg * Math.PI) / 180) * 47.4) });
  const pure = toHex({ h: hsv.h, s: hsv.s, v: 1 });
  const bead = "pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--c) shadow-[0_0_0_3px_white,0_3px_8px_2px_rgb(0_0_0/0.28)] motion-reduce:transition-none";
  const glide = "transition-[left,top,scale] duration-400 ease-[cubic-bezier(.3,1.35,.5,1)]";

  return (
    <div data-slot="color-picker" className={cn("flex w-full max-w-64 flex-col gap-4 text-sm text-fg", className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Lightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.v * 100)}
        {...grab("ring", onRing)}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          const by = { ArrowRight: 0.02, ArrowUp: 0.02, ArrowLeft: -0.02, ArrowDown: -0.02 }[e.key];
          if (!by) return;
          e.preventDefault();
          put({ v: clamp(hsv.v + by) });
        }}
        className="group/ring relative mx-auto aspect-square w-full max-w-54 cursor-pointer touch-none rounded-full outline-none"
      >
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full" style={{ background: `conic-gradient(from ${RING.from}deg, #000, ${pure} ${RING.long}deg, transparent ${RING.long}deg)`, maskImage: "radial-gradient(closest-side, #0000 calc(89.6% - 0.5px), #000 89.6%)" }} />
        {/* Round ends for the ring. */}
        <span aria-hidden="true" className="pointer-events-none absolute size-[5.2%] -translate-1/2 rounded-full bg-black" style={end(RING.from)} />
        <span aria-hidden="true" className="pointer-events-none absolute size-[5.2%] -translate-1/2 rounded-full" style={{ ...end(RING.from + RING.long), background: pure }} />

        <div
          role="slider"
          tabIndex={0}
          aria-label="Colour"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(hsv.h)}
          aria-valuetext={`Hue ${Math.round(hsv.h)}, strength ${Math.round(hsv.s * 100)}`}
          {...grab("orb", onOrb)}
          onKeyDown={(e) => {
            const by = { ArrowRight: { h: 4 }, ArrowLeft: { h: -4 }, ArrowUp: { s: 0.03 }, ArrowDown: { s: -0.03 } }[e.key] as { h?: number; s?: number } | undefined;
            if (!by) return;
            e.preventDefault();
            e.stopPropagation();
            put({ h: (hsv.h + (by.h ?? 0) + 360) % 360, s: clamp(hsv.s + (by.s ?? 0)) });
          }}
          style={{ boxShadow: `0 16px 26px -12px color-mix(in srgb, ${value} 70%, #14143c)` }}
          className={cn("absolute inset-[11.5%] cursor-crosshair touch-none rounded-full outline-none transition-[scale] duration-400 ease-[cubic-bezier(.3,1.6,.5,1)] hover:scale-[1.015] motion-reduce:transition-none", held === "orb" && "scale-[0.985] hover:scale-[0.985]")}
        >
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
            <span className="absolute -inset-[4%] blur-[5px]" style={{ background: "radial-gradient(closest-side, #fff, rgb(255 255 255 / 0) 88%), conic-gradient(from 90deg, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" }} />
            <span className="absolute inset-0 bg-black" style={{ opacity: (1 - hsv.v) * 0.88 }} />
            {/* What makes it round: a dark edge, light from below, and a window up on the left. */}
            <span className="absolute inset-0 bg-[radial-gradient(circle_at_42%_36%,transparent_52%,rgb(20_10_50/.34)_100%)]" />
            <span className="absolute inset-0 bg-[radial-gradient(ellipse_70%_38%_at_54%_103%,rgb(255_255_255/.6),transparent)]" />
            <span className="absolute top-[8%] left-[17%] h-[25%] w-[38%] -rotate-24 rounded-[50%] bg-linear-to-b from-white/85 to-white/5 blur-[3px]" />
          </span>
          <span
            className={cn(bead, "size-6", held === "orb" ? "scale-125" : glide)}
            style={{ "--c": value, left: at(50 + Math.cos(turn) * hsv.s * REACH * 50), top: at(50 + Math.sin(turn) * hsv.s * REACH * 50) } as React.CSSProperties}
          />
        </div>
        <span
          className={cn(bead, "size-5", held === "ring" ? "scale-125" : glide)}
          style={{ "--c": value, left: at(50 + Math.sin(angle) * 47.4), top: at(50 - Math.cos(angle) * 47.4) } as React.CSSProperties}
        />
      </div>
      <div className="flex items-center gap-2.5">
        <span className="size-10 shrink-0 rounded-xl" style={{ background: value }} />
        <input
          aria-label="Colour number"
          spellCheck={false}
          value={draft ?? value.toUpperCase()}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9a-f]/gi, "").slice(0, 6);
            setDraft(`#${raw.toUpperCase()}`);
            const full = raw.length === 3 ? [...raw].map((c) => c + c).join("") : raw;
            if (full.length === 6) onValueChange(`#${full.toLowerCase()}`);
          }}
          onBlur={() => setDraft(null)}
          className={cn(field, "font-mono")}
        />
      </div>
      {swatches.length ? (
        <div role="group" aria-label="Your colours" className="flex flex-wrap gap-2.5">
          {swatches.map((c) => {
            const on = c.toLowerCase() === value.toLowerCase();
            return (
              <button
                key={c}
                type="button"
                aria-label={c}
                aria-pressed={on}
                onClick={() => onValueChange(c)}
                style={{ background: c, color: c }}
                className={cn(
                  "grid size-6.5 place-items-center cursor-pointer rounded-full border-0 p-0 outline-none transition-[box-shadow,scale] duration-200 hover:scale-110 focus-visible:shadow-[var(--focus-ring)] active:scale-95",
                  on && "scale-115",
                )}
              >
                {on ? <CheckIcon weight="bold" className="size-3.5 text-white" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
