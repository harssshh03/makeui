"use client";

import * as React from "react";
import { CheckCircleIcon, InfoIcon, WarningIcon, WarningOctagonIcon, XIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AlertProps {
  /** What kind of message it is. */
  tone?: "note" | "good" | "careful" | "bad";
  title: string;
  children?: React.ReactNode;
  /** A button or two under the text. */
  action?: React.ReactNode;
  /** Shows a cross and runs when it is pressed. */
  onDismiss?: () => void;
  className?: string;
}

const TONES = {
  note: { box: "bg-brand/11", ink: "text-brand-text", icon: InfoIcon },
  good: { box: "bg-success/12", ink: "text-success", icon: CheckCircleIcon },
  careful: { box: "bg-[#e8a20c]/16", ink: "text-[#8a5a00] dark:text-[#f3c14b]", icon: WarningIcon },
  bad: { box: "bg-destructive/11", ink: "text-destructive", icon: WarningOctagonIcon },
} as const;

/** The colour, the shape of the icon and the words all say the same thing. */
export function Alert({ tone = "note", title, children, action, onDismiss, className }: AlertProps) {
  const { box, ink, icon: Icon } = TONES[tone];
  return (
    <div role={tone === "bad" ? "alert" : "status"} data-slot="alert" className={cn("flex w-full gap-3 rounded-[20px] p-4 text-left text-sm text-fg", box, className)}>
      <Icon weight="fill" aria-hidden="true" className={cn("mt-px size-5 shrink-0", ink)} />
      <div className="min-w-0 flex-1">
        <p className="m-0 leading-snug font-semibold">{title}</p>
        {children ? <div className="mt-0.5 leading-snug text-body">{children}</div> : null}
        {action ? <div className="mt-3 flex gap-2">{action}</div> : null}
      </div>
      {onDismiss ? (
        <Btn size="icon" tone="quiet" aria-label="Dismiss" onClick={onDismiss} className="-mt-1.5 -mr-1.5">
          <XIcon weight="bold" className="size-3.5" />
        </Btn>
      ) : null}
    </div>
  );
}
