"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform, type Transition, type Variants } from "motion/react";
import { ContactlessPaymentIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface WalletCard {
  id: string;
  bank: string;
  /** The last four digits. */
  last: string;
  /** Whose card it is. */
  name: string;
  /** Such as "09/29". */
  until: string;
  /** One colour. The rest of the card is mixed from it. */
  color: string;
}

export interface WalletStackProps {
  /** Up to three, from the back to the front. */
  cards: WalletCard[];
  /** The colour of the leather. Without one it is white, with a touch of your brand colour. */
  leather?: string;
  /** A few letters pressed into the leather. */
  stamp?: string;
  /** Gets the id of the card you took out, or null when it is back. */
  onValueChange?: (id: string | null) => void;
  className?: string;
}

/** Everything is measured from the top left of the wallet. */
const WALLET = { w: 280, h: 252 };
const CARD = { w: 252, h: 159 };
/** From one slot to the next, and how much of a card you can see. */
const [STEP, SEEN] = [35, 25];
const ABOVE = 100;

const slot = (i: number) => 17 + i * STEP;

/* Small pits, lit from the top left. They only darken, so white leather stays white. */
const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='.42' numOctaves='3' stitchTiles='stitch'/><feDiffuseLighting lighting-color='#fff' surfaceScale='1.5'><feDistantLight azimuth='235' elevation='56'/></feDiffuseLighting><feComponentTransfer><feFuncR type='linear' slope='1.17'/><feFuncG type='linear' slope='1.17'/><feFuncB type='linear' slope='1.17'/></feComponentTransfer></filter><rect width='220' height='220' filter='url(#g)'/></svg>",
)}")`;

type Stage = "in" | "rising" | "front" | "leaving";
/** Which slot, and how far the wallet gives way. */
interface Place {
  i: number;
  sunk: number;
}

/** Where a card is on its way: in its slot, just clear of it, and in front of everything. */
const ways = (quick: boolean): Variants => {
  const as = (transition: Transition) => (quick ? { duration: 0 } : transition);
  const lean = quick ? 0 : 26;
  const clear = ({ i }: Place) => ({ y: slot(i) + SEEN - CARD.h - 5, scale: 1.02, rotateX: lean, rotate: 0, transition: as({ duration: 0.3, ease: [0.5, 0, 0.3, 1] }) });
  return {
    in: ({ i, sunk }: Place) => ({ y: slot(i) + sunk, scale: 1, rotateX: 0, rotate: 0, transition: as({ type: "spring", duration: 0.5, bounce: 0.22 }) }),
    peek: ({ i }: Place) => ({ y: slot(i) - 11, rotate: quick ? 0 : -0.8, transition: as({ type: "spring", duration: 0.35, bounce: 0.4 }) }),
    rising: clear,
    front: { y: 40, scale: 1.24, rotateX: 0, rotate: 0, transition: as({ type: "spring", duration: 0.62, bounce: 0.28 }) },
    leaving: clear,
  };
};
const [way, jump] = [ways(false), ways(true)];

