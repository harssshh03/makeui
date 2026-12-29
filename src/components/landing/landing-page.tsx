import * as React from "react";
import Link from "next/link";
import { CodeIcon, MoonStarsIcon, SlidersHorizontalIcon, TerminalWindowIcon } from "@phosphor-icons/react/ssr";

import { Container } from "@/components/site/frame";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { Flight } from "@/components/landing/flight";
import { InstallPanel } from "@/components/landing/install-panel";
import { LiveTile, type Tile } from "@/components/landing/live-tile";
import { PageWindow } from "@/components/landing/page-window";
import { Screens } from "@/components/landing/screens";
import { Wall } from "@/components/landing/wall";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { COMPONENTS_CATALOG, itemsOf, LIBRARY, type LibraryKind } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

function All({ kind, className }: { kind: LibraryKind; className?: string }) {
  const shelf = LIBRARY.find((s) => s.kind === kind)!;
  return (
    <Button variant="muted" className={cn("group h-10 shrink-0 gap-2 self-start rounded-full px-4.5", className)} render={<Link href={shelf.href} className="no-underline" />}>
      All {itemsOf(kind).length} {kind === "ai" ? "AI pieces" : shelf.label.toLowerCase()}
      <ArrowRoll />
    </Button>
  );
}

const title = "display m-0 text-[1.75rem] text-fg sm:text-[2.25rem]";
const text = "mt-3 mb-0 max-w-md text-base leading-relaxed text-body";
const room = "py-16 sm:py-24";

const FACTS = [
  { Icon: TerminalWindowIcon, title: "One command", text: "Installs with the shadcn CLI, from npm, pnpm, yarn or bun." },
  { Icon: CodeIcon, title: "Your code", text: "The file lands in your project. Nothing is hidden in a package." },
  { Icon: SlidersHorizontalIcon, title: "Typed and explained", text: "TypeScript throughout, with the props listed on every page." },
  { Icon: MoonStarsIcon, title: "Light, dark and calm", text: "Both themes are built in, and reduced motion is respected." },
];

const AI: (Tile & { className?: string; at: string })[] = [
  { slug: "ai-composer", ground: "sky", room: 520, at: "max-sm:h-60 sm:col-span-2" },
  { slug: "voice-orb", ground: "night", room: 300, at: "max-sm:hidden" },
  { slug: "agent-approvals", room: 400, at: "" },
  { slug: "model-race", ground: "lilac", room: 440, at: "" },
  { slug: "tool-call", ground: "night", room: 420, at: "" },
];

const QUESTIONS = [
  { id: "need", title: "What do I need to use it?", content: "A React project with Tailwind CSS v4. The shadcn CLI adds the file and the few packages a piece needs. Its page lists them." },
  { id: "account", title: "Do I need an account?", content: "No. Copy the command of a piece, run it in your project, and it is there." },
  { id: "change", title: "Can I change the pieces?", content: "Yes, that is the idea. The code is copied into your project, so you edit it like anything else you wrote." },
  { id: "theme", title: "Will it match my design?", content: "Every colour is a CSS variable, and they are all in one place. Change a few of them and every piece follows. For more than that, open the file." },
  { id: "one", title: "Do I have to take the whole library?", content: "No. Every piece installs on its own, and brings only what it needs." },
];

/** The library is the picture. Everything on this page runs, and says where to get it. */
export function Landing() {
  return (
    <div className="relative isolate">
      <Flight />

      <Container className="pt-10 pb-4 sm:pt-16">
        <div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <h1 className="display rise m-0 text-[clamp(2.5rem,5.2vw,4rem)] !leading-[1.03] text-fg">
            Interfaces that
            <br />
            <span className="whitespace-nowrap">
              feel finished
              {/* The paper plane is the full stop. It waits here until you scroll. */}
              <span data-plane="" className="ml-[.16em] inline-block h-[.42em] w-[.6em] align-baseline" />
            </span>
          </h1>
          <div className="rise lg:pb-1.5" style={{ "--i": 1 } as React.CSSProperties}>
            <p className="m-0 max-w-md text-base leading-relaxed text-body sm:text-[17px]">{COMPONENTS_CATALOG.length} React components, blocks, screens and AI pieces for Tailwind. Try them here, copy one command, and the code is yours.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button className="group h-11 gap-2 rounded-full px-5" render={<Link href="/components" className="no-underline" />}>
                Browse the library
                <ArrowRoll />
              </Button>
              <Button variant="muted" className="h-11 rounded-full px-5" render={<a href="#install" className="no-underline" />}>
                How it works
              </Button>
            </div>
          </div>
        </div>
      </Container>

      <Container id="components" className="scroll-mt-20 pt-6">
        <Wall />
      </Container>

      <Container className="pt-14 sm:pt-20">
        <ul data-stop="" className="m-0 grid list-none gap-x-8 gap-y-8 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {FACTS.map(({ Icon, title: name, text: line }) => (
            <li key={name} className="arrive">
              <Icon weight="duotone" aria-hidden="true" className="size-6 text-brand-text" />
              <h2 className="mt-3 mb-1 text-[15px] font-semibold text-fg">{name}</h2>
              <p className="m-0 max-w-64 text-sm leading-relaxed text-body">{line}</p>
            </li>
          ))}
        </ul>
      </Container>

      <Container id="blocks" className={cn("scroll-mt-12", room)}>
        <div data-stop="">
          <PageWindow>
            <h2 className={title}>A page, block by block</h2>
            <p className={text}>Heroes, prices, questions, footers. They share one rhythm, so they fit together in any order.</p>
            <All kind="block" className="mt-6" />
          </PageWindow>
        </div>
      </Container>

      <Container id="screens" className={cn("scroll-mt-12", room)}>
        <div data-stop="">
          <div className="arrive mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div>
              <h2 className={title}>Whole screens, ready to fill</h2>
              <p className={text}>Drag a meeting, answer a mail, move a card. They work before you connect any data.</p>
            </div>
            <All kind="screen" className="sm:self-end" />
          </div>
          <Screens />
        </div>
      </Container>

      <Container id="ai" className={cn("scroll-mt-12", room)}>
        <div data-stop="">
          <div className="arrive mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
            <div>
              <h2 className={title}>Made for AI products</h2>
              <p className={text}>Composers, agents, approvals, tool calls and costs. The parts every AI app ends up building.</p>
            </div>
            <All kind="ai" className="sm:self-end" />
          </div>
          <ul className="m-0 grid list-none gap-4 p-0 sm:auto-rows-[23rem] sm:grid-cols-2 lg:grid-cols-3">
            {AI.map(({ at, ...tile }) => (
              <li key={tile.slug} className={cn("arrive h-92 min-w-0 sm:h-auto", at)}>
                <LiveTile {...tile} />
              </li>
            ))}
          </ul>
        </div>
      </Container>

      <Container id="install" className={cn("scroll-mt-16", room)}>
        <InstallPanel />
      </Container>

      <Container className={cn(room, "pt-4 sm:pt-8")}>
        <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
          <div>
            <h2 className={title}>Good to know</h2>
            <p className={text}>Something else on your mind? Every piece has a page with its props, its code and what it needs.</p>
          </div>
          <Accordion items={QUESTIONS} defaultOpen={["need"]} className="max-w-none" />
        </div>
      </Container>
    </div>
  );
}
