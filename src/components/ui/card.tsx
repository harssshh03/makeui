"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface CardProps extends Omit<React.ComponentProps<"article">, "title"> {
  title: React.ReactNode;
  /** Quiet line under the title. */
  note?: React.ReactNode;
  /** A picture or a video for the top. It is cropped to fit. */
  media?: React.ReactNode;
  /** Sits at the bottom right, such as a button. */
  action?: React.ReactNode;
  /** Sits at the bottom left, such as a price. */
  meta?: React.ReactNode;
  /** Makes the whole card a link. The action can still be pressed by itself. */
  href?: string;
}

/** The picture sits inside the padding, so its corners follow the corners of the card. */
export function Card({ title, note, media, action, meta, href, children, className, ...props }: CardProps) {
  return (
    <article
      data-slot="card"
      className={cn(
        "group relative w-full max-w-80 rounded-3xl bg-bg p-2 text-sm text-fg shadow-[var(--shadow-tactile-surface)] transition-shadow duration-250 has-[a[data-cover]:focus-visible]:shadow-[var(--focus-ring)]",
        href && "[@media(hover:hover)]:hover:shadow-[var(--shadow-tactile-raised)]",
        className,
      )}
      {...props}
    >
      {media ? (
        <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-accent [&>*]:size-full [&>*]:object-cover [&>*]:transition-transform [&>*]:duration-500 [&>*]:ease-[cubic-bezier(.2,0,0,1)] [@media(hover:hover)]:group-hover:[&>*]:scale-[1.03] motion-reduce:[&>*]:transform-none">
          {media}
        </div>
      ) : null}
      <div className="p-3">
        <h3 className="m-0 text-base leading-snug font-semibold tracking-[-0.01em]">
          {href ? (
            <a data-cover href={href} className="text-inherit no-underline outline-none after:absolute after:inset-0 after:rounded-3xl after:content-['']">
              {title}
            </a>
          ) : (
            title
          )}
        </h3>
        {note ? <p className="mt-1 mb-0 leading-relaxed text-pretty text-muted-foreground">{note}</p> : null}
        {children}
        {action || meta ? (
          <div className="mt-4 flex min-h-9 items-center justify-between gap-3">
            <span className="text-muted-foreground tabular-nums">{meta}</span>
            <span className="relative">{action}</span>
          </div>
        ) : null}
      </div>
    </article>
  );
}