function Face({ card, live }: { card: WalletCard; live: boolean }) {
  return (
    <span
      style={
        {
          "--c": card.color,
          color: "color-mix(in oklab, var(--c) 34%, #10131f)",
          background: "linear-gradient(128deg, color-mix(in oklab, var(--c) 34%, white), color-mix(in oklab, var(--c) 78%, white) 58%, var(--c))",
        } as React.CSSProperties
      }
      className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[14px] px-4 pt-3 pb-3.5 shadow-[inset_0_1px_0_rgb(255_255_255/.75),inset_0_0_0_1px_rgb(255_255_255/.2)]"
    >
      {/* Two quiet bands of light, and one that runs over the card when it arrives. */}
      <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(118deg,transparent_56%,rgb(255_255_255/.34)_56.2%,rgb(255_255_255/.1)_72%,transparent_72.2%)]" />
      <span
        aria-hidden="true"
        className={cn("absolute inset-y-0 -left-1/2 w-1/3 -skew-x-18 bg-linear-to-r from-transparent via-white/70 to-transparent opacity-0 motion-reduce:hidden", live && "translate-x-[620%] opacity-100 transition-[translate] delay-150 duration-800 ease-out")}
      />
      <span className="relative flex items-start justify-between">
        <span aria-hidden="true" className="relative mt-0.5 block h-6 w-8 overflow-hidden rounded-[6px] bg-[linear-gradient(135deg,color-mix(in_oklab,var(--c)_70%,#1b2230),color-mix(in_oklab,var(--c)_92%,white))] shadow-[inset_0_0_0_1px_rgb(0_0_0/.12)]">
          <span className="absolute inset-y-0 left-1/3 w-px bg-black/20" />
          <span className="absolute inset-y-0 right-1/3 w-px bg-black/20" />
          <span className="absolute inset-x-0 top-1/2 h-px bg-black/20" />
        </span>
        <span className="flex items-center gap-1.5 text-[13px] font-semibold tracking-[-0.02em]">
          {card.bank}
          <ContactlessPaymentIcon weight="bold" aria-hidden="true" className="size-4 opacity-70" />
        </span>
      </span>
      <span className="relative font-mono text-[15px] tracking-[0.08em] whitespace-nowrap tabular-nums">•••• •••• •••• {card.last}</span>
      <span className="relative flex justify-between text-[11px] font-medium">
        <span>{card.name}</span>
        <span className="tabular-nums">{card.until}</span>
      </span>
    </span>
  );
}

