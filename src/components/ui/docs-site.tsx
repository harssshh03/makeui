"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { ListIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";

import { Btn, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface DocsPage {
  id: string;
  group: string;
  title: string;
  intro: string;
  parts: { id: string; title: string; body: React.ReactNode }[];
}

export interface DocsSiteProps {
  logo: React.ReactNode;
  pages: DocsPage[];
  className?: string;
}

/** The menu, the page, and what is on it. Press / to look for something. */
export function DocsSite({ logo, pages, className }: DocsSiteProps) {
  const id = React.useId();
  const spring = useSettle();
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const search = React.useRef<HTMLInputElement>(null);
  const [on, setOn] = React.useState(pages[0]?.id);
  const [find, setFind] = React.useState("");
  const [part, setPart] = React.useState(0);
  const [menu, setMenu] = React.useState(false);
  const at = Math.max(0, pages.findIndex((p) => p.id === on));
  const page = pages[at]!;
  const hits = pages.filter((p) => `${p.title} ${p.intro} ${p.parts.map((x) => x.title).join(" ")}`.toLowerCase().includes(find.trim().toLowerCase()));
  const groups = [...new Set(hits.map((p) => p.group))];
  const open = (to: string) => {
    setOn(to);
    setPart(0);
    setMenu(false);
    box.current?.scrollTo({ top: 0 });
  };
  return (
    <div
      data-slot="docs-site"
      onKeyDown={(e) => {
        if (e.key !== "/" || e.target instanceof HTMLInputElement) return;
        e.preventDefault();
        search.current?.focus();
      }}
      className={cn("@container h-full w-full bg-ground text-sm text-fg", className)}
    >
      <div className="flex h-full">
        <nav aria-label="Guides" className={cn("hidden w-60 shrink-0 flex-col overflow-y-auto p-4 @2xl:flex", menu && "flex w-full @2xl:w-60")}>
          <div className="px-2 pt-1 pb-4">{logo}</div>
          <label className="flex h-9 items-center gap-2 rounded-xl bg-accent px-3 transition-colors focus-within:bg-brand/10">
            <MagnifyingGlassIcon weight="bold" className="size-4 text-muted-foreground" />
            <input
              ref={search}
              type="search"
              aria-label="Look for a guide"
              placeholder="Look for"
              value={find}
              onChange={(e) => setFind(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && hits[0] && open(hits[0].id)}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-fg outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
            />
            <kbd className="rounded-md bg-bg px-1.5 font-sans text-xs text-muted-foreground">/</kbd>
          </label>
          {groups.map((g) => (
            <div key={g} className="mt-5">
              <p className="mt-0 mb-1 px-3 text-[13px] text-muted-foreground">{g}</p>
              <ul className="m-0 list-none p-0">
                {hits
                  .filter((p) => p.group === g)
                  .map((p) => (
                    <li key={p.id} className="relative isolate">
                      {on === p.id ? <motion.span layoutId={`${id}-on`} transition={spring} className="absolute inset-0 -z-10 rounded-xl bg-accent" /> : null}
                      <button type="button" aria-current={on === p.id ? "page" : undefined} onClick={() => open(p.id)} className={cn("h-9 w-full cursor-pointer truncate rounded-xl border-0 bg-transparent px-3 text-left outline-none transition-colors focus-visible:bg-brand/12", on === p.id ? "font-medium text-fg" : "text-body hover:text-fg")}>
                        {p.title}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
          {hits.length ? null : <p className="px-3 py-6 text-muted-foreground">No guide about that yet.</p>}
        </nav>
        <main
          ref={box}
          onScroll={(e) => {
            const top = e.currentTarget.getBoundingClientRect().top + 120;
            const heads = [...e.currentTarget.querySelectorAll("section")];
            const end = e.currentTarget.scrollTop + e.currentTarget.clientHeight > e.currentTarget.scrollHeight - 8;
            setPart(end ? heads.length - 1 : Math.max(0, heads.findLastIndex((h) => h.getBoundingClientRect().top < top)));
          }}
          className={cn("m-3 min-w-0 flex-1 overflow-y-auto rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)] @2xl:ml-0", menu && "hidden @2xl:block")}
        >
          <div className="flex gap-10 px-6 py-8 @4xl:px-12 @4xl:py-11">
            <motion.article key={page.id} initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }} className="mx-auto w-full max-w-xl min-w-0">
              <Btn size="sm" tone="quiet" onClick={() => setMenu(true)} className="mb-4 -ml-2 @2xl:hidden">
                <ListIcon weight="bold" className="size-4" /> Guides
              </Btn>
              <p className="m-0 text-[13px] text-muted-foreground">{page.group}</p>
              <h1 className="mt-1.5 mb-0 text-3xl leading-tight font-semibold tracking-[-0.035em] text-balance">{page.title}</h1>
              <p className="mt-3 mb-0 text-base leading-relaxed text-body">{page.intro}</p>
              {page.parts.map((p) => (
                <section key={p.id} id={`${id}-${p.id}`} className="scroll-mt-8 pt-9 text-[15px] leading-relaxed text-body [&_code]:rounded-md [&_code]:bg-accent [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[13px] [&_code]:text-fg [&_li]:mt-1.5 [&_li]:marker:text-muted-foreground [&_ol]:my-0 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-0 [&_p+*]:mt-3 [&_pre]:overflow-x-auto [&_pre]:rounded-2xl [&_pre]:bg-accent [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-6 [&_pre]:text-fg">
                  <h2 className="mt-0 mb-2.5 text-xl leading-tight font-semibold tracking-[-0.025em] text-fg">{p.title}</h2>
                  {p.body}
                </section>
              ))}
              <div className="mt-12 grid grid-cols-2 gap-2">
                {[pages[at - 1], pages[at + 1]].map((p, i) =>
                  p ? (
                    <button key={p.id} type="button" onClick={() => open(p.id)} className={cn("cursor-pointer rounded-2xl border-0 bg-accent p-4 text-fg outline-none transition-colors hover:bg-line-strong focus-visible:bg-brand/14", i ? "text-right" : "text-left")}>
                      <span className="block text-[13px] text-muted-foreground">{i ? "Next" : "Before"}</span>
                      <span className="block font-medium">{p.title}</span>
                    </button>
                  ) : (
                    <span key={i} />
                  ),
                )}
              </div>
            </motion.article>
            <nav aria-label="On this page" className="sticky top-11 hidden w-40 shrink-0 self-start @5xl:block">
              <p className="mt-0 mb-2 text-[13px] text-muted-foreground">On this page</p>
              {page.parts.map((p, i) => (
                <button key={p.id} type="button" onClick={() => box.current?.querySelectorAll("section")[i]?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" })} className={cn("block w-full cursor-pointer truncate rounded-lg border-0 bg-transparent py-1.5 text-left outline-none transition-colors focus-visible:text-brand-text", part === i ? "font-medium text-fg" : "text-muted-foreground hover:text-fg")}>
                  {p.title}
                </button>
              ))}
            </nav>
          </div>
        </main>
      </div>
    </div>
  );
}
