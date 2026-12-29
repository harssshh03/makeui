"use client";

import { ArrowRightIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface BlogPost {
  title: string;
  text?: string;
  topic: string;
  date: string;
  href: string;
  image: string;
}

export interface BlogBlocksProps {
  title: string;
  /** Newest first. The first one is shown big. */
  posts: BlogPost[];
  more?: { label: string; href: string };
  className?: string;
}

/** Whole cards are links, but only the title is read out. */
export function BlogBlocks({ title, posts, more, className }: BlogBlocksProps) {
  const [first, ...rest] = posts;
  const link = "text-inherit no-underline outline-none after:absolute after:inset-0 after:content-['']";
  const card = "group relative rounded-[22px] outline-none transition-colors has-[a:focus-visible]:bg-brand/12";
  const zoom = "size-full object-cover transition-transform duration-500 ease-[cubic-bezier(.2,0,0,1)] [@media(hover:hover)]:group-hover:scale-[1.03] motion-reduce:transform-none";
  if (!first) return null;
  return (
    <section data-slot="blog-blocks" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <header className="flex items-end justify-between gap-6 px-5 pt-7 pb-8 @3xl:px-7 @3xl:pt-10">
        <h2 className="m-0 text-3xl leading-[1.08] font-semibold tracking-[-0.035em] @3xl:text-4xl">{title}</h2>
        {more ? (
          <a href={more.href} className="group/more flex items-center gap-1.5 rounded-xl px-2 py-1 font-medium whitespace-nowrap text-body no-underline outline-none hover:text-fg focus-visible:bg-brand/12">
            {more.label}
            <ArrowRightIcon weight="bold" className="size-3.5 transition-transform duration-200 group-hover/more:translate-x-0.5" />
          </a>
        ) : null}
      </header>
      <div className="grid gap-3 @xl:grid-cols-[1.35fr_1fr]">
        <article className={cn(card, "flex min-h-88 flex-col justify-end overflow-hidden text-white")}>
          <div className="absolute inset-0 overflow-hidden rounded-[22px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={first.image} alt="" className={zoom} />
            <div className="absolute inset-0 bg-[linear-gradient(to_top,rgb(0_0_0/.72),rgb(0_0_0/.2)_55%,transparent)]" />
          </div>
          <div className="relative p-6">
            <p className="m-0 text-[13px] text-white/80">
              {first.topic}, {first.date}
            </p>
            <h3 className="mt-1.5 mb-0 max-w-[20ch] text-2xl leading-tight font-semibold tracking-[-0.03em] text-balance">
              <a href={first.href} className={link}>
                {first.title}
              </a>
            </h3>
            {first.text ? <p className="mt-2 mb-0 max-w-[42ch] leading-relaxed text-white/85">{first.text}</p> : null}
          </div>
        </article>
        <div className="flex flex-col gap-1">
          {rest.map((p) => (
            <article key={p.title} className={cn(card, "flex flex-1 items-center gap-4 p-2 hover:bg-accent")}>
              <span className="size-24 shrink-0 overflow-hidden rounded-2xl bg-accent">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt="" className={zoom} />
              </span>
              <span className="min-w-0 pr-3">
                <span className="block text-[13px] text-muted-foreground">
                  {p.topic}, {p.date}
                </span>
                <h3 className="mt-1 mb-0 line-clamp-2 text-[15px] leading-snug font-semibold tracking-[-0.01em]">
                  <a href={p.href} className={link}>
                    {p.title}
                  </a>
                </h3>
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
