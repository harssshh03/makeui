"use client";

import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CalendarBlankIcon,
  CalendarPlusIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  MapPinIcon,
} from "@phosphor-icons/react";
import { siGooglemeet, siZoom } from "simple-icons";

import { cn } from "@/lib/utils";

/* Days are plain local dates at noon, so daylight saving never shifts one. */
const day = (y: number, m: number, d: number) => new Date(y, m, d, 12);
const addDays = (date: Date, n: number) =>
  day(date.getFullYear(), date.getMonth(), date.getDate() + n);
/** Same day in another month, held to that month's last day. */
const addMonths = (date: Date, n: number) => {
  const last = day(date.getFullYear(), date.getMonth() + n + 1, 0).getDate();
  return day(date.getFullYear(), date.getMonth() + n, Math.min(date.getDate(), last));
};
const stamp = (date: Date) =>
  date.getFullYear() * 10000 + date.getMonth() * 100 + date.getDate();
const monthIndex = (date: Date) => date.getFullYear() * 12 + date.getMonth();

export interface CalendarProps {
  value: Date | null;
  onValueChange: (date: Date) => void;
  min?: Date;
  max?: Date;
  locale?: string;
  /** 0 is Sunday, 1 is Monday. */
  weekStartsOn?: 0 | 1;
  /** Days that still have room get a small dot. Days without are dimmed. */
  isFree?: (date: Date) => boolean;
  /** Move focus to the selected day on mount. */
  autoFocus?: boolean;
  className?: string;
}

