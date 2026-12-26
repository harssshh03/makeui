"use client";
/* eslint-disable @next/next/no-img-element */
import * as React from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StoryItem { id: string; tag: string; title: string; author: string; date: string; readTime: string; image: string; excerpt: string; quote: string; body: string }

const story = (id: string, tag: string, title: string, author: string, date: string, readTime: string, excerpt: string, quote: string, body: string): StoryItem =>
  ({ id, tag, title, author, date, readTime, excerpt, quote, body, image: `/images/cards/${id}.jpg` });

const DEFAULT_STORIES = [
  story("lamb", "Mornings", "Early shift on the farm", "Harsh Verma", "Sep 14, 2026", "4 min read", "Cold air, blue sky, and zero notifications before 7 AM.", "Nothing wakes you up faster than squinting into crisp morning sunlight.", "The barn yard stayed quiet while the fields warmed up. Even a slow morning walk changes how the rest of the day feels."),
  story("samoyed", "Outside", "Good vibes only", "Maya Lin", "Aug 28, 2026", "3 min read", "One yellow flower and a walk through tall meadow grass.", "Peak energy requires zero productivity apps.", "Sometimes the best reset between builds is stepping away from every screen until your shoulders finally drop."),
  story("cat", "Night", "Wide-eyed after midnight", "Arjun Rao", "Oct 04, 2026", "5 min read", "When that one weird CSS bug suddenly makes total sense.", "It was a missing min-w-0 the entire time.", "Every late-night debugging session starts with confidence and ends with checking a single overflowing flex child."),
  story("hamster", "Focus", "Locked in with snacks", "Claire Martin", "Nov 12, 2026", "3 min read", "Noise-cancelling headphones on, gummy bears ready, shipping calmly.", "Good snacks and clean commits go together.", "A quiet desk, a tight playlist, and one clear task on screen beats multitasking every single afternoon."),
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
                <button type="button" autoFocus aria-label="Close article" onClick={() => setOpen(null)} className="absolute top-4 right-4 flex size-9 items-center justify-center rounded-full bg-black/50"><X className="size-4" /></button>
              </div>
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.18 } }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="space-y-4 p-6 text-sm leading-relaxed">
                <p className="flex justify-between text-xs text-muted"><span>{open.author} · {open.tag}</span><span>{open.date} · {open.readTime}</span></p>
                <p>{open.excerpt}</p>
                <blockquote className="border-l-2 border-fg/30 pl-4 font-medium italic">{open.quote}</blockquote>
                <p>{open.body}</p>
              </motion.div>
            </motion.article>
          </div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
