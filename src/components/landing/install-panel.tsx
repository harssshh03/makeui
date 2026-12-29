"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FileCodeIcon, FolderSimpleIcon } from "@phosphor-icons/react";

import { InstallCommand } from "@/components/docs/install-command";
import { Marker } from "@/components/site/marker-cloud";
import { getComponentMeta } from "@/lib/components-catalog";
import { REGISTRY_BASE_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const PICKS = ["button", "date-picker", "toast", "line-chart", "voice-orb"];

const row = "flex items-center gap-2.5 py-1.5";

export function InstallPanel() {
  const reduced = useReducedMotion();
  const [slug, setSlug] = React.useState(PICKS[0]!);

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <div className="min-w-0">
        <h2 data-land="" className="display m-0 text-[2.5rem] text-fg sm:text-6xl">
          Now it’s{" "}
          <Marker stroke="highlight" color="#ffd84d" delay={0.2}>
            yours
          </Marker>
        </h2>
        <p className="mt-4 mb-8 max-w-md text-base leading-relaxed text-body sm:text-lg">
          One command brings the source file, its packages and the MakeUI colours. From then on it’s
          yours to change.
        </p>
        <div role="group" aria-label="Piece to install" className="mb-4 flex flex-wrap gap-x-1 gap-y-1">
          {PICKS.map((pick) => (
            <button
              key={pick}
              type="button"
              aria-pressed={pick === slug}
              onClick={() => setSlug(pick)}
              className={cn(
                "relative isolate h-9 cursor-pointer rounded-full border-0 bg-transparent px-3.5 text-sm font-medium outline-none transition-colors focus-visible:shadow-[var(--focus-ring)]",
                pick === slug ? "text-bg" : "text-body hover:text-fg",
              )}
            >
              {pick === slug ? (
                <motion.span
                  layoutId="install-pick"
                  transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 -z-10 rounded-full bg-fg"
                />
              ) : null}
              {getComponentMeta(pick)?.name}
            </button>
          ))}
        </div>
        <InstallCommand url={`${REGISTRY_BASE_URL}/${slug}.json`} />
      </div>

      <div
        aria-label={`The file goes in components/ui/${slug}.tsx`}
        role="img"
        className="self-end rounded-3xl bg-tray p-5 font-mono text-[13px] text-body sm:p-8"
      >
        <div className={row}>
          <FolderSimpleIcon weight="bold" className="size-4 opacity-80" aria-hidden="true" /> your-app
        </div>
        <div className={`${row} pl-6`}>
          <FolderSimpleIcon weight="bold" className="size-4 opacity-80" aria-hidden="true" /> components
        </div>
        <div className={`${row} pl-12`}>
          <FolderSimpleIcon weight="bold" className="size-4 opacity-80" aria-hidden="true" /> ui
        </div>
        <div className="relative h-11 pl-[4.5rem]">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={slug}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: -46, rotate: -6 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, x: 40, rotate: 6 }}
              transition={reduced ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 18 }}
              className="inline-flex max-w-full items-center gap-2.5 rounded-lg bg-[#ffe27a] px-3 py-2 text-[#4a3b0a]"
            >
              <FileCodeIcon weight="bold" className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{slug}.tsx</span>
            </motion.div>
          </AnimatePresence>
        </div>
        <div className={`${row} mt-2 pl-6`}>
          <FolderSimpleIcon weight="bold" className="size-4 opacity-80" aria-hidden="true" /> lib
        </div>
        <div className={`${row} pl-12 opacity-90`}>
          <FileCodeIcon weight="bold" className="size-4 opacity-80" aria-hidden="true" /> utils.ts
        </div>
      </div>
    </div>
  );
}
