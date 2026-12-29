"use client";
import * as React from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { XIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface StoryItem { id: string; tag: string; title: string; author: string; date: string; readTime: string; image: string; excerpt: string; quote: string; body: string }

const story = (id: string, tag: string, title: string, author: string, date: string, readTime: string, excerpt: string, quote: string, body: string): StoryItem =>
  ({ id, tag, title, author, date, readTime, excerpt, quote, body, image: `/images/nature/${id}-1600.avif` });

const DEFAULT_STORIES = [
  story("cabin", "Mornings", "A desk with no walls", "Harsh Verma", "Sep 14, 2026", "4 min read", "Cold air, still water, and no notifications before seven.", "Nothing wakes you up faster than a lake that has not moved yet.", "The boathouse stayed quiet while the peaks warmed up. A slow morning walk changes how the rest of the day feels."),
  story("poppies", "Outside", "Walk through tall grass", "Maya Lin", "Aug 28, 2026", "3 min read", "Red flowers, a pale sky, and nowhere to be.", "The best reset has no app.", "Sometimes the best break between builds is stepping away from every screen until your shoulders finally drop."),
  story("stars", "Night", "Wide awake after midnight", "Arjun Rao", "Oct 04, 2026", "5 min read", "The sky keeps better hours than the build server.", "It was a missing min-width the entire time.", "Every late session starts with confidence and ends with checking one overflowing child. Then you look up."),
  story("shore", "Focus", "One wave at a time", "Claire Martin", "Nov 12, 2026", "3 min read", "A quiet beach, a short list, and one clear task.", "Small steps and clean commits go together.", "The tide does not multitask. One clear thing on the screen beats five open tabs every single afternoon."),
];

export function ExpandableCard({ stories = DEFAULT_STORIES, className }: { stories?: StoryItem[]; className?: string }) {
  const [open, setOpen] = React.useState<StoryItem | null>(null);
  const uid = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", key); };
  }, [open]);

  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", duration: 0.55, bounce: 0.14 }}>
      <div className={cn("grid w-full max-w-2xl gap-3.5 sm:grid-cols-2", className)}>
        {stories.map((s) => (
          <motion.button key={s.id} type="button" layoutId={`${uid}${s.id}`} onClick={() => setOpen(s)} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} style={{ borderRadius: 16 }} className="relative h-48 overflow-hidden text-left text-white">
            <motion.img layoutId={`${uid}${s.id}img`} src={s.image} alt="" className="absolute inset-0 size-full object-cover" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/5" />
            <motion.span layoutId={`${uid}${s.id}title`} layout="position" className="absolute bottom-4 left-4 text-sm font-semibold">{s.title}</motion.span>
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(null)} className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
            <motion.article layoutId={`${uid}${open.id}`} role="dialog" aria-modal="true" aria-label={open.title} style={{ borderRadius: 20 }} className="relative max-h-[88dvh] w-full max-w-lg overflow-y-auto bg-bg text-fg shadow-2xl">
              <div className="relative h-60 overflow-hidden text-white">
                <motion.img layoutId={`${uid}${open.id}img`} src={open.image} alt={open.title} className="absolute inset-0 size-full object-cover" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                <motion.h2 layoutId={`${uid}${open.id}title`} layout="position" className="absolute bottom-5 left-5 text-xl font-semibold">{open.title}</motion.h2>
                <button type="button" autoFocus aria-label="Close article" onClick={() => setOpen(null)} className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-black/50"><XIcon className="size-4" /></button>
              </div>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.18 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="space-y-4 p-6 text-sm leading-relaxed">
                <p className="flex justify-between text-xs text-muted-foreground"><span>{open.author} · {open.tag}</span><span>{open.date} · {open.readTime}</span></p>
                <p>{open.excerpt}</p>
                <blockquote className="m-0 text-lg leading-snug font-semibold tracking-tight">{open.quote}</blockquote>
                <p>{open.body}</p>
              </motion.div>
            </motion.article>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
