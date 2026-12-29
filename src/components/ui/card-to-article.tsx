"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { XIcon } from "@phosphor-icons/react";

import { still } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CardToArticleProps {
  title: string;
  /** One line under the title. */
  note: string;
  image: { src: string; alt: string };
  children: React.ReactNode;
  className?: string;
}

/** The picture and the title keep their places and grow. Pull the story down or press Escape to put it back. */
export function CardToArticle({ title, note, image, children, className }: CardToArticleProps) {
  const id = React.useId();
  const reduced = useReducedMotion();
  const [open, setOpen] = React.useState(false);
  const opener = React.useRef<HTMLButtonElement>(null);
  const pull = useMotionValue(0);
  const shrink = useTransform(pull, [0, 220], [1, 0.92]);
  const spring = reduced ? still : ({ type: "spring", duration: 0.5, bounce: 0.1 } as const);
  const words = (big: boolean) => (
    <>
      <motion.span layoutId={`${id}-title`} transition={spring} className={cn("block w-fit leading-tight font-semibold tracking-[-0.03em]", big ? "text-3xl" : "text-xl")}>
        {title}
      </motion.span>
      <motion.span layoutId={`${id}-note`} transition={spring} className="mt-1 block w-fit text-sm text-white/90">
        {note}
      </motion.span>
    </>
  );
  return (
    <div data-slot="card-to-article" className={cn("w-full max-w-72", className)}>
      <motion.button
        ref={opener}
        layoutId={`${id}-card`}
        transition={spring}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        whileTap={reduced ? undefined : { scale: 0.98 }}
        style={{ borderRadius: 28, visibility: open ? "hidden" : "visible" }}
        className="relative block aspect-[4/5] w-full cursor-pointer overflow-hidden border-0 bg-accent p-0 text-left text-white shadow-[var(--shadow-tactile-raised)] outline-none focus-visible:brightness-108"
      >
        <motion.img layoutId={`${id}-image`} transition={spring} src={image.src} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />
        <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/65 to-transparent p-5 pt-20">{words(false)}</span>
      </motion.button>
      <BaseDialog.Root open={open} onOpenChange={setOpen}>
        <AnimatePresence>
          {open ? (
            <BaseDialog.Portal keepMounted>
              <BaseDialog.Backdrop render={<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} />} className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
              <BaseDialog.Popup finalFocus={opener} className="fixed inset-0 z-50 grid place-items-center overflow-hidden p-3 outline-none sm:p-6" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
                <motion.article
                  layoutId={`${id}-card`}
                  transition={spring}
                  style={{ borderRadius: 32, y: pull, scale: shrink }}
                  className="relative flex max-h-full w-full max-w-lg flex-col overflow-hidden bg-bg text-fg shadow-[var(--shadow-tactile-raised)]"
                >
                  <motion.div
                    drag={reduced ? false : "y"}
                    dragConstraints={{ top: 0, bottom: 0 }}
                    dragElastic={{ top: 0, bottom: 0.6 }}
                    onDrag={(_, info) => pull.set(Math.max(0, info.offset.y) * 0.5)}
                    onDragEnd={(_, info) => {
                      if (info.offset.y > 110 || info.velocity.y > 700) setOpen(false);
                      pull.set(0);
                    }}
                    className="relative aspect-[16/11] w-full shrink-0 cursor-grab touch-none text-white active:cursor-grabbing"
                  >
                    <motion.img layoutId={`${id}-image`} transition={spring} src={image.src} alt={image.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
                    <BaseDialog.Title render={<div />} className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/65 to-transparent p-6 pt-24">
                      {words(true)}
                    </BaseDialog.Title>
                  </motion.div>
                  <motion.div initial={{ opacity: 0, y: reduced ? 0 : 16 }} animate={{ opacity: 1, y: 0, transition: { delay: reduced ? 0 : 0.12, duration: 0.3 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="overflow-y-auto p-6 text-base leading-relaxed text-body [&>p]:mt-0 [&>p]:mb-4">
                    {children}
                  </motion.div>
                  <BaseDialog.Close aria-label="Close the story" className="absolute top-3 right-3 grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-black/35 text-white outline-none backdrop-blur-md transition-[background-color,scale] hover:bg-black/55 focus-visible:bg-black/70 active:scale-[0.94]">
                    <XIcon weight="bold" className="size-4" />
                  </BaseDialog.Close>
                </motion.article>
              </BaseDialog.Popup>
            </BaseDialog.Portal>
          ) : null}
        </AnimatePresence>
      </BaseDialog.Root>
    </div>
  );
}
