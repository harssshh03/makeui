"use client";

import * as React from "react";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { CheckIcon, ClockIcon } from "@phosphor-icons/react";

import { field, popup } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface TimePickerProps {
  /** Minutes since midnight, or null. */
  value: number | null;
  onValueChange: (value: number | null) => void;
  label: string;
  /** Minutes between the times on offer. */
  step?: number;
  /** First and last time on offer, in minutes. */
  range?: [number, number];
  className?: string;
}

const say = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

/** Reads 9, 930, 9.30pm, noon and half past 9. */
function read(text: string): number | null {
  const t = text.trim().toLowerCase();
  if (!t) return null;
  if (t === "noon" || t === "midday") return 720;
  if (t === "midnight") return 0;
  const said = t.match(/^(half|quarter) (past|to) (\d{1,2})$/);
  if (said) {
    const by = said[1] === "half" ? 30 : 15;
    return (((Number(said[3]) * 60 + (said[2] === "to" ? -by : by)) % 1440) + 1440) % 1440;
  }
  const m = t.match(/^(\d{1,2})[:. ]?(\d{2})?\s*(a|p|am|pm)?$/);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (m[3]?.startsWith("p") && h < 12) h += 12;
  if (m[3]?.startsWith("a") && h === 12) h = 0;
  return h < 24 && min < 60 ? h * 60 + min : null;
}

/** Write it your own way. It shows what it understood before you press Enter. */
export function TimePicker({ value, onValueChange, label, step = 30, range = [480, 1200], className }: TimePickerProps) {
  const [draft, setDraft] = React.useState<string | null>(null);
  const [open, setOpen] = React.useState(false);
  const list = React.useRef<HTMLDivElement>(null);
  const seen = draft === null ? null : read(draft);
  const slots = Array.from({ length: Math.floor((range[1] - range[0]) / step) + 1 }, (_, i) => range[0] + i * step);
  const aim = seen ?? value ?? slots[0]!;
  const closest = slots.reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a));

  React.useEffect(() => {
    if (!open) return;
    const el = list.current?.querySelector<HTMLElement>(`[data-at="${closest}"]`);
    if (el && list.current) list.current.scrollTop = el.offsetTop - 60;
  }, [closest, open]);

  const keep = (m: number | null) => {
    if (m !== null) onValueChange(m);
    setDraft(null);
    setOpen(false);
  };

  return (
    <BasePopover.Root open={open} onOpenChange={(next, d) => (next || d.reason !== "trigger-press") && setOpen(next)}>
      <div data-slot="time-picker" className={cn("relative w-full text-sm text-fg", className)}>
        <BasePopover.Trigger
          nativeButton={false}
          render={
            <input
              aria-label={label}
              placeholder="9:30, noon, half past 4"
              value={draft ?? (value === null ? "" : say(value))}
              onFocus={(e) => {
                e.currentTarget.select();
                setOpen(true);
              }}
              onChange={(e) => {
                setDraft(e.target.value);
                setOpen(true);
              }}
              onBlur={() => draft !== null && keep(seen)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  keep(seen ?? value);
                } else if (e.key === "Escape") keep(null);
                else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  setDraft(null);
                  onValueChange((aim + (e.key === "ArrowDown" ? step : -step) + 1440) % 1440);
                } else if (e.key === " ") e.stopPropagation();
              }}
              className={cn(field, "h-11 pr-20 pl-3.5 tabular-nums")}
            />
          }
        />
        <span aria-live="polite" className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-muted-foreground tabular-nums">
          {draft !== null && draft !== say(seen ?? -1) ? (seen === null ? "" : say(seen)) : <ClockIcon className="size-4.5" />}
        </span>
      </div>
      <BasePopover.Portal>
        <BasePopover.Positioner sideOffset={8} align="start" className="z-50">
          <BasePopover.Popup initialFocus={false} finalFocus={false} className={cn(popup, "w-[var(--anchor-width)]")}>
            <div ref={list} className="relative max-h-52 overflow-y-auto overscroll-contain [scrollbar-width:none]">
              {slots.map((m) => (
                <button
                  key={m}
                  type="button"
                  tabIndex={-1}
                  data-at={m}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    keep(m);
                  }}
                  className={cn("flex h-9 w-full cursor-pointer items-center justify-between rounded-[10px] border-0 bg-transparent px-3 text-left text-fg tabular-nums hover:bg-accent", m === closest && "bg-accent font-medium")}
                >
                  {say(m)}
                  {m === value ? <CheckIcon weight="bold" className="size-3.5 text-brand" /> : null}
                </button>
              ))}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
}
