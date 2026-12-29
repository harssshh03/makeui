"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface GroupButton {
  id: string;
  label: string;
  icon?: React.ReactNode;
  /** Shows only the icon. The label stays for screen readers. */
  iconOnly?: boolean;
  disabled?: boolean;
}

export interface ButtonGroupProps {
  /** Name of the group, for screen readers. */
  label: string;
  buttons: GroupButton[];
  /** Called with the id of the button that was pressed. */
  onPress: (id: string) => void;
  className?: string;
}

/** Actions that belong together. The highlight walks with your pointer from one to the next. */
export function ButtonGroup({ label, buttons, onPress, className }: ButtonGroupProps) {
  const spring = useSettle();
  const id = React.useId();
  const [over, setOver] = React.useState<string | null>(null);
  return (
    <div
      role="group"
      aria-label={label}
      data-slot="button-group"
      onPointerLeave={() => setOver(null)}
      className={cn("inline-flex rounded-2xl bg-bg p-1 text-sm shadow-[var(--shadow-tactile-surface)]", className)}
    >
      {buttons.map((b) => (
        <button
          key={b.id}
          type="button"
          disabled={b.disabled}
          aria-label={b.iconOnly ? b.label : undefined}
          title={b.iconOnly ? b.label : undefined}
          onClick={() => onPress(b.id)}
          onPointerEnter={(e) => e.pointerType === "mouse" && setOver(b.id)}
          className={cn(
            "relative isolate flex h-9 cursor-pointer items-center gap-2 rounded-xl border-0 bg-transparent font-medium text-fg outline-none transition-[scale,opacity] duration-150 active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:shadow-[var(--focus-ring)] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-4",
            b.iconOnly ? "w-9 justify-center" : "px-3.5",
          )}
        >
          {over === b.id ? (
            <motion.span layoutId={`${id}-over`} transition={spring} className="absolute inset-0 -z-10 rounded-xl bg-accent" />
          ) : null}
          {b.icon}
          {b.iconOnly ? null : b.label}
        </button>
      ))}
    </div>
  );
}
