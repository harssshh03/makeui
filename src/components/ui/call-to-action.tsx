"use client";

import { motion, useReducedMotion, useSpring } from "motion/react";
import { ArrowRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface CallToActionProps {
  title: string;
  text?: string;
  action: { label: string; href: string };
  image: { src: string; alt: string };
  className?: string;
}

/** The picture leans a little as your pointer moves, like looking out of a window. */
export function CallToAction({ title, text, action, image, className }: CallToActionProps) {
  const reduced = useReducedMotion();
  const x = useSpring(0, { stiffness: 90, damping: 20 });
  const y = useSpring(0, { stiffness: 90, damping: 20 });
  return (
    <section
      data-slot="call-to-action"
      onPointerMove={(e) => {
        if (reduced || e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        x.set(((e.clientX - box.left) / box.width - 0.5) * -22);
        y.set(((e.clientY - box.top) / box.height - 0.5) * -16);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={cn("@container relative isolate w-full overflow-hidden rounded-4xl text-white", className)}
    >
      <motion.img src={image.src} alt={image.alt} style={{ x, y, scale: 1.08 }} className="absolute inset-0 -z-20 size-full object-cover" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_50%_60%,rgb(0_0_0/.55),rgb(0_0_0/.12)_75%)]" />
      <div className="flex min-h-96 flex-col items-center justify-center px-6 py-16 text-center">
        <h2 className="m-0 max-w-[13ch] text-[clamp(2.25rem,8cqw,4.5rem)] leading-[1] font-semibold tracking-[-0.05em] text-balance [text-shadow:0_1px_24px_rgb(0_0_0/.25)]">{title}</h2>
        {text ? <p className="mt-5 mb-0 max-w-sm text-base leading-relaxed text-white/90 @3xl:text-lg">{text}</p> : null}
        <a
          href={action.href}
          className="group mt-8 flex h-12 items-center gap-2 rounded-2xl bg-white px-6 text-[15px] font-medium text-[#1b1b1f] no-underline outline-none transition-[background-color,scale] hover:bg-white/90 focus-visible:shadow-[0_0_24px_8px_rgb(255_255_255/.5)] active:scale-[0.96]"
        >
          {action.label}
          <ArrowRightIcon weight="bold" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </a>
      </div>
    </section>
  );
}
