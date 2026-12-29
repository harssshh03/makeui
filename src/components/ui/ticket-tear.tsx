"use client";

import * as React from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface TicketTearProps {
  title: string;
  place: string;
  /** Such as “Fri 18 Sep, 19:30”. */
  when: string;
  seat: string;
  used: boolean;
  onUsedChange: (used: boolean) => void;
  /** Drawn behind the words, on the dark half. */
  art?: React.ReactNode;
  className?: string;
}

const STUB = 104;
/** Drag this far and the paper gives way. */
const ENOUGH = 92;
/** One hole of the tear line every 11 pixels. */
const holes = (side: "0%" | "100%") => ({ maskImage: `radial-gradient(circle 3.6px at ${side} 50%, #0000 96%, #000)`, maskSize: "100% 11px" });
/** The bars of the code, thick and thin. */
const BARS = [3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 2, 1, 3, 1, 2];
const STARS = [[8, 18, 1.4], [19, 62, 1], [31, 27, 1], [44, 12, 1.6], [57, 40, 1], [66, 16, 1.2], [76, 58, 1], [88, 30, 1.5], [93, 68, 1], [37, 74, 1.1], [52, 82, 1]] as const;

/** Pull the end piece. It opens from the top, hangs on for a moment, and then it falls. */
export function TicketTear({ title, place, when, seat, used, onUsedChange, art, className }: TicketTearProps) {
  const reduced = useReducedMotion();
  const [here, setHere] = React.useState(!used);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const turn = useMotionValue(0);
  const clear = useMotionValue(1);
  const lean = useMotionValue(0);
  const grip = React.useRef<{ x: number; y: number; last: number; at: number; speed: number } | null>(null);
  const speed = React.useRef(150);
  const before = React.useRef(used);

  React.useEffect(() => {
    if (before.current === used) return;
    before.current = used;
    if (!used) {
      // A new end piece slides out from behind the ticket.
      y.set(0);
      turn.set(0);
      clear.set(1);
      x.set(reduced ? 0 : -STUB);
      const frame = requestAnimationFrame(() => setHere(true));
      const run = animate(x, 0, reduced ? { duration: 0 } : { type: "spring", stiffness: 190, damping: 24, delay: 0.05 });
      return () => {
        cancelAnimationFrame(frame);
        run.stop();
      };
    }
    const [x0, y0, r0] = [x.get(), y.get(), turn.get()];
    // It falls like a thing with weight: sideways at the speed of your hand, down faster and faster.
    const fall = animate(0, 1, {
      duration: reduced ? 0.15 : 0.95,
      ease: "linear",
      onUpdate: (k) => {
        const t = k * 0.95;
        if (!reduced) {
          x.set(x0 + speed.current * t);
          y.set(y0 - 90 * t + 720 * t * t);
          turn.set(r0 + (70 + speed.current * 0.22) * t + 60 * t * t);
        }
        clear.set(1 - Math.max(0, (k - 0.55) / 0.45));
      },
      onComplete: () => setHere(false),
    });
    const kick = reduced ? null : animate(lean, [0, -2.6, 0.9, 0], { duration: 0.7, times: [0, 0.2, 0.55, 1], ease: "easeOut" });
    return () => {
      fall.stop();
      kick?.stop();
    };
  }, [clear, lean, reduced, turn, used, x, y]);

  const tear = () => {
    speed.current = Math.min(420, Math.max(110, (grip.current?.speed ?? 0.2) * 420));
    grip.current = null;
    onUsedChange(true);
  };
  const letGo = () => {
    if (!grip.current) return;
    grip.current = null;
    for (const v of [x, y, turn]) void animate(v, 0, { type: "spring", stiffness: 380, damping: 15 });
  };

  return (
    <div data-slot="ticket-tear" className={cn("relative flex h-44 w-full max-w-md select-none", className)}>
      <motion.div style={{ rotate: lean, transformOrigin: "0% 100%" }} className="relative z-1 min-w-0 flex-1 drop-shadow-[0_12px_14px_rgb(20_20_50/.2)]">
        <div style={holes("100%")} className="relative isolate flex h-full flex-col justify-between overflow-hidden rounded-l-[1.35rem] bg-linear-to-b from-[#1d1c45] to-[#3b2f74] py-4.5 pr-6 pl-5 text-white">
          {STARS.map(([sx, sy, size], i) => (
            <span key={i} aria-hidden="true" style={{ left: `${sx}%`, top: `${sy}%`, width: size * 2, height: size * 2 }} className="absolute -z-10 rounded-full bg-[#fff3cf]/80" />
          ))}
          <div aria-hidden="true" className="absolute inset-0 -z-10">
            {art ?? <span className="absolute top-4 right-7 size-11 rounded-full shadow-[inset_-9px_5px_0_#ffe08a]" />}
          </div>
          <span>
            <span className="block text-[1.4rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance">{title}</span>
            <span className="mt-1 block truncate text-sm text-white/80">{place}</span>
          </span>
          <span className="flex items-end justify-between gap-3 text-sm font-medium">
            <span className="tabular-nums">{when}</span>
          </span>
          <motion.span
            role="status"
            initial={false}
            animate={used ? { opacity: 1, scale: 1, rotate: -11 } : { opacity: 0, scale: 1.9, rotate: 6 }}
            transition={reduced ? { duration: 0 } : used ? { type: "spring", stiffness: 520, damping: 24, delay: 0.42 } : { duration: 0.12 }}
            className="absolute right-25 bottom-4 rounded-lg bg-[#ffcb45] px-2.5 py-1 text-[13px] leading-none font-bold text-[#2a1c00]"
          >
            {used ? "Have fun" : ""}
          </motion.span>
        </div>
      </motion.div>
      <div className="relative" style={{ width: STUB }}>
        {here ? (
          <motion.button
            type="button"
            disabled={used}
            aria-label={`Tear off seat ${seat} and use the ticket`}
            style={{ x, y, rotate: turn, opacity: clear, transformOrigin: "0% 100%" }}
            onPointerDown={(e) => {
              if (e.button || used) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              grip.current = { x: e.clientX, y: e.clientY, last: e.clientX, at: e.timeStamp, speed: 0 };
              [x, y, turn].forEach((v) => v.stop());
            }}
            onPointerMove={(e) => {
              const g = grip.current;
              if (!g) return;
              g.speed = g.speed * 0.6 + (Math.abs(e.clientX - g.last) / Math.max(1, e.timeStamp - g.at)) * 0.4;
              g.last = e.clientX;
              g.at = e.timeStamp;
              const far = Math.max(0, e.clientX - g.x + Math.max(0, e.clientY - g.y) * 0.4);
              // Paper resists: it follows less and less, until it lets go.
              const give = 1 - Math.exp(-far / 70);
              turn.set(give * 15);
              x.set(give * 5);
              if (far > ENOUGH) tear();
            }}
            onPointerUp={letGo}
            onPointerCancel={letGo}
            onKeyDown={(e) => {
              if (e.key !== "Enter" && e.key !== " ") return;
              e.preventDefault();
              if (!e.repeat) tear();
            }}
            className="absolute inset-0 cursor-grab touch-pan-y border-0 bg-transparent p-0 text-[#2a1c00] outline-none drop-shadow-[0_12px_14px_rgb(20_20_50/.16)] will-change-transform focus-visible:brightness-95 active:cursor-grabbing"
          >
            <span style={holes("0%")} className="flex h-full items-center justify-between rounded-r-[1.35rem] bg-linear-to-b from-[#ffd45c] to-[#ffc02e] pr-3.5 pl-4">
              <span className="flex h-full flex-col justify-between py-4.5 text-left">
                <span className="text-xs font-medium">Seat</span>
                <span className="text-[1.75rem] leading-none font-bold tracking-[-0.04em] tabular-nums">{seat}</span>
              </span>
              <span aria-hidden="true" className="flex w-6 flex-col gap-[2.5px]">
                {BARS.map((thick, i) => (
                  <span key={i} style={{ height: thick * 1.6 }} className="bg-[#2a1c00]" />
                ))}
              </span>
            </span>
          </motion.button>
        ) : null}
      </div>
    </div>
  );
}
