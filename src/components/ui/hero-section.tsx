"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface HeroSectionProps {
  title: string;
  text: string;
  action: { label: string; href: string };
  /** A few quiet words next to the button, such as “Free for 30 days”. */
  aside?: string;
  image: { src: string; alt: string };
  /** Your product, laid over the picture. */
  children?: React.ReactNode;
  className?: string;
}

/** Words first, then the picture opens up underneath and your product settles on it. */
export function HeroSection({ title, text, action, aside, image, children, className }: HeroSectionProps) {
  const reduced = useReducedMotion();
  const rise = (i: number) => ({
    initial: reduced ? (false as const) : { opacity: 0, y: 14, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    transition: { duration: 0.55, delay: i * 0.07, ease: [0.2, 0, 0, 1] as const },
  });
  return (
    <section data-slot="hero-section" className={cn("@container w-full rounded-4xl bg-bg p-3 text-fg", className)}>
      <div className="px-5 pt-12 pb-10 @3xl:px-10 @3xl:pt-20 @3xl:pb-14">
        <motion.h1 {...rise(0)} className="m-0 max-w-[13ch] text-[clamp(2.5rem,9cqw,5.25rem)] leading-[0.98] font-semibold tracking-[-0.05em] text-balance">
          {title}
        </motion.h1>
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
          <motion.p {...rise(1)} className="m-0 max-w-96 text-base leading-relaxed text-body @3xl:text-lg">
            {text}
          </motion.p>
          <motion.div {...rise(2)} className="flex items-center gap-4">
            <a
              href={action.href}
              className="group flex h-12 items-center gap-2 rounded-2xl tactile bg-key text-key-fg px-6 text-[15px] font-medium no-underline outline-none transition-[background-color,scale] hover:brightness-108 focus-visible:shadow-[var(--focus-ring)] active:scale-[0.96]"
            >
              {action.label}
              <ArrowRightIcon weight="bold" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
            </a>
            {aside ? <span className="text-sm text-muted-foreground">{aside}</span> : null}
          </motion.div>
        </div>
      </div>
      <motion.div
        initial={reduced ? false : { clipPath: "inset(12% 8% 0% 8% round 40px)", opacity: 0 }}
        animate={{ clipPath: "inset(0% 0% 0% 0% round 22px)", opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.15, ease: [0.2, 0, 0, 1] }}
        className="relative flex min-h-80 items-end justify-center overflow-hidden rounded-[22px] bg-accent @3xl:min-h-[30rem]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.src} alt={image.alt} className="absolute inset-0 size-full object-cover" />
        {children ? (
          <motion.div initial={reduced ? false : { opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", duration: 0.8, bounce: 0.15, delay: 0.45 }} className="relative w-full px-4 pt-16">
            {children}
          </motion.div>
        ) : null}
      </motion.div>
    </section>
  );
}
