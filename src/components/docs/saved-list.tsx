"use client";

import * as React from "react";
import Link from "next/link";

import { cardGrid, LibraryCard } from "@/components/docs/component-grid";
import { getComponentMeta, type ComponentMeta } from "@/lib/components-catalog";
import { Photo } from "@/components/site/photo";
import { useSaved } from "@/lib/saved";

const STARTERS = ["cover-flow", "date-picker", "voice-orb", "theme-switcher", "data-flow", "agent-run"];

const known = (slugs: string[]) =>
  slugs.map(getComponentMeta).filter((item): item is ComponentMeta => Boolean(item));

const never = () => () => {};

export function SavedList() {
  const ready = React.useSyncExternalStore(never, () => true, () => false);
  const { saved } = useSaved();
  const items = known(saved);
  // The browser knows what is saved, the server does not. Hold the space until then.
  if (!ready) return <div className="h-96" />;

  if (items.length) {
    return (
      <ul className={cardGrid}>
        {items.map((item) => (
          <LibraryCard key={item.slug} item={item} />
        ))}
      </ul>
    );
  }

  return (
    <>
      <div className="flex flex-col items-center rounded-3xl bg-tray px-6 py-16 text-center">
        <div aria-hidden="true" className="mb-7 flex gap-2">
          {(["valley", "poppies", "cove"] as const).map((name, i) => (
            <span
              key={name}
              style={{ "--i": i } as React.CSSProperties}
              className="arch window-open block h-24 w-16 overflow-hidden !rounded-b-xl"
            >
              <Photo name={name} alt="" sizes="180px" />
            </span>
          ))}
        </div>
        <h2 className="heading text-xl text-fg">Nothing saved yet</h2>
        <p className="mt-2 max-w-sm text-[15px] text-body">
          Tap the heart on anything you like, or press{" "}
          <kbd className="rounded-md bg-accent px-1.5 py-0.5 font-mono text-xs text-fg">S</kbd>{" "}
          while you are on its page.
        </p>
        <Link
          href="/components"
          className="mt-5 py-1 text-sm font-medium text-fg underline decoration-line-strong underline-offset-4 outline-none transition-colors hover:decoration-fg"
        >
          Look around the library
        </Link>
      </div>
      <h2 className="heading mt-14 mb-5 text-lg text-fg">Good ones to start with</h2>
      <ul className={cardGrid}>
        {known(STARTERS).map((item) => (
          <LibraryCard key={item.slug} item={item} />
        ))}
      </ul>
    </>
  );
}
