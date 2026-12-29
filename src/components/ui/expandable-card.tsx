"use client";
import * as React from "react";
import { createPortal } from "react-dom";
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

/** How high the picture is in the open story. */
const TOP = 248;
const EASE = "cubic-bezier(.32, .72, 0, 1)";

/** The open story. It starts as an exact copy of the card, then its edges move out. Nothing is stretched on the way. */
function Reader({ story: s, card, onClosed }: { story: StoryItem; card: HTMLElement; onClosed: () => void }) {
  const all = React.useRef<HTMLDivElement>(null);
  const page = React.useRef<HTMLElement>(null);
  const picture = React.useRef<HTMLImageElement>(null);
  const title = React.useRef<HTMLHeadingElement>(null);
  const dusk = React.useRef<HTMLSpanElement>(null);
  const words = React.useRef<HTMLDivElement>(null);
  const shade = React.useRef<HTMLDivElement>(null);
  const close = React.useRef<HTMLButtonElement>(null);
  const leaving = React.useRef(false);

  /** Moves every part to the card or to the open page, from wherever it is now. */
  const go = React.useCallback(
    (open: boolean, first = false) => {
      const [el, img, dark, head, cross, text, dim] = [page.current, picture.current, dusk.current, title.current, close.current, words.current, shade.current];
      if (!el || !img || !dark || !head || !cross || !text || !dim) return Promise.resolve();
      const from = card.getBoundingClientRect();
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      const k = Math.max(1, from.width / w, from.height / TOP);
      const [cw, ch] = [from.width / k, from.height / k];
      const [left, top] = [(w - cw) / 2, (TOP - ch) / 2];
      // The picture is cut to fill both boxes. This is how much smaller it is in the card.
      const [iw, ih] = [img.naturalWidth || 3, img.naturalHeight || 2];
      const small = Math.max(cw / iw, ch / ih) / Math.max(w / iw, TOP / ih);
      const x = from.left + from.width / 2 - (el.offsetLeft + w / 2);
      const y = from.top + from.height / 2 - (el.offsetTop + TOP / 2);
      const parts: [HTMLElement, Keyframe, Keyframe, number?][] = [
        [el, { transform: `translate(${x}px, ${y}px) scale(${k})`, clipPath: `inset(${top}px ${left}px ${h - top - ch}px ${left}px round ${16 / k}px)` }, { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px round 24px)" }],
        [img, { transform: `scale(${small})` }, { transform: "scale(1)" }],
        [dark, { transform: `translateY(${top}px) scaleY(${ch / TOP})` }, { transform: "translateY(0px) scaleY(1)" }],
        [head, { transform: `translate(${left + 16 - 24}px, ${top + ch - 16 - (TOP - 20)}px) scale(${0.64 / k})` }, { transform: "translate(0px, 0px) scale(1)" }],
        [text, { opacity: 0, transform: "translateY(18px)" }, { opacity: 1, transform: "translateY(0px)" }, open ? 110 : 0],
        [cross, { opacity: 0 }, { opacity: 1 }, open ? 160 : 0],
        [dim, { opacity: 0 }, { opacity: 1 }],
      ];
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const runs = parts.map(([part, shut, wide, delay = 0]) => {
        const now = getComputedStyle(part);
        const start = first ? shut : Object.fromEntries(Object.keys(shut).map((key) => [key, now[key as "transform"]]));
        part.getAnimations().forEach((run) => run.cancel());
        return part.animate([start, open ? wide : shut], { duration: calm ? 1 : open ? 620 : part === text || part === cross ? 140 : 460, delay, easing: EASE, fill: "both" });
      });
      return Promise.all(runs.map((run) => run.finished)).catch(() => {});
    },
    [card],
  );
  const leave = React.useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    page.current?.scrollTo({ top: 0 });
    void go(false).then(onClosed);
  }, [go, onClosed]);

  React.useLayoutEffect(() => {
    void go(true, true);
    close.current?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") leave();
      // The cross is the only thing to stop at.
      if (e.key === "Tab" || (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(e.key) && !longer())) e.preventDefault();
    };
    const longer = () => !!page.current && page.current.scrollHeight > page.current.clientHeight;
    /** The page below stays where it is. Hiding its scrollbar would do that too, but then everything jumps to the side. */
    const hold = (e: Event) => {
      if (!page.current?.contains(e.target as Node) || !longer()) e.preventDefault();
    };
    const el = all.current;
    window.addEventListener("keydown", key);
    el?.addEventListener("wheel", hold, { passive: false });
    el?.addEventListener("touchmove", hold, { passive: false });
    return () => {
      window.removeEventListener("keydown", key);
      el?.removeEventListener("wheel", hold);
      el?.removeEventListener("touchmove", hold);
    };
  }, [go, leave]);

  return (
    <div ref={all} className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div ref={shade} onClick={leave} className="absolute inset-0 bg-black/60" />
      <article ref={page} role="dialog" aria-modal="true" aria-label={s.title} style={{ transformOrigin: `50% ${TOP / 2}px` }} className="relative max-h-[88dvh] w-full max-w-lg overflow-y-auto overscroll-contain bg-bg text-fg will-change-[transform,clip-path] [scrollbar-width:none]">
        <div className="relative overflow-hidden text-white" style={{ height: TOP }}>
          <img ref={picture} src={s.image} alt={s.title} decoding="sync" className="absolute inset-0 m-auto h-auto min-h-full w-full object-cover will-change-transform" />
          {/* Twice as high as the picture, so it still covers all of it while the edges move. */}
          <span ref={dusk} className="absolute inset-x-0 top-0 h-[200%] origin-top bg-[linear-gradient(to_bottom,rgb(0_0_0/.05),rgb(0_0_0/.75)_50%)]" />
          <h2 ref={title} className="absolute bottom-5 left-6 m-0 origin-bottom-left text-[22px] leading-tight font-semibold tracking-tight will-change-transform">{s.title}</h2>
        </div>
        <button ref={close} type="button" aria-label="Close article" onClick={leave} className="absolute top-4 right-4 flex size-9 cursor-pointer items-center justify-center rounded-full border-0 bg-black/45 text-white outline-none transition-[background-color,scale] hover:bg-black/70 active:scale-90"><XIcon weight="bold" className="size-4" /></button>
        <div ref={words} className="flex flex-col gap-4 p-6 text-[15px] leading-relaxed">
          <p className="m-0 flex justify-between gap-4 text-xs text-muted-foreground"><span>{s.author} · {s.tag}</span><span>{s.date} · {s.readTime}</span></p>
          <p className="m-0">{s.excerpt}</p>
          <blockquote className="m-0 text-xl leading-snug font-semibold tracking-tight">{s.quote}</blockquote>
          <p className="m-0">{s.body}</p>
        </div>
      </article>
    </div>
  );
}

