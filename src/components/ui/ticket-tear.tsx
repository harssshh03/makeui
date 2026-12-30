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
  /** The number the printer gave it. It is in the bars too. */
  number?: string;
  used: boolean;
  onUsedChange: (used: boolean) => void;
  /** The printed picture. It runs over the tear line, so both pieces keep a part of it. */
  art?: React.ReactNode;
  className?: string;
}

/** The end piece, the strip of bare paper with the bars on it, and the margin the press leaves around the picture. */
const STUB = 118;
const CODE = 40;
const EDGE = 9;
/** Drag this far and the paper gives way. */
const ENOUGH = 92;

const INK = "#26221d";
const PAPER = "#f8f2e6";

const noise = (size: number, often: number, alpha: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='${size}' height='${size}'><filter id='n' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='${often}' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .2  0 0 0 0 .15  0 0 0 0 .08  ${alpha}'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )}")`;
/** The tooth of the paper, and the places where a rubber stamp did not touch it. */
const GRAIN = noise(240, 1.1, "0 0 0 .8 -.34");
const WORN = noise(120, 0.7, "0 0 0 -6 4.6");

/** Small holes down the tear line, and a bite at each end of it to start from. */
const perforated = (side: "0%" | "100%"): React.CSSProperties => ({
  maskImage: [`radial-gradient(circle 2.1px at ${side} 50%, #0000 88%, #000)`, ...["0%", "100%"].map((end) => `radial-gradient(circle 8px at ${side} ${end}, #0000 95%, #000)`)].join(),
  maskSize: "100% 7px, 100% 100%, 100% 100%",
  maskPosition: "0 3px, 0 0, 0 0",
  maskComposite: "intersect",
});

/** Thick and thin bars that belong to this number and this seat. */
function barsOf(text: string) {
  let h = 7;
  return Array.from({ length: 40 }, (_, i) => {
    h = (h * 31 + (text.charCodeAt(i % text.length) || 1) + i) % 9973;
    return 1 + (h % 7 < 4 ? 0 : h % 3);
  });
}

/** What the press prints when you give it no picture: a dusk of dots, with a moon. */
const Dusk = () => (
  <svg viewBox="0 0 400 116" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full bg-[#27306f]">
    {Array.from({ length: 13 }, (_, i) => (
      <path key={i} d={`M${i % 2 ? 0 : 4} ${32 + i * 7}H400`} stroke="#dd5539" strokeWidth={0.8 + i * 0.62} strokeLinecap="round" strokeDasharray="0 8" />
    ))}
    <circle cx="284" cy="46" r="27" fill="#ffd98a" />
  </svg>
);

/** One piece of the printed sheet: bare paper, the part of the picture that falls on it, and the grain over both. */
function Sheet({ side, art, children }: { side: "main" | "stub"; art: React.ReactNode; children: React.ReactNode }) {
  const main = side === "main";
  return (
    <span
      style={{ ...perforated(main ? "100%" : "0%"), backgroundColor: PAPER, color: INK }}
      className={cn("relative isolate block h-full overflow-hidden", main ? "rounded-l-[7px]" : "rounded-r-[7px]")}
    >
      <span aria-hidden="true" style={{ top: EDGE, left: main ? EDGE : 0, right: main ? 0 : CODE }} className="absolute bottom-16 -z-10 overflow-hidden">
        {/* As wide as the whole print. Each piece shows its own end of it. */}
        <span style={{ width: `calc(100cqw - ${EDGE + CODE}px)`, [main ? "left" : "right"]: 0 }} className="absolute inset-y-0 block">
          {art}
        </span>
      </span>
      {children}
      {/* The sheet bends a little at the holes. */}
      <span
        aria-hidden="true"
        style={{ backgroundImage: `linear-gradient(${main ? 270 : 90}deg, rgb(60 45 20 / .12), #0000 ${main ? 14 : 16}px), ${GRAIN}` }}
        className="pointer-events-none absolute inset-0"
      />
    </span>
  );
}

/** Pull the end piece. It opens from the top, hangs on for a moment, and then it falls. */
export function TicketTear({ title, place, when, seat, number, used, onUsedChange, art = <Dusk />, className }: TicketTearProps) {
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
  const bars = React.useMemo(() => barsOf(`${number ?? title}${seat}`), [number, title, seat]);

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

  const paper = "[filter:drop-shadow(0_1px_0_#cdc2a8)_drop-shadow(0_10px_12px_rgb(40_30_10/.2))]";

  return (
    <div data-slot="ticket-tear" className={cn("@container relative flex h-48 w-full max-w-md select-none", className)}>
      <motion.div style={{ rotate: lean, transformOrigin: "0% 100%" }} className={cn("relative z-1 min-w-0 flex-1", paper)}>
        <Sheet side="main" art={art}>
          <span style={{ color: PAPER }} className="absolute top-5.5 left-6 block max-w-[62%]">
            <span className="block truncate text-[13px] leading-none font-medium">{place}</span>
            <span className="mt-2 block text-[1.6rem] leading-[.98] font-extrabold tracking-[-0.045em] text-balance">{title}</span>
          </span>
          <span className="absolute inset-x-6 bottom-0 block h-16 pt-4">
            <span className="block text-[11px] leading-none font-medium opacity-70">Doors open</span>
            <span className="mt-1.5 block truncate font-mono text-[13px] leading-none font-semibold tracking-[-0.03em] tabular-nums">{when}</span>
          </span>
          {/* In red, by the numbering machine, right beside the tear line. */}
          {number ? (
            <span className="absolute right-2.5 bottom-0 flex h-16 rotate-180 items-center justify-center font-mono text-[11px] leading-none font-semibold tracking-[0.02em] text-[#bb2f1a] tabular-nums [writing-mode:vertical-rl]">
              {number}
            </span>
          ) : null}
          <motion.span
            role="status"
            initial={false}
            animate={used ? { opacity: 1, scale: 1, rotate: -8 } : { opacity: 0, scale: 1.7, rotate: 5 }}
            transition={reduced ? { duration: 0 } : used ? { type: "spring", stiffness: 620, damping: 30, delay: 0.42 } : { duration: 0.12 }}
            style={{ maskImage: WORN }}
            className="absolute right-8 bottom-4.5 rounded-[5px] @max-sm:right-7 @max-sm:bottom-9 bg-[#2b3f9e] p-[2px] mix-blend-multiply"
          >
            <span className="block rounded-[3px] px-1.5 py-1 text-[13px] leading-none font-extrabold uppercase shadow-[inset_0_0_0_1px_#f8f2e6] text-[#f8f2e6]">{used ? "Admitted" : ""}</span>
          </motion.span>
        </Sheet>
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
            className={cn("absolute inset-0 cursor-grab touch-pan-y border-0 bg-transparent p-0 text-left outline-none will-change-transform focus-visible:brightness-93 active:cursor-grabbing", paper)}
          >
            <Sheet side="stub" art={art}>
              <span className="absolute bottom-0 left-4 block h-16 pt-4">
                <span className="block text-[11px] leading-none font-medium opacity-70">Seat</span>
                <span className="mt-1 block font-mono text-[1.65rem] leading-none font-bold tracking-[-0.08em] tabular-nums">{seat}</span>
              </span>
              <span aria-hidden="true" style={{ width: CODE }} className="absolute inset-y-3 right-0 flex flex-col justify-between overflow-hidden px-2.5">
                {bars.map((thick, i) => (
                  <span key={i} style={{ height: thick, backgroundColor: INK }} className="shrink-0" />
                ))}
              </span>
            </Sheet>
          </motion.button>
        ) : null}
      </div>
    </div>
  );
}