/** Month grid with full keyboard support: arrows, Home/End, Page Up/Down. */
export function Calendar({
  value,
  onValueChange,
  min,
  max,
  locale = "en-US",
  weekStartsOn = 1,
  isFree,
  autoFocus = false,
  className,
}: CalendarProps) {
  const reduced = useReducedMotion();
  const pill = React.useId();
  const grid = React.useRef<HTMLDivElement>(null);
  const [today] = React.useState(() => {
    const now = new Date();
    return day(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const [focused, setFocused] = React.useState<Date>(value ?? today);
  const [direction, setDirection] = React.useState(1);
  const moveFocus = React.useRef(autoFocus);

  const first = day(focused.getFullYear(), focused.getMonth(), 1);
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
  const weeks = Array.from({ length: 6 }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => addDays(start, w * 7 + d)),
  );
  const outOfRange = (d: Date) =>
    Boolean((min && stamp(d) < stamp(min)) || (max && stamp(d) > stamp(max)));

  const go = (next: Date, focus = false) => {
    let target = next;
    if (min && stamp(target) < stamp(min)) target = min;
    if (max && stamp(target) > stamp(max)) target = max;
    if (monthIndex(target) !== monthIndex(focused))
      setDirection(monthIndex(target) > monthIndex(focused) ? 1 : -1);
    moveFocus.current = focus;
    setFocused(target);
  };

  React.useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    grid.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${stamp(focused)}"]`)
      ?.focus();
  }, [focused]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    const column = (focused.getDay() - weekStartsOn + 7) % 7;
    const moves: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focused, -1),
      ArrowRight: () => addDays(focused, 1),
      ArrowUp: () => addDays(focused, -7),
      ArrowDown: () => addDays(focused, 7),
      Home: () => addDays(focused, -column),
      End: () => addDays(focused, 6 - column),
      PageUp: () => addMonths(focused, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focused, event.shiftKey ? 12 : 1),
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    go(move(), true);
  };

  const title = first.toLocaleDateString(locale, { month: "long", year: "numeric" });
  const navClass =
    "grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-body outline-none transition-colors hover:bg-surface hover:text-fg focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-30";

  return (
    <div data-slot="calendar" className={cn("w-[17.5rem] text-fg", className)}>
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous month"
          disabled={Boolean(min && monthIndex(min) >= monthIndex(first))}
          onClick={() => go(addMonths(focused, -1))}
          className={navClass}
        >
          <CaretLeftIcon weight="bold" className="size-4" aria-hidden="true" />
        </button>
        <span aria-live="polite" className="text-sm font-semibold">
          {title}
        </span>
        <button
          type="button"
          aria-label="Next month"
          disabled={Boolean(max && monthIndex(max) <= monthIndex(first))}
          onClick={() => go(addMonths(focused, 1))}
          className={navClass}
        >
          <CaretRightIcon weight="bold" className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={grid}
        role="grid"
        aria-label={title}
        onKeyDown={onKeyDown}
        className="overflow-hidden"
      >
        <div role="row" className="grid grid-cols-7">
          {weeks[0]!.map((d) => (
            <span
              key={d.getDay()}
              role="columnheader"
              aria-label={d.toLocaleDateString(locale, { weekday: "long" })}
              className="grid h-8 place-items-center text-xs text-muted-foreground"
            >
              {d.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2)}
            </span>
          ))}
        </div>
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={monthIndex(first)}
            role="presentation"
            custom={direction}
            variants={{
              enter: (dir: number) => (reduced ? { opacity: 0 } : { x: dir * 48, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => (reduced ? { opacity: 0 } : { x: dir * -48, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduced ? { duration: 0.1 } : { type: "spring", stiffness: 420, damping: 38 }
            }
          >
            {weeks.map((week, w) => (
              <div key={w} role="row" className="grid grid-cols-7">
                {week.map((d) => {
                  const selected = value !== null && stamp(value) === stamp(d);
                  const outside = d.getMonth() !== first.getMonth();
                  const isToday = stamp(d) === stamp(today);
                  const free = isFree && !outside && !outOfRange(d) ? isFree(d) : undefined;
                  return (
                    <div
                      key={stamp(d)}
                      role="gridcell"
                      aria-selected={selected}
                      className="grid place-items-center"
                    >
                      {outside ? (
                        <span
                          aria-hidden="true"
                          className="grid size-10 place-items-center text-sm text-muted-foreground opacity-40 tabular-nums"
                        >
                          {d.getDate()}
                        </span>
                      ) : (
                        <button
                          type="button"
                          data-day={stamp(d)}
                          tabIndex={stamp(d) === stamp(focused) ? 0 : -1}
                          disabled={outOfRange(d)}
                          aria-label={d.toLocaleDateString(locale, { dateStyle: "full" })}
                          aria-current={isToday ? "date" : undefined}
                          onClick={() => {
                            setFocused(d);
                            onValueChange(d);
                          }}
                          className={cn(
                            "relative isolate grid size-10 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-sm tabular-nums outline-none transition-colors focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:line-through disabled:opacity-35",
                            selected
                              ? "font-semibold text-bg"
                              : "text-fg hover:bg-surface",
                            isToday && !selected && "font-bold",
                            free === false && "text-muted-foreground",
                          )}
                        >
                          {selected ? (
                            <motion.span
                              layoutId={reduced ? undefined : `${pill}-day`}
                              transition={{ type: "spring", stiffness: 460, damping: 34 }}
                              className="absolute inset-0.5 -z-10 rounded-lg bg-fg"
                            />
                          ) : null}
                          {d.getDate()}
                          {free ? (
                            <span
                              aria-hidden="true"
                              className="absolute bottom-1 size-1 rounded-full bg-emerald-500"
                            />
                          ) : null}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export interface DatePickerProps extends Omit<CalendarProps, "autoFocus"> {
  label: string;
  placeholder?: string;
}

/** Button that opens a calendar. Closes and returns focus once a day is picked. */
export function DatePicker({
  label,
  placeholder = "Pick a date",
  value,
  onValueChange,
  locale = "en-US",
  className,
  ...calendar
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const text = value?.toLocaleDateString(locale, { dateStyle: "medium" });

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={text ? `${label}: ${text}` : label}
        data-slot="date-picker"
        className={cn(
          "inline-flex h-10 min-w-44 cursor-pointer items-center gap-2.5 rounded-lg bg-bg px-3 text-sm font-medium shadow-[var(--shadow-tactile-surface)] outline-none transition-colors hover:bg-surface focus-visible:shadow-[var(--focus-ring)] data-[popup-open]:bg-surface",
          value ? "text-fg" : "text-muted-foreground",
          className,
        )}
      >
        <CalendarBlankIcon weight="bold" className="size-4 text-muted-foreground" aria-hidden="true" />
        {text ?? placeholder}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="start" className="z-50">
          <Popover.Popup
            aria-label={label}
            initialFocus={false}
            className="origin-[var(--transform-origin)] rounded-xl bg-bg p-3 shadow-[var(--shadow-tactile-raised)] outline-none transition-[scale,opacity] duration-200 ease-[cubic-bezier(.23,1,.32,1)] data-[ending-style]:scale-[0.97] data-[ending-style]:opacity-0 data-[ending-style]:duration-120 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:transition-none"
          >
            <Calendar
              {...calendar}
              autoFocus
              locale={locale}
              value={value}
              onValueChange={(next) => {
                onValueChange(next);
                setOpen(false);
              }}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}

/* ------------------------------------------------------------------ */
/* Meeting picker                                                      */
/* ------------------------------------------------------------------ */

export interface MeetingPlace {
  id: string;
  label: string;
  /** Shown on the ticket once booked, such as "Link in your invite". */
  detail: string;
  icon: React.ReactNode;
}

const glyph = (path: string, color: string) => (
  <svg viewBox="0 0 24 24" fill={color} aria-hidden="true" className="size-5">
    <path d={path} />
  </svg>
);

export const MEETING_PLACES: MeetingPlace[] = [
  {
    id: "meet",
    label: "Google Meet",
    detail: "Meet link in your invite",
    icon: glyph(siGooglemeet.path, "#00897b"),
  },
  {
    id: "zoom",
    label: "Zoom",
    detail: "Zoom link in your invite",
    icon: glyph(siZoom.path, "#0b5cff"),
  },
  {
    id: "slack",
    label: "Slack huddle",
    detail: "Huddle starts in your shared channel",
    icon: (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="size-5">
        <path fill="#e01e5a" d="M5.1 15.2a2.5 2.5 0 1 1-2.5-2.5h2.5zm1.3 0a2.5 2.5 0 0 1 5 0v6.3a2.5 2.5 0 1 1-5 0z" />
        <path fill="#36c5f0" d="M8.9 5.1a2.5 2.5 0 1 1 2.5-2.5v2.5zm0 1.3a2.5 2.5 0 0 1 0 5H2.6a2.5 2.5 0 1 1 0-5z" />
        <path fill="#2eb67d" d="M18.9 8.9a2.5 2.5 0 1 1 2.5 2.5h-2.5zm-1.3 0a2.5 2.5 0 0 1-5 0V2.6a2.5 2.5 0 1 1 5 0z" />
        <path fill="#ecb22e" d="M15.1 18.9a2.5 2.5 0 1 1-2.5 2.5v-2.5zm0-1.3a2.5 2.5 0 0 1 0-5h6.3a2.5 2.5 0 1 1 0 5z" />
      </svg>
    ),
  },
  {
    id: "office",
    label: "In person",
    detail: "Address in your invite",
    icon: <MapPinIcon className="size-5 text-[#e5484d]" aria-hidden="true" />,
  },
];

export interface Meeting {
  start: Date;
  minutes: number;
  place: MeetingPlace;
}

export interface MeetingPickerProps {
  title?: string;
  /** Lengths to offer, in minutes. */
  durations?: number[];
  places?: MeetingPlace[];
  /** Free start times on a day. Return an empty list for a day off. */
  getSlots?: (day: Date, minutes: number) => Date[];
  onBook?: (meeting: Meeting) => void | Promise<void>;
  locale?: string;
  className?: string;
}

/** Weekdays, nine to five, with a few gaps so it looks lived in. */
function sampleSlots(date: Date, minutes: number) {
  const weekday = date.getDay();
  if (weekday === 0 || weekday === 6) return [];
  const slots: Date[] = [];
  for (let m = 9 * 60; m + minutes <= 17 * 60; m += Math.max(30, minutes)) {
    if ((date.getDate() * 7 + m / 30) % 5 < 2) continue;
    slots.push(new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, m));
  }
  return slots.filter((slot) => slot.getTime() > Date.now());
}

const utc = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, "");

/** A calendar file that Google, Apple and Outlook calendars all open. */
function calendarFile(title: string, { start, minutes, place }: Meeting) {
  const end = new Date(start.getTime() + minutes * 60000);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Meeting picker//EN",
    "BEGIN:VEVENT",
    `UID:${utc(start)}-${place.id}`,
    `DTSTAMP:${utc(new Date())}`,
    `DTSTART:${utc(start)}`,
    `DTEND:${utc(end)}`,
    `SUMMARY:${title.replace(/([,;\\])/g, "\\$1")}`,
    `LOCATION:${place.label}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}

/** Books a call: how long, where, which day, what time. Ends on a ticket you can add to a calendar. */
export function MeetingPicker({
  title = "Design review",
  durations = [15, 30, 60],
  places = MEETING_PLACES,
  getSlots = sampleSlots,
  onBook,
  locale = "en-US",
  className,
}: MeetingPickerProps) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const [minutes, setMinutes] = React.useState(durations[1] ?? durations[0] ?? 30);
  const [placeId, setPlaceId] = React.useState(places[0]!.id);
  const [date, setDate] = React.useState<Date | null>(null);
  const [slot, setSlot] = React.useState<Date | null>(null);
  const [state, setState] = React.useState<"picking" | "booking" | "booked" | "failed">("picking");
  const [today] = React.useState(() => new Date());
  const place = places.find((p) => p.id === placeId) ?? places[0]!;
  const slots = date ? getSlots(date, minutes) : [];
  const spring = reduced ? { duration: 0 } : ({ type: "spring", stiffness: 420, damping: 34 } as const);

  const time = (d: Date) => d.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" });
  const zone = Intl.DateTimeFormat(locale, { timeZoneName: "long" })
    .formatToParts(today)
    .find((part) => part.type === "timeZoneName")?.value;

  const book = async () => {
    if (!slot) return;
    setState("booking");
    try {
      await onBook?.({ start: slot, minutes, place });
      setState("booked");
    } catch {
      setState("failed");
    }
  };

  const download = () => {
    if (!slot) return;
    const url = URL.createObjectURL(
      new Blob([calendarFile(title, { start: slot, minutes, place })], { type: "text/calendar" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = `${title.toLowerCase().replace(/\W+/g, "-")}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const card =
    "rounded-3xl bg-bg text-fg shadow-[var(--shadow-tactile-surface)]";

  if (state === "booked" && slot) {
    const end = new Date(slot.getTime() + minutes * 60000);
    return (
      <motion.div
        role="status"
        data-slot="meeting-picker"
        initial={reduced ? false : { opacity: 0, rotate: -4, y: 24, scale: 0.94 }}
        animate={{ opacity: 1, rotate: 0, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18 }}
        className={cn(card, "relative w-full max-w-sm", className)}
      >
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="m-0 text-[13px] text-muted-foreground">You’re booked</p>
              <h3 className="mt-1 text-xl font-semibold tracking-tight">{title}</h3>
            </div>
            <motion.span
              initial={reduced ? false : { scale: 0, rotate: -120 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 380, damping: 14, delay: reduced ? 0 : 0.18 }}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-emerald-600 text-white"
            >
              <CheckIcon className="size-5" aria-hidden="true" />
            </motion.span>
          </div>
          <p className="mt-6 mb-0 text-3xl font-semibold tracking-tight">{time(slot)}</p>
          <p className="mt-1 mb-0 text-sm text-body">
            {slot.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" })}, until{" "}
            {time(end)}
          </p>
        </div>
        {/* The tear line, with a bite out of each side. */}
        <div
          aria-hidden="true"
          className="mx-6 border-t-2 border-dotted border-line-strong before:absolute before:left-0 before:-mt-2.5 before:h-5 before:w-2.5 before:rounded-r-full before:bg-surface before:content-[''] after:absolute after:right-0 after:-mt-2.5 after:h-5 after:w-2.5 after:rounded-l-full after:bg-surface after:content-['']"
        />
        <div className="p-6">
          <p className="m-0 flex items-center gap-3 text-sm">
            {place.icon}
            <span>
              <span className="block font-medium">{place.label}</span>
              <span className="block text-[13px] text-muted-foreground">{place.detail}</span>
            </span>
          </p>
          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={download}
              className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-fg text-sm font-medium text-bg outline-none transition-[opacity,scale] hover:opacity-85 active:scale-[0.97] focus-visible:shadow-[var(--focus-ring)]"
            >
              <CalendarPlusIcon weight="bold" className="size-4" aria-hidden="true" />
              Add to calendar
            </button>
            <button
              type="button"
              onClick={() => {
                setState("picking");
                setSlot(null);
              }}
              className="h-10 cursor-pointer rounded-xl border-0 bg-accent px-4 text-sm font-medium text-fg outline-none transition-colors hover:bg-line-strong focus-visible:shadow-[var(--focus-ring)]"
            >
              Change
            </button>
          </div>
        </div>
      </motion.div>
    );
  }

  const legend = "pb-2 text-[13px] font-medium text-muted-foreground";
  return (
    <div
      data-slot="meeting-picker"
      className={cn(card, "w-full max-w-[19.5rem] overflow-hidden sm:max-w-[43rem]", className)}
    >
      <div className="grid sm:grid-cols-[13.5rem_1fr]">
        <div className="flex flex-col gap-6 bg-surface/60 p-5">
          <h3 className="m-0 text-lg font-semibold tracking-tight">{title}</h3>

          <fieldset className="min-w-0 border-0 p-0">
            <legend className={legend}>How long</legend>
            <div className="flex gap-1.5">
              {durations.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={n === minutes}
                  aria-label={`${n} minutes`}
                  onClick={() => {
                    setMinutes(n);
                    setSlot(null);
                  }}
                  className={cn(
                    "relative isolate h-9 flex-1 cursor-pointer rounded-lg border-0 bg-transparent text-[13px] font-medium outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                    n === minutes ? "text-fg" : "text-body hover:text-fg",
                  )}
                >
                  {n === minutes ? (
                    <motion.span
                      layoutId={`${id}-length`}
                      transition={spring}
                      className="absolute inset-0 -z-10 rounded-lg bg-accent"
                    />
                  ) : null}
                  {n} min
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="min-w-0 border-0 p-0">
            <legend className={legend}>Where</legend>
            <div className="-mx-2 grid gap-0.5">
              {places.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={p.id === placeId}
                  onClick={() => setPlaceId(p.id)}
                  className={cn(
                    "group/place relative isolate flex h-10 cursor-pointer items-center gap-3 rounded-xl border-0 bg-transparent px-2.5 text-left text-sm outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                    p.id === placeId ? "font-medium text-fg" : "text-body hover:text-fg",
                  )}
                >
                  {p.id === placeId ? (
                    <motion.span
                      layoutId={`${id}-place`}
                      transition={spring}
                      className="absolute inset-0 -z-10 rounded-xl bg-accent"
                    />
                  ) : null}
                  <span className="transition-transform duration-300 ease-[cubic-bezier(.34,1.8,.64,1)] group-hover/place:scale-115 group-hover/place:-rotate-6 motion-reduce:transform-none">
                    {p.icon}
                  </span>
                  {p.label}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="flex min-w-0 flex-col p-4 sm:p-5">
          <AnimatePresence mode="wait" initial={false}>
            {date ? (
              <motion.div
                key="times"
                initial={{ opacity: 0, x: reduced ? 0 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : 20 }}
                transition={{ duration: 0.16 }}
                className="flex min-h-[21rem] flex-1 flex-col"
              >
                <div className="mb-4 flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Back to the calendar"
                    autoFocus
                    onClick={() => {
                      setDate(null);
                      setSlot(null);
                    }}
                    className="-ml-1 grid size-9 cursor-pointer place-items-center rounded-lg border-0 bg-transparent text-body outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
                  >
                    <CaretLeftIcon weight="bold" className="size-4" aria-hidden="true" />
                  </button>
                  <h4 className="m-0 text-sm font-semibold">
                    {date.toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" })}
                  </h4>
                </div>
                {slots.length ? (
                  <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3">
                    {slots.map((s, i) => {
                      const on = slot?.getTime() === s.getTime();
                      return (
                        <motion.li
                          key={s.getTime()}
                          initial={reduced ? false : { opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ ...spring, delay: reduced ? 0 : i * 0.018 }}
                        >
                          <button
                            type="button"
                            aria-pressed={on}
                            onClick={() => setSlot(on ? null : s)}
                            className={cn(
                              "h-10 w-full cursor-pointer rounded-xl border-0 text-[13px] font-medium tabular-nums outline-none transition-[background-color,color,scale] active:scale-95 focus-visible:shadow-[var(--focus-ring)]",
                              on ? "bg-fg text-bg" : "bg-accent text-fg hover:bg-line-strong",
                            )}
                          >
                            {time(s)}
                          </button>
                        </motion.li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="m-0 grid flex-1 place-items-center text-sm text-muted-foreground">
                    Nothing free that day. Try another.
                  </p>
                )}
                <div className="mt-auto pt-5">
                  {state === "failed" ? (
                    <p role="alert" className="mb-2 text-[13px] text-destructive">
                      That didn’t go through. Try again.
                    </p>
                  ) : null}
                  <button
                    type="button"
                    disabled={!slot || state === "booking"}
                    onClick={() => void book()}
                    className="h-11 w-full cursor-pointer rounded-xl border-0 bg-fg text-sm font-medium text-bg outline-none transition-[opacity,scale] hover:opacity-85 active:scale-[0.98] focus-visible:shadow-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    {state === "booking"
                      ? "Booking"
                      : slot
                        ? `Book ${time(slot)} on ${place.label === "In person" ? "site" : place.label}`
                        : "Pick a time"}
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="days"
                initial={{ opacity: 0, x: reduced ? 0 : -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: reduced ? 0 : -20 }}
                transition={{ duration: 0.16 }}
                className="flex flex-1 flex-col items-center"
              >
                <Calendar
                  value={date}
                  onValueChange={setDate}
                  min={today}
                  locale={locale}
                  isFree={(d) => getSlots(d, minutes).length > 0}
                  className="sm:w-full sm:max-w-[22rem]"
                />
              </motion.div>
            )}
          </AnimatePresence>
          <p className="mt-3 mb-0 text-center text-xs text-muted-foreground" suppressHydrationWarning>
            Times in {zone}
          </p>
        </div>
      </div>
    </div>
  );
}