export function ExpandableCard({ stories = DEFAULT_STORIES, className }: { stories?: StoryItem[]; className?: string }) {
  const [open, setOpen] = React.useState<{ story: StoryItem; card: HTMLElement } | null>(null);
  const last = React.useRef<HTMLElement | null>(null);
  const closed = React.useCallback(() => setOpen(null), []);
  React.useEffect(() => {
    // Back to where you were.
    if (!open) last.current?.focus({ preventScroll: true });
    last.current = open?.card ?? null;
  }, [open]);

  return (
    <>
      <div className={cn("grid w-full max-w-2xl gap-3.5 sm:grid-cols-2", className)}>
        {stories.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={(e) => setOpen({ story: s, card: e.currentTarget })}
            style={open?.story.id === s.id ? { visibility: "hidden" } : undefined}
            className="group/story relative h-48 cursor-pointer overflow-hidden rounded-2xl border-0 bg-surface p-0 text-left text-white outline-none focus-visible:brightness-90"
          >
            <img src={s.image} alt="" className="absolute inset-0 size-full object-cover transition-[filter] duration-300 group-hover/story:brightness-110" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/75 to-black/5" />
            <span className="absolute bottom-4 left-4 text-sm font-semibold transition-[translate] duration-300 ease-[cubic-bezier(.3,1.4,.5,1)] group-hover/story:-translate-y-0.5">{s.title}</span>
          </button>
        ))}
      </div>
      {open ? createPortal(<Reader story={open.story} card={open.card} onClosed={closed} />, document.body) : null}
    </>
  );
}
