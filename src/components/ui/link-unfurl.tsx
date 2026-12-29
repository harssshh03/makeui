"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LinkBreakIcon, LinkSimpleIcon } from "@phosphor-icons/react";

import { Btn, Fold } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface LinkPreview {
  title: string;
  text?: string;
  image?: string;
  site: string;
}

export interface LinkUnfurlProps {
  /** Reads the page. Throw when there is nothing to show. */
  load: (url: string) => Promise<LinkPreview>;
  /** A link to begin with. */
  defaultValue?: string;
  /** Its preview, if you already have it. */
  defaultPreview?: LinkPreview;
  className?: string;
}

const clean = (text: string) => {
  try {
    const url = new URL(/^https?:/.test(text) ? text : `https://${text}`);
    return url.hostname.includes(".") ? url.href : null;
  } catch {
    return null;
  }
};

/** The space for the preview opens while it loads, so the picture never pushes the page. */
export function LinkUnfurl({ load, defaultValue = "", defaultPreview, className }: LinkUnfurlProps) {
  const reduced = useReducedMotion();
  const [text, setText] = React.useState(defaultValue);
  const [seen, setSeen] = React.useState<{ url: string; page?: LinkPreview; failed?: boolean } | null>(() => (defaultPreview ? { url: clean(defaultValue) ?? "", page: defaultPreview } : null));
  const turn = React.useRef(0);
  const open = async (raw: string) => {
    const url = clean(raw.trim());
    if (!url) return;
    const mine = ++turn.current;
    setSeen({ url });
    try {
      const page = await load(url);
      if (mine === turn.current) setSeen({ url, page });
    } catch {
      if (mine === turn.current) setSeen({ url, failed: true });
    }
  };
  const page = seen?.page;
  return (
    <form
      data-slot="link-unfurl"
      onSubmit={(e) => {
        e.preventDefault();
        void open(text);
      }}
      className={cn("w-full max-w-100 rounded-3xl bg-bg p-2 text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}
    >
      <label className="flex h-11 items-center gap-2.5 rounded-2xl bg-accent px-3.5 transition-colors focus-within:bg-brand/10">
        <LinkSimpleIcon className="size-4 shrink-0 text-muted-foreground" />
        <input
          value={text}
          inputMode="url"
          aria-label="Link"
          placeholder="Paste a link"
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => void open(e.clipboardData.getData("text"))}
          className="min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
        />
        <Btn type="submit" size="sm" tone="quiet" disabled={!clean(text.trim())} className="-mr-2">
          Open
        </Btn>
      </label>
      <Fold open={seen !== null}>
        <div className="pt-2">
          <AnimatePresence mode="popLayout" initial={false}>
            {seen?.failed ? (
              <motion.p key="failed" role="alert" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="m-0 flex items-center gap-2.5 px-3.5 py-4 text-body">
                <LinkBreakIcon className="size-5 text-destructive" />
                <span className="flex-1">That page did not answer.</span>
                <Btn size="sm" onClick={() => seen && void open(seen.url)}>
                  Try again
                </Btn>
              </motion.p>
            ) : page ? (
              <motion.a
                key="page"
                href={seen.url}
                target="_blank"
                rel="noreferrer"
                initial={reduced ? { opacity: 0 } : { opacity: 0, filter: "blur(4px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                transition={{ duration: 0.25 }}
                className="flex gap-3.5 rounded-2xl p-1.5 text-fg no-underline outline-none transition-colors hover:bg-accent focus-visible:bg-accent"
              >
                {page.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={page.image} alt="" className="size-24 shrink-0 rounded-xl object-cover" />
                ) : null}
                <span className="flex min-w-0 flex-1 flex-col py-1 pr-2">
                  <span className="text-xs text-muted-foreground">{page.site}</span>
                  <span className="mt-0.5 line-clamp-1 font-semibold">{page.title}</span>
                  <span className="mt-1 line-clamp-2 text-[13px] leading-snug text-body">{page.text}</span>
                </span>
              </motion.a>
            ) : (
              <motion.div key="wait" exit={{ opacity: 0 }} aria-label="Reading the page" className="flex gap-3.5 p-1.5">
                <span className="size-24 shrink-0 animate-pulse rounded-xl bg-accent" />
                <span className="flex flex-1 flex-col gap-2.5 py-2">
                  <span className="h-3 w-20 animate-pulse rounded-full bg-accent" />
                  <span className="h-3.5 w-40 max-w-full animate-pulse rounded-full bg-accent" />
                  <span className="h-3 w-full animate-pulse rounded-full bg-accent" />
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Fold>
    </form>
  );
}
