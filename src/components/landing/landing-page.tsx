import * as React from "react";
import Link from "next/link";
import { siNextdotjs, siReact, siShadcnui, siTailwindcss, siTypescript } from "simple-icons";

import { ArrowRoll } from "@/components/landing/arrow-roll";
import { HowItWorks } from "@/components/landing/how-it-works";
import { LibraryWindow } from "@/components/landing/library-window";
import { ShelfCards } from "@/components/landing/shelf-cards";
import { Container } from "@/components/site/frame";
import { Button } from "@/components/ui/button";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import { cn } from "@/lib/utils";

/** What a piece is made with. Black logos take the colour of the text. Each one moves in its own way when you point at it. */
const MADE_WITH = [
  { name: "React", path: siReact.path, color: "#149eca", move: "group-hover:rotate-180" },
  { name: "Tailwind CSS", path: siTailwindcss.path, color: "#06b6d4", move: "group-hover:translate-x-1 group-hover:-skew-x-12" },
  { name: "TypeScript", path: siTypescript.path, color: "#3178c6", move: "group-hover:-translate-y-1 group-hover:-rotate-8" },
  { name: "Next.js", path: siNextdotjs.path, move: "group-hover:scale-120" },
  { name: "shadcn/ui", path: siShadcnui.path, move: "group-hover:rotate-90" },
];

const step = (i: number) => ({ "--i": i }) as React.CSSProperties;
const soft = "group h-11 gap-2 rounded-full pr-4.5 pl-5";

const Browse = () => (
  <Button className="group h-11 gap-2 rounded-full pr-4.5 pl-5" render={<Link href="/components" className="no-underline" />}>
    Browse the library
    <ArrowRoll />
  </Button>
);

function Heading({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="arrive mb-10 flex flex-col gap-4 px-1 md:mb-12 md:flex-row md:items-end md:justify-between md:gap-10">
      <h2 className="display m-0 max-w-[16ch] text-[2rem] text-fg sm:text-[2.5rem]">{title}</h2>
      <p className="m-0 max-w-sm text-base leading-relaxed text-pretty text-body md:w-80 md:shrink-0 lg:w-96">{children}</p>
    </div>
  );
}

/** A headline, the library in a window, how it works, the four shelves. The footer has the last word. */
export function Landing() {
  return (
    <>
      <Container className="flex flex-col items-center pt-20 pb-14 text-center sm:pt-28 sm:pb-20">
        <h1 className="display rise m-0 text-[2.5rem] text-fg sm:text-[3.25rem]">
          React components
          <br />
          that feel finished
        </h1>
        <p className="rise mt-5 mb-0 max-w-md text-base leading-relaxed text-balance text-body sm:text-[17px]" style={step(1)}>
          {COMPONENTS_CATALOG.length} components, blocks, screens and AI pieces for Tailwind CSS. Copy one, and the code is yours.
        </p>
        <div className="rise mt-8 flex flex-wrap justify-center gap-3" style={step(2)}>
          <Browse />
          <Button variant="muted" className={soft} render={<a href="#how" className="no-underline" />}>
            See how it works
            <ArrowRoll to="down" />
          </Button>
        </div>
      </Container>

      <Container className="rise" style={step(3)}>
        <LibraryWindow />
      </Container>

      <Container className="flex flex-wrap items-center justify-center gap-x-10 gap-y-5 py-12 sm:py-14 lg:justify-between lg:px-12">
        <p className="m-0 text-[15px] text-muted max-lg:w-full max-lg:text-center">Made with tools you know</p>
        {MADE_WITH.map(({ name, path, color, move }) => (
          <span key={name} className="group flex cursor-default items-center gap-2.5 text-[15px] font-medium text-fg">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={cn("size-5 shrink-0 transition-transform duration-500 ease-[cubic-bezier(.2,0,0,1)] motion-reduce:transform-none", move)}
              fill={color ?? "currentColor"}
            >
              <path d={path} />
            </svg>
            {name}
          </span>
        ))}
      </Container>

      <Container id="how" className="scroll-mt-10 pt-20 sm:pt-28">
        <Heading
          title={
            <>
              One line in.
              <br />
              The code is yours.
            </>
          }
        >
          No account, and no package to keep up with. The files live in your project, next to your own.
        </Heading>
        <HowItWorks />
      </Container>

      <Container className="pt-28 sm:pt-40">
        <Heading title="From one button to a whole screen">Four shelves, drawn in one style, so what you take from one fits with the others.</Heading>
        <ShelfCards />
      </Container>

      {/* The footer comes right after this, and it is a keyboard. */}
      <Container className="arrive flex flex-col items-center pt-28 text-center sm:pt-40">
        <h2 className="display m-0 text-[2rem] text-fg sm:text-[2.5rem]">Press any key</h2>
        <p className="mt-4 mb-0 max-w-lg text-base leading-relaxed text-balance text-body">
          Every one goes somewhere.<span className="pointer-coarse:hidden"> Click it, or type it on your own keyboard.</span>
        </p>
      </Container>
    </>
  );
}
