"use client";

import * as React from "react";
import { motion } from "motion/react";

import { useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface ContentProps {
  title: string;
  /** Who and when. */
  by: React.ReactNode;
  /** Headings make the small menu, so give them ids. */
  sections: { id: string; title: string; body: React.ReactNode }[];
  className?: string;
}

/** Lines of about sixty letters, with a menu that shows where you are. */
export function Content({ title, by, sections, className }: ContentProps) {
  const id = React.useId();
  const spring = useSettle();
  const body = React.useRef<HTMLDivElement>(null);
  const [on, setOn] = React.useState(sections[0]?.id);
  React.useEffect(() => {
    const heads = [...(body.current?.querySelectorAll("section") ?? [])];
    const watch = new IntersectionObserver((seen) => seen.forEach((s) => s.isIntersecting && setOn((s.target as HTMLElement).dataset.id)), { rootMargin: "-25% 0px -65%" });
    heads.forEach((h) => watch.observe(h));
    return () => watch.disconnect();
  }, []);
  return (
    <article data-slot="content" className={cn("@container w-full rounded-4xl bg-bg px-6 py-10 text-fg @3xl:px-12 @3xl:py-14", className)}>
      <header className="max-w-xl">
        <h1 className="m-0 text-[clamp(2rem,6cqw,3.25rem)] leading-[1.04] font-semibold tracking-[-0.045em] text-balance">{title}</h1>
        <div className="mt-5 text-sm text-muted-foreground">{by}</div>
      </header>
      <div className="mt-10 grid gap-10 @xl:grid-cols-[9rem_minmax(0,1fr)]">
        <nav aria-label="In this story" className="hidden @xl:block">
          <ul className="sticky top-24 m-0 -ml-3 list-none p-0 text-sm">
            {sections.map((s) => (
              <li key={s.id} className="relative isolate">
                {on === s.id ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-xl bg-accent" /> : null}
                <a href={`#${s.id}`} aria-current={on === s.id ? "location" : undefined} className={cn("block rounded-xl px-3 py-2 no-underline outline-none transition-colors focus-visible:bg-brand/12", on === s.id ? "font-medium text-fg" : "text-muted-foreground hover:text-fg")}>
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div
          ref={body}
          className="max-w-[62ch] text-base leading-[1.7] text-body [&_a]:font-medium [&_a]:text-fg [&_a]:underline [&_a]:decoration-line-strong [&_a]:underline-offset-4 [&_blockquote]:mx-0 [&_blockquote]:my-6 [&_blockquote]:text-xl [&_blockquote]:leading-snug [&_blockquote]:font-medium [&_blockquote]:tracking-[-0.02em] [&_blockquote]:text-fg [&_img]:my-6 [&_img]:w-full [&_img]:rounded-[22px] [&_p]:my-0 [&_p+p]:mt-4 [&_strong]:font-semibold [&_strong]:text-fg"
        >
          {sections.map((s) => (
            <section key={s.id} id={s.id} data-id={s.id} className="scroll-mt-24 [&+&]:mt-10">
              <h2 className="mt-0 mb-3 text-xl leading-tight font-semibold tracking-[-0.025em] text-fg">{s.title}</h2>
              {s.body}
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
