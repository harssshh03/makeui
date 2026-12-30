"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface LogoCloudProps {
  title: string;
  logos: { name: string; mark: React.ReactNode; href?: string }[];
  className?: string;
}

/** In their own colours, because that is how people know them. The one you point at hops. */
export function LogoCloud({ title, logos, className }: LogoCloudProps) {
  return (
    <section data-slot="logo-cloud" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg", className)}>
      <h2 className="m-0 text-center text-sm font-normal text-muted-foreground">{title}</h2>
      <ul className="m-0 mt-7 flex list-none flex-wrap items-center justify-center gap-x-9 gap-y-6 p-0 @3xl:gap-x-14">
        {logos.map((logo) => (
          <li key={logo.name}>
            <a
              href={logo.href}
              className="group/logo flex items-center gap-2.5 rounded-xl text-fg no-underline outline-none focus-visible:shadow-[var(--focus-ring)]"
            >
              <span aria-hidden="true" className="flex transition-[translate,rotate,scale] duration-400 ease-[cubic-bezier(.3,1.9,.45,1)] group-hover/logo:-translate-y-1 group-hover/logo:scale-115 group-hover/logo:-rotate-8 motion-reduce:transition-none [&>svg]:size-6.5">
                {logo.mark}
              </span>
              <span className="text-lg font-semibold tracking-[-0.03em] whitespace-nowrap">{logo.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
