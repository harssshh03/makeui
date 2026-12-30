"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

export interface AvatarStackPerson {
  name: string;
  src?: string;
}

export interface AvatarGroupProps {
  people: AvatarStackPerson[];
  /** How many faces to show before the "+3" tile. */
  max?: number;
  size?: number;
  className?: string;
}

const TINTS = [
  "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-100",
  "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100",
  "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100",
  "bg-rose-100 text-rose-800 dark:bg-rose-900 dark:text-rose-100",
  "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-100",
  "bg-sky-100 text-sky-800 dark:bg-sky-900 dark:text-sky-100",
];

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const tint = (name: string) =>
  TINTS[Array.from(name).reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % TINTS.length];

/** Overlapping faces that fan out under the pointer and name whoever you hover. */
export function AvatarGroup({ people, max = 4, size = 36, className }: AvatarGroupProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const [named, setNamed] = React.useState<string | null>(null);
  const shown = people.slice(0, max);
  const rest = people.slice(max);
  const overlap = Math.round(size * 0.2);
  const spring = reduced
    ? { duration: 0 }
    : ({ type: "spring", stiffness: 420, damping: 28 } as const);

  const tile = (key: string, label: string, index: number, face: React.ReactNode) => (
    <motion.li
      key={key}
      aria-label={label}
      onPointerEnter={() => setNamed(key)}
      initial={false}
      animate={{
        // Moves by transform only, so the row never pushes its neighbours.
        x: open ? (index - (shown.length + (rest.length ? 1 : 0) - 1) / 2) * overlap : 0,
        y: named === key && !reduced ? -3 : 0,
      }}
      transition={spring}
      style={{ marginLeft: index ? -overlap : 0, zIndex: named === key ? 10 : index }}
      className="relative list-none"
    >
      {face}
      {named === key ? (
        <motion.span
          aria-hidden="true"
          initial={{ opacity: 0, y: reduced ? 0 : 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.12 }}
          className="pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 rounded-lg bg-bg px-2 py-1 text-xs font-medium whitespace-nowrap text-fg shadow-[var(--shadow-tactile-raised)] dark:bg-surface"
        >
          {label}
        </motion.span>
      ) : null}
    </motion.li>
  );

  const faceClass =
    "grid place-items-center overflow-hidden rounded-full ring-2 ring-bg select-none";
  const faceStyle = { width: size, height: size, fontSize: Math.round(size * 0.34) };

  return (
    <ul
      data-slot="avatar-group"
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => {
        setOpen(false);
        setNamed(null);
      }}
      className={cn("m-0 inline-flex p-0", className)}
    >
      {shown.map((person, i) =>
        tile(
          person.name,
          person.name,
          i,
          <span
            aria-hidden="true"
            className={cn(faceClass, "font-medium", tint(person.name))}
            style={faceStyle}
          >
            {person.src ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={person.src} alt="" className="size-full object-cover" />
            ) : (
              initials(person.name)
            )}
          </span>,
        ),
      )}
      {rest.length
        ? tile(
            "more",
            rest.length <= 3
              ? rest.map((p) => p.name).join(", ")
              : `${rest.length} more people`,
            shown.length,
            <span
              aria-hidden="true"
              className={cn(faceClass, "bg-accent font-medium text-fg")}
              style={faceStyle}
            >
              +{rest.length}
            </span>,
          )
        : null}
    </ul>
  );
}
