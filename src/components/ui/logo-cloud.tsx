"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface LogoCloudProps {
  title: string;
  logos: { name: string; mark: React.ReactNode; href?: string }[];
  className?: string;
}

/** One ink for all of them. The one you point at comes forward. */
export function LogoCloud({ title, logos, className }: LogoCloudProps) {
  return (
    <section data-slot="logo-cloud" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg", className)}>
      <h2 className="m-0 text-center text-sm font-normal text-muted-foreground">{title}</h2>
      <ul className="group m-0 mt-7 flex list-none flex-wrap items-center justify-center gap-x-9 gap-y-6 p-0 @3xl:gap-x-14">
        {logos.map((logo) => (
          <li key={logo.name}>
            <a
              href={logo.href}
              className="flex items-center gap-2 text-body no-underline outline-none transition-[opacity,color] duration-200 focus-visible:text-brand-text [@media(hover:hover)]:group-hover:opacity-45 [@media(hover:hover)]:hover:text-fg [@media(hover:hover)]:hover:opacity-100!"
            >
              <span aria-hidden="true" className="flex [&>svg]:size-6">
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
