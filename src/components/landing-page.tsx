import * as React from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { ShelfIcon } from "@/components/brand/shelf-icons";
import { Container } from "@/components/frame";
import { AiShowcase } from "@/components/landing/ai-showcase";
import { Flight } from "@/components/landing/flight";
import { Headline } from "@/components/landing/headline";
import { InstallPanel } from "@/components/landing/install-panel";
import { PageBuilder } from "@/components/landing/page-builder";
import { PartsWall } from "@/components/landing/parts-wall";
import { ScreenStage } from "@/components/landing/screen-stage";
import { Button } from "@/components/ui/button";
import { COMPONENTS_CATALOG, itemsOf, LIBRARY, type LibraryKind } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

const order = (i: number) => ({ "--i": i }) as React.CSSProperties;
const count = (kind: LibraryKind) => itemsOf(kind).length;

function All({ kind, className }: { kind: LibraryKind; className?: string }) {
  const shelf = LIBRARY.find((s) => s.kind === kind)!;
  return (
    <Button
      variant="muted"
      className={cn("group h-11 self-start rounded-full px-5 text-[15px]", className)}
      render={<Link href={shelf.href} className="no-underline" />}
    >
      All {count(kind)} {kind === "ai" ? "AI pieces" : shelf.label.toLowerCase()}
      <ArrowRightIcon weight="bold" className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
    </Button>
  );
}

const title = "display m-0 text-[2.5rem] text-fg sm:text-6xl";
const text = "mt-4 mb-0 max-w-md text-balance text-base leading-relaxed text-body sm:text-lg";
const gap = "pb-32 sm:pb-52";

export function Landing() {
  return (
    <div className="relative isolate">
      <Flight />

      <Container className="pt-14 pb-24 sm:pt-20 sm:pb-36">
        <Headline />
        <div className="rise mt-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-7 sm:mt-12" style={order(3)}>
          <p className="m-0 max-w-lg text-lg leading-relaxed text-body sm:text-xl">
            {COMPONENTS_CATALOG.length} React pieces, from a button to a whole screen. Copy the ones you like. The
            source is yours, so change anything.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Button className="group h-12 rounded-full px-6 text-base" render={<Link href="/components" className="no-underline" />}>
              Look around
              <ArrowRightIcon weight="bold" className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </Button>
            <Button variant="muted" className="h-12 rounded-full px-6 text-base" render={<a href="#install" className="no-underline" />}>
              Install one
            </Button>
          </div>
        </div>
        <ul className="rise m-0 -mx-4 mt-14 grid list-none grid-cols-2 gap-1 p-0 sm:mt-20 lg:grid-cols-4" style={order(4)}>
          {LIBRARY.map((shelf) => (
            <li key={shelf.kind}>
              <Link
                href={shelf.href}
                className="group/shelf block h-full rounded-3xl p-4 no-underline outline-none transition-colors duration-200 hover:bg-tray focus-visible:shadow-[var(--focus-ring)]"
              >
                <ShelfIcon kind={shelf.kind} className="size-6 text-brand" />
                <span className="mt-3 flex items-baseline gap-2 text-lg font-medium tracking-[-0.015em] text-fg">
                  {shelf.label}
                  <span className="text-[15px] font-normal text-muted tabular-nums">{count(shelf.kind)}</span>
                </span>
                <span className="mt-0.5 block text-sm leading-relaxed text-body max-sm:hidden">{shelf.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>

      <Container id="components" className={cn("scroll-mt-12", gap)}>
        <div data-stop="">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <h2 className={title}>Go on, touch them</h2>
              <p className={text}>These are not pictures. It is the same code you copy, running right here.</p>
            </div>
            <All kind="component" />
          </div>
          <PartsWall />
        </div>
      </Container>

      <Container id="blocks" className={cn("scroll-mt-12", gap)}>
        <div data-stop="">
          <PageBuilder>
            <h2 className={title}>Stack a page</h2>
            <p className={text}>Every block fits on top of every other one. Add a few and see.</p>
            <All kind="block" className="mt-6" />
          </PageBuilder>
        </div>
      </Container>

      <Container id="screens" className={cn("scroll-mt-12", gap)}>
        <div data-stop="">
          <div className="mb-8 flex flex-col items-center text-center">
            <h2 className={title}>Or take the whole screen</h2>
            <p className={cn(text, "mb-6")}>Answer a mail, drag a meeting, buy some timber. All of it works.</p>
            <All kind="screen" className="self-center" />
          </div>
          <ScreenStage />
        </div>
      </Container>

      <Container id="ai" className={cn("scroll-mt-12", gap)}>
        <div data-stop="">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
            <div>
              <h2 className={title}>Everything around the model</h2>
              <p className={text}>Asking, waiting, checking, and saying no when it matters.</p>
            </div>
            <All kind="ai" />
          </div>
          <AiShowcase />
        </div>
      </Container>

      <Container id="install" className="scroll-mt-16 pb-28 sm:pb-40">
        <InstallPanel />
      </Container>
    </div>
  );
}
