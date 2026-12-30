"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { MagnifyingGlassIcon, MapPinIcon, MinusIcon, PlusIcon } from "@phosphor-icons/react";

import { Btn, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface BookingValue {
  /** Place id, or null while nobody has chosen. */
  place: string | null;
  /** Position of the first and last night in the list of days. */
  nights: [number, number] | null;
  adults: number;
  children: number;
}

export interface BookingPillProps {
  places: { id: string; name: string; note: string }[];
  /** The days on offer, in order. */
  days: Date[];
  value: BookingValue;
  onValueChange: (value: BookingValue) => void;
  onSearch: (value: BookingValue) => void;
  /** Part that is open at first. */
  defaultOpen?: "where" | "when" | "who";
  className?: string;
}

type Part = "where" | "when" | "who";

/** Three questions in one pill. Each opens right under itself, and answering one moves you to the next. */
export function BookingPill({ places, days, value, onValueChange, onSearch, defaultOpen, className }: BookingPillProps) {
  const id = React.useId();
  const spring = useSettle();
  const root = React.useRef<HTMLDivElement>(null);
  const [open, setOpen] = React.useState<Part | null>(defaultOpen ?? null);
  const put = (next: Partial<BookingValue>) => onValueChange({ ...value, ...next });
  const place = places.find((p) => p.id === value.place);
  const short = (i: number) => days[i]?.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const span = ([a, b]: [number, number]) => (a === b ? short(a) : days[a]?.getMonth() === days[b]?.getMonth() ? `${days[a]?.getDate()}–${short(b)}` : `${short(a)} – ${short(b)}`);
  const people = value.adults + value.children;
  const parts: { id: Part; name: string; text?: string; hint: string }[] = [
    { id: "where", name: "Where", text: place?.name, hint: "Anywhere" },
    { id: "when", name: "When", text: value.nights ? span(value.nights) : undefined, hint: "Any time" },
    { id: "who", name: "Who", text: people ? `${people} ${people === 1 ? "guest" : "guests"}` : undefined, hint: "Just you" },
  ];

  React.useEffect(() => {
    const away = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(null);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const pickNight = (i: number) => {
    const now = value.nights;
    if (!now || now[0] !== now[1] || i < now[0]) return put({ nights: [i, i] });
    put({ nights: [now[0], i] });
    setOpen("who");
  };

  return (
    <div ref={root} data-slot="booking-pill" onKeyDown={(e) => e.key === "Escape" && setOpen(null)} className={cn("w-full max-w-md text-left text-sm text-fg", className)}>
      <div className="flex items-center rounded-full bg-bg p-1.5 shadow-[var(--shadow-tactile-surface)]">
        {parts.map((part) => (
          <button
            key={part.id}
            type="button"
            aria-expanded={open === part.id}
            aria-controls={`${id}-panel`}
            onClick={() => setOpen(open === part.id ? null : part.id)}
            className="relative isolate flex min-w-0 flex-1 cursor-pointer flex-col rounded-full border-0 bg-transparent px-4 py-1.5 text-left text-fg outline-none focus-visible:shadow-[var(--focus-ring)]"
          >
            {open === part.id ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-full bg-accent" /> : null}
            <span className="text-xs text-muted-foreground">{part.name}</span>
            <span className={cn("max-w-full truncate font-medium", !part.text && "text-muted-foreground")}>{part.text ?? part.hint}</span>
          </button>
        ))}
        <Btn
          tone="solid"
          aria-label="Search"
          className="ml-1 size-11 rounded-full bg-brand p-0 text-white hover:bg-brand/90"
          onClick={() => {
            setOpen(null);
            onSearch(value);
          }}
        >
          <MagnifyingGlassIcon weight="bold" className="size-4.5" />
        </Btn>
      </div>
      <motion.div
        id={`${id}-panel`}
        initial={false}
        animate={{ height: open ? 236 : 0, opacity: open ? 1 : 0, y: open ? 0 : -8 }}
        transition={spring}
        inert={!open}
        className="mt-2.5 overflow-hidden rounded-[26px] bg-bg shadow-[var(--shadow-tactile-surface)]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={open ?? "none"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="h-59 p-2.5">
            {open === "where" ? (
              <ul className="m-0 flex list-none flex-col p-0">
                {places.slice(0, 4).map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        put({ place: p.id });
                        setOpen("when");
                      }}
                      className="flex h-13 w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 text-left text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
                    >
                      <MapPinIcon weight={value.place === p.id ? "fill" : "regular"} className={cn("size-5", value.place === p.id ? "text-brand" : "text-muted-foreground")} />
                      <span className="flex-1 font-medium">{p.name}</span>
                      <span className="text-[13px] text-muted-foreground">{p.note}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : open === "when" ? (
              <div className="flex h-full flex-col p-2.5">
                <p className="m-0 mb-3 text-[13px] text-muted-foreground">{value.nights && value.nights[0] === value.nights[1] ? "And the last night?" : "Pick your first night"}</p>
                <div className="grid grid-cols-7 gap-y-1">
                  {days.slice(0, 28).map((d, i) => {
                    const [a, b] = value.nights ?? [-1, -2];
                    const edge = i === a || i === b;
                    return (
                      <button
                        key={d.getTime()}
                        type="button"
                        aria-pressed={i >= a && i <= b}
                        aria-label={d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}
                        onClick={() => pickNight(i)}
                        className={cn(
                          "h-10 cursor-pointer border-0 bg-transparent p-0 text-[13px] text-fg tabular-nums outline-none transition-colors duration-150 focus-visible:bg-brand/14",
                          i > a && i < b ? "bg-brand/14" : "rounded-full hover:bg-accent",
                          edge && "bg-[oklch(from_var(--brand)_0.54_c_h)] font-semibold text-white hover:bg-[oklch(from_var(--brand)_0.54_c_h)]",
                          a !== b && i === a && "rounded-r-none",
                          a !== b && i === b && "rounded-l-none",
                        )}
                      >
                        {d.getDate()}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : open === "who" ? (
              <div className="flex flex-col gap-1 p-2.5">
                {(
                  [
                    ["adults", "Adults", "13 and over", 1],
                    ["children", "Children", "Up to 12", 0],
                  ] as const
                ).map(([k, name, note, least]) => (
                  <div key={k} className="flex h-16 items-center gap-3">
                    <span className="flex flex-1 flex-col">
                      <span className="font-medium">{name}</span>
                      <span className="text-[13px] text-muted-foreground">{note}</span>
                    </span>
                    <Btn aria-label={`Fewer ${name.toLowerCase()}`} disabled={value[k] <= least} onClick={() => put({ [k]: value[k] - 1 })} className="size-9 rounded-full p-0">
                      <MinusIcon weight="bold" className="size-3.5" />
                    </Btn>
                    <span aria-live="polite" className="w-5 text-center font-medium tabular-nums">
                      <Swap id={value[k]}>{value[k]}</Swap>
                    </span>
                    <Btn aria-label={`More ${name.toLowerCase()}`} disabled={value[k] >= 8} onClick={() => put({ [k]: value[k] + 1 })} className="size-9 rounded-full p-0">
                      <PlusIcon weight="bold" className="size-3.5" />
                    </Btn>
                  </div>
                ))}
              </div>
            ) : null}
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
