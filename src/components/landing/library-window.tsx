"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

import { ShelfIcon } from "@/components/brand/shelf-icons";
import { LOAD } from "@/components/demos";
import { usePackageManager } from "@/components/docs/install-command";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { CopyButton } from "@/components/site/copy-button";
import { GlideTile } from "@/components/site/glide-tile";
import { LiveStage } from "@/components/site/live-stage";
import { Swap } from "@/components/site/swap";
import { COMPONENTS_CATALOG, getComponentMeta, LIBRARY, type LibraryKind } from "@/lib/components-catalog";
import { REGISTRY_BASE_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const PICKS: Record<LibraryKind, string[]> = {
  component: ["control-center", "wallet-stack", "calendar"],
  block: ["pricing", "features", "integrations"],
  screen: ["week-calendar", "metrics-dashboard", "inbox-triage"],
  ai: ["agent-approvals", "ai-composer", "voice-orb"],
};

const ORDER = LIBRARY.flatMap(({ kind }) => PICKS[kind]);

/** The library in one window: choose a piece on the left, use it on the right, take it with the line below. */
export function LibraryWindow() {
  const reduced = useReducedMotion();
  // The new piece comes from the side of the list it is on: 1 from below, -1 from above.
  const [{ slug, way }, setPick] = React.useState({ slug: "week-calendar", way: 1 });
  const pick = (next: string) => setPick({ slug: next, way: ORDER.indexOf(next) < ORDER.indexOf(slug) ? -1 : 1 });
  const [copied, setCopied] = React.useState("");
  const [manager] = usePackageManager();
  const piece = getComponentMeta(slug)!;
  const list = React.useRef<HTMLElement>(null);
  const moved = React.useRef(false);

  // On a phone the names are one long row. The chosen one is always in view.
  React.useEffect(() => {
    const [row, on] = [list.current, list.current?.querySelector('[aria-pressed="true"]')];
    if (!row || !on) return;
    const [a, b] = [row.getBoundingClientRect(), on.getBoundingClientRect()];
    row.scrollBy({ left: b.x + b.width / 2 - a.x - a.width / 2, behavior: moved.current && !reduced ? "smooth" : "instant" });
    moved.current = true;
  }, [slug, reduced]);

  const start = `${manager.prefix} ${REGISTRY_BASE_URL}/`;
  const command = `${start}${slug}.json`;

  return (
    <div className="grid gap-2 rounded-[28px] bg-bg p-2 text-left shadow-[var(--shadow-tactile-raised)] lg:grid-cols-[14rem_minmax(0,1fr)]">
      <motion.nav
        ref={list}
        layoutScroll
        aria-label="Pieces to try"
        className="relative isolate flex min-w-0 gap-1 overflow-x-auto [scrollbar-width:none] lg:flex-col lg:gap-4 lg:overflow-visible lg:p-2 lg:pt-3 [&::-webkit-scrollbar]:hidden"
      >
        <GlideTile className="rounded-xl" />
        {LIBRARY.map(({ kind, label }) => (
          <div key={kind} className="group/shelf shrink-0">
            <p id={`shelf-${kind}`} className="m-0 mb-1 flex h-7 items-center gap-2 px-3 text-[13px] text-muted max-lg:sr-only">
              <ShelfIcon kind={kind} />
              {label}
            </p>
            <ul aria-labelledby={`shelf-${kind}`} className="m-0 flex list-none gap-1 p-0 lg:flex-col lg:gap-0.5">
              {PICKS[kind].map((id) => {
                // It is fetched as the mouse reaches its name, so it is there on the click.
                const fetchIt = () => void LOAD[id]!().catch(() => {});
                const on = id === slug;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onPointerEnter={fetchIt}
                      onFocus={fetchIt}
                      onClick={() => pick(id)}
                      className={cn(
                        "relative isolate flex h-11 w-full cursor-pointer items-center rounded-xl border-0 bg-transparent px-3 text-sm whitespace-nowrap outline-none transition-colors duration-150 focus-visible:shadow-[var(--focus-ring)] lg:h-9",
                        on ? "font-medium text-fg" : "text-body hover:text-fg",
                      )}
                    >
                      {on ? (
                        <motion.span layoutId="library-window-pick" transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.4, bounce: 0 }} className="absolute inset-0 -z-10 rounded-xl bg-accent" />
                      ) : null}
                      {getComponentMeta(id)?.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <Link href="/components" className="group mt-auto hidden h-9 items-center justify-between rounded-xl px-3 text-sm font-medium text-fg no-underline outline-none focus-visible:shadow-[var(--focus-ring)] lg:flex">
          All {COMPONENTS_CATALOG.length} pieces
          <ArrowRoll />
        </Link>
      </motion.nav>

      <section aria-label={piece.name} className="flex min-w-0 flex-col">
        <header className="flex h-12 items-center gap-3 pr-1 pl-3">
          <h2 className="relative m-0 shrink-0 text-[15px] font-medium text-fg">
            <Swap id={slug} way={way}>
              {piece.name}
            </Swap>
          </h2>
          <p className="relative m-0 min-w-0 flex-1 truncate text-sm text-muted max-md:invisible">
            <Swap id={slug} way={way}>
              {piece.summary}
            </Swap>
          </p>
          <Link
            href={`/components/${slug}`}
            aria-label={`Open ${piece.name}`}
            className="group inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-medium text-body no-underline outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
          >
            Open
            <ArrowRoll />
          </Link>
        </header>
        <LiveStage slug={slug} way={way} className="h-[31rem] lg:h-[36.5rem]" />
        <div className="flex h-12 items-center gap-2 pr-1 pl-3">
          <code className={cn("relative min-w-0 flex-1 truncate bg-transparent p-0 font-mono text-[13px] transition-colors duration-200", copied === command ? "text-success" : "text-body")}>
            {start}
            <Swap id={slug} way={way}>
              {slug}.json
            </Swap>
          </code>
          <CopyButton
            text={command}
            label="Copy install command"
            word="Copy"
            onCopied={() => {
              setCopied(command);
              setTimeout(() => setCopied(""), 1600);
            }}
          />
        </div>
      </section>
    </div>
  );
}
