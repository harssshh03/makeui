import * as React from "react";
import Link from "next/link";

import { Container } from "@/components/frame";
import { AiShowcase } from "@/components/landing/ai-showcase";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { Flight } from "@/components/landing/flight";
import { Headline } from "@/components/landing/headline";
import { InstallPanel } from "@/components/landing/install-panel";
import { PageBuilder } from "@/components/landing/page-builder";
import { PartsWall } from "@/components/landing/parts-wall";
import { ScreenStage } from "@/components/landing/screen-stage";
import { Shelves } from "@/components/landing/shelves";
import { TouchStrip } from "@/components/landing/touch-strip";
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
      className={cn("group h-10 gap-2 self-start rounded-full px-4.5", className)}
      render={<Link href={shelf.href} className="no-underline" />}
    >
      All {count(kind)} {kind === "ai" ? "AI pieces" : shelf.label.toLowerCase()}
      <ArrowRoll />
    </Button>
  );
}

const title = "display m-0 text-[1.75rem] text-fg sm:text-[2.25rem]";
const text = "mt-3 mb-0 max-w-sm text-balance text-base leading-relaxed text-body";
const gap = "pb-24 sm:pb-36";
/** Title on the left, the way to the whole shelf on the right. */
const head = "arrive mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-5";

export function Landing() {
  return (
    <div className="relative isolate">
      <Flight />

      <Container className="pt-12 pb-24 sm:pt-16 sm:pb-32">
        <Headline />
        <p className="rise mt-5 mb-0 max-w-md text-base leading-relaxed text-body sm:text-[17px]" style={order(2)}>
          {COMPONENTS_CATALOG.length} React pieces, from a button to a whole screen. Copy the ones you like. The source
          is yours, so change anything.
        </p>
        <div className="rise mt-7 flex flex-wrap gap-2" style={order(3)}>
          <Button className="group h-10 gap-2 rounded-full px-4.5" render={<Link href="/components" className="no-underline" />}>
            Look around
            <ArrowRoll />
          </Button>
          <Button variant="muted" className="h-10 rounded-full px-4.5" render={<a href="#install" className="no-underline" />}>
            Install one
          </Button>
        </div>
        <div className="rise mt-14 sm:mt-16" style={order(4)}>
          <TouchStrip />
        </div>
        <div className="rise mt-6" style={order(5)}>
          <Shelves />
        </div>
      </Container>

      <Container id="components" className={cn("scroll-mt-12", gap)}>
        <div data-stop="">
          <div className={head}>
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
          <div className="arrive mb-6 flex flex-col items-center text-center">
            <h2 className={title}>Or take the whole screen</h2>
            <p className={cn(text, "mb-6")}>Answer a mail, drag a meeting, buy some timber. All of it works.</p>
            <All kind="screen" className="self-center" />
          </div>
          <ScreenStage />
        </div>
      </Container>

      <Container id="ai" className={cn("scroll-mt-12", gap)}>
        <div data-stop="">
          <div className={head}>
            <div>
              <h2 className={title}>Everything around the model</h2>
              <p className={text}>Asking, waiting, checking, and saying no when it matters.</p>
            </div>
            <All kind="ai" />
          </div>
          <AiShowcase />
        </div>
      </Container>

      <Container id="install" className="scroll-mt-16 pb-24 sm:pb-32">
        <InstallPanel />
      </Container>
    </div>
  );
}
