"use client";

import * as React from "react";
import { CaretRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface SecondaryHeroProps {
  /** Where this page lives. */
  trail: { label: string; href: string }[];
  title: string;
  text: string;
  image: { src: string; alt: string };
  children?: React.ReactNode;
  className?: string;
}

/** A band of picture, not a wall of it, so the page starts right away. */
export function SecondaryHero({ trail, title, text, image, children, className }: SecondaryHeroProps) {
  return (
    <section data-slot="secondary-hero" className={cn("@container w-full rounded-4xl bg-bg p-3 text-fg", className)}>
      <div className="relative h-36 overflow-hidden rounded-[22px] bg-accent @3xl:h-48">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} alt={image.alt} className="size-full object-cover" />
      </div>
      <div className="grid gap-x-10 gap-y-5 px-5 pt-8 pb-9 @xl:grid-cols-[1.2fr_1fr] @xl:items-end @3xl:px-7 @3xl:pb-11">
        <div>
          <nav aria-label="Where you are" className="mb-3 flex items-center gap-1.5 text-sm text-muted-foreground">
            {trail.map((t, i) => (
              <React.Fragment key={t.label}>
                {i ? <CaretRightIcon weight="bold" className="size-3" /> : null}
                <a href={t.href} className="rounded-md text-inherit no-underline outline-none transition-colors hover:text-fg focus-visible:text-brand-text">
                  {t.label}
                </a>
              </React.Fragment>
            ))}
          </nav>
          <h1 className="m-0 max-w-[14ch] text-[clamp(2rem,6.4cqw,3.5rem)] leading-[1.02] font-semibold tracking-[-0.045em] text-balance">{title}</h1>
        </div>
        <div>
          <p className="m-0 max-w-md text-base leading-relaxed text-body">{text}</p>
          {children ? <div className="mt-5">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
