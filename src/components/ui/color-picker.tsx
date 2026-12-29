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

/** A field for how strong and how light, a bar for which one, and the number if you know it. */
export function ColorPicker({ value, onValueChange, swatches = [], className }: ColorPickerProps) {
  const [own, setOwn] = React.useState(() => ({ ...toHsv(value), hex: value.toLowerCase() }));
  const [draft, setDraft] = React.useState<string | null>(null);
  // Grey has no hue, so keep the last one instead of jumping to red.
  const hsv = own.hex === value.toLowerCase() ? own : { ...toHsv(value), hex: value };
  const put = (next: Partial<{ h: number; s: number; v: number }>) => {
    const all = { h: hsv.h, s: hsv.s, v: hsv.v, ...next };
    const hex = toHex(all);
    setOwn({ ...all, hex });
    onValueChange(hex);
  };
  const share = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return [clamp((e.clientX - box.left) / box.width), clamp((e.clientY - box.top) / box.height)] as const;
  };
  const held = (e: React.PointerEvent<HTMLElement>) => e.currentTarget.hasPointerCapture(e.pointerId);
  const field2 = (e: React.PointerEvent<HTMLElement>) => {
    const [x, y] = share(e);
    put({ s: x, v: 1 - y });
  };
  const knob = "pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--c)] shadow-[0_0_0_2.5px_white,0_1px_6px_1px_rgb(0_0_0/0.35)]";

  return (
    <div data-slot="color-picker" className={cn("flex w-full max-w-64 flex-col gap-4 text-sm text-fg", className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Strength and lightness"
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`Strength ${Math.round(hsv.s * 100)}, lightness ${Math.round(hsv.v * 100)}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          field2(e);
        }}
        onPointerMove={(e) => held(e) && field2(e)}
        onKeyDown={(e) => {
          const by = { ArrowRight: { s: 0.02 }, ArrowLeft: { s: -0.02 }, ArrowUp: { v: 0.02 }, ArrowDown: { v: -0.02 } }[e.key] as { s?: number; v?: number } | undefined;
          if (!by) return;
          e.preventDefault();
          put({ s: clamp(hsv.s + (by.s ?? 0)), v: clamp(hsv.v + (by.v ?? 0)) });
        }}
        style={{ "--c": value, background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` } as React.CSSProperties}
        className="relative h-40 w-full cursor-crosshair touch-none rounded-2xl outline-none focus-visible:shadow-[var(--focus-ring)]"
      >
        <span className={knob} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }} />
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Hue"
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hsv.h)}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          put({ h: share(e)[0] * 359.9 });
        }}
        onPointerMove={(e) => held(e) && put({ h: share(e)[0] * 359.9 })}
        onKeyDown={(e) => {
          const by = { ArrowRight: 3, ArrowUp: 3, ArrowLeft: -3, ArrowDown: -3 }[e.key];
          if (!by) return;
          e.preventDefault();
          put({ h: clamp(hsv.h + by, 359.9) });
        }}
        style={{ "--c": `hsl(${hsv.h} 100% 50%)`, background: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)" } as React.CSSProperties}
        className="relative h-3 cursor-pointer touch-none rounded-full outline-none after:absolute after:inset-x-0 after:-inset-y-2 focus-visible:shadow-[var(--focus-ring)]"
      >
        <span className={cn(knob, "top-1/2")} style={{ left: `${(hsv.h / 360) * 100}%` }} />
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