/** A leather card holder. Press a card and it comes out to the front. Press it again and it goes back into its slot. */
export function WalletStack({ cards, leather = "color-mix(in oklab, var(--brand) 4%, #fdfcfb)", stamp, onValueChange, className }: WalletStackProps) {
  const reduced = useReducedMotion();
  const [out, setOut] = React.useState<{ id: string; stage: Stage } | null>(null);
  /** Goes out as soon as the other one is back. */
  const next = React.useRef<string | null>(null);
  const front = out?.stage === "front";

  const press = (id: string | null) => {
    const wanted = id === out?.id ? null : id;
    next.current = wanted;
    onValueChange?.(wanted);
    if (!out) setOut(wanted === null ? null : { id: wanted, stage: "rising" });
    // Still behind the leather: it can simply sink back.
    else if (out.stage === "rising") setOut(wanted === null ? null : { id: wanted, stage: "rising" });
    else setOut({ ...out, stage: "leaving" });
  };
  const arrive = (id: string, stage: unknown) => {
    if (out?.id !== id || out.stage !== stage) return;
    if (stage === "rising") setOut({ id, stage: "front" });
    if (stage === "leaving") setOut(next.current ? { id: next.current, stage: "rising" } : null);
  };

  // In front, the card leans towards the pointer.
  const [px, py] = [useMotionValue(0), useMotionValue(0)];
  const soft = { stiffness: 220, damping: 20 };
  const rotateY = useSpring(useTransform(px, [-1, 1], [-13, 13]), soft);
  const rotateX = useSpring(useTransform(py, [-1, 1], [11, -11]), soft);
  const level = () => {
    px.set(0);
    py.set(0);
  };

  const hide = { backgroundColor: leather, backgroundImage: GRAIN, backgroundSize: 150, backgroundBlendMode: "multiply" } as const;
  // Stitches, seams and letters are the same leather, a little deeper.
  const deeper = (by: number) => `color-mix(in oklab, ${leather} ${100 - by}%, #14121c)`;
  const give = { animate: { y: front ? 7 : 0 }, transition: reduced ? { duration: 0 } : ({ type: "spring", duration: 0.5, bounce: 0.3 } as const) };

  return (
    <div
      data-slot="wallet-stack"
      onKeyDown={(e) => e.key === "Escape" && out && press(null)}
      style={{ height: WALLET.h + ABOVE + 22, paddingTop: ABOVE }}
      className={cn("flex w-80 max-w-full justify-center", className)}
    >
      <div style={{ width: WALLET.w, height: WALLET.h }} className="relative shrink-0">
        <motion.div {...give} aria-hidden="true" style={hide} className="absolute inset-0 rounded-[34px] shadow-[inset_0_0_0_7px_rgb(24_24_32/.09),inset_0_1.5px_0_rgb(255_255_255/.35),0_0_0_1px_rgb(24_24_32/.08),0_26px_40px_-18px_rgb(24_24_32/.34),0_6px_12px_-6px_rgb(24_24_32/.22)]" />
        {cards.slice(0, 3).map((card, i, all) => {
          const stage: Stage = out?.id === card.id ? out.stage : "in";
          const over = stage === "front" || stage === "leaving";
          const edge = slot(i) + SEEN;
          return (
            <React.Fragment key={card.id}>
              <motion.button
                type="button"
                aria-pressed={stage !== "in"}
                aria-label={`${card.bank}, ends in ${card.last}`}
                custom={{ i, sunk: front ? 7 : 0 }}
                variants={reduced ? jump : way}
                initial={false}
                animate={stage}
                whileHover={stage === "in" && !front ? "peek" : undefined}
                onAnimationComplete={(name) => arrive(card.id, name)}
                onClick={() => {
                  level();
                  press(card.id);
                }}
                onPointerMove={(e) => {
                  if (stage !== "front" || reduced || e.pointerType === "touch") return;
                  const box = e.currentTarget.getBoundingClientRect();
                  px.set(((e.clientX - box.left) / box.width) * 2 - 1);
                  py.set(((e.clientY - box.top) / box.height) * 2 - 1);
                }}
                onPointerLeave={level}
                style={{ width: CARD.w, height: CARD.h, left: (WALLET.w - CARD.w) / 2, zIndex: over ? 20 : i * 2 + 1, transformPerspective: 900 }}
                className="group/card absolute top-0 cursor-pointer rounded-[14px] border-0 bg-transparent p-0 text-left outline-none [-webkit-tap-highlight-color:transparent]"
              >
                <motion.span
                  style={stage === "front" ? { rotateX, rotateY } : undefined}
                  className={cn(
                    "absolute inset-0 block rounded-[14px] transition-shadow duration-300 group-focus-visible/card:shadow-[var(--focus-ring)]",
                    over ? "shadow-[0_30px_44px_-18px_rgb(15_18_35/.5),0_4px_10px_-4px_rgb(15_18_35/.25)]" : "shadow-[0_-1px_3px_rgb(24_24_32/.14)]",
                  )}
                >
                  <Face card={card} live={stage === "front"} />
                </motion.span>
              </motion.button>
              {/* The leather in front of this card. The last piece is the front of the wallet. */}
              <motion.div
                {...give}
                aria-hidden="true"
                style={{ ...hide, top: edge, zIndex: i * 2 + 2 }}
                className={cn(
                  "absolute shadow-[inset_0_1.5px_0_rgb(255_255_255/.45),0_-2px_6px_rgb(24_24_32/.2)]",
                  i === all.length - 1 ? "inset-x-0 bottom-0 rounded-b-[34px]" : "inset-x-[7px] bottom-[7px] rounded-t-[5px] rounded-b-[27px]",
                )}
              >
                {i === all.length - 1 ? (
                  <>
                    <span style={{ borderColor: deeper(17) }} className="absolute inset-[8px] rounded-t-[3px] rounded-b-[26px] border-[1.5px] border-dashed" />
                    {stamp ? (
                      <span style={{ color: deeper(30) }} className="absolute inset-0 grid place-items-center text-[22px] font-semibold tracking-[-0.03em] [text-shadow:0_1px_0_rgb(255_255_255/.4)]">
                        {stamp}
                      </span>
                    ) : null}
                  </>
                ) : null}
              </motion.div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
