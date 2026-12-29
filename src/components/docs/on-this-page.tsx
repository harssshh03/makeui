"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { PaperPlane } from "@/components/docs/paper-plane";
import { glide } from "@/lib/glide";
import { cn } from "@/lib/utils";

export interface PageSection {
  id: string;
  label: string;
}

const ROW = 36;
const X = 14;
const SWAY = 11;
/** Dash and gap. Four of them fit between two stops, so the trail starts and ends on a whole dash. */
const DASH = 3.5;
const GAP = 5.5;

/** A trail from the first stop to the last. It sets off straight down and lands straight down. */
function trail(stops: number) {
  const bend = ROW * 0.36;
  const last = stops - 2;
  let d = `M${X} ${ROW / 2}`;
  for (let i = 0; i <= last; i++) {
    const y = ROW / 2 + i * ROW;
    const x = X + (i % 2 ? -SWAY : SWAY);
    d += `C${i ? x : X} ${y + bend} ${i === last ? X : x} ${y + ROW - bend} ${X} ${y + ROW}`;
  }
  return d;
}

/** Section list beside a component page. A paper plane glides down the trail as you scroll, and turns round when you go back up. */
export function OnThisPage({ sections }: { sections: PageSection[] }) {
  const reduced = useReducedMotion();
  const id = React.useId();
  const line = React.useRef<SVGPathElement>(null);
  const flown = React.useRef<SVGPathElement>(null);
  const plane = React.useRef<HTMLSpanElement>(null);
  const nose = React.useRef<HTMLSpanElement>(null);
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const path = line.current;
    if (!path) return;
    const flight = glide(path, plane.current, nose.current, {
      onMove: (at) => flown.current?.setAttribute("stroke-dasharray", `${at.toFixed(2)} ${flight.total}`),
    });
    const marks = sections.map((_, i) => (i === sections.length - 1 ? flight.total : flight.at((i + 0.5) * ROW)));
    let stops: number[] = [];

    const measure = () => {
      const end = document.documentElement.scrollHeight - window.innerHeight;
      const tops = sections.map((s) => {
        const el = document.getElementById(s.id);
        return el ? Math.max(0, el.getBoundingClientRect().top + window.scrollY - 160) : 0;
      });
      // The last stops often fit on one screen, so squeeze the way there until all of them can be reached.
      const last = tops.at(-1) ?? 0;
      stops = last > end && last > 0 ? tops.map((t) => (t * end) / last) : tops;
    };
    const update = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < stops.length - 1 && y >= stops[i + 1]! - 1) i++;
      const from = stops[i] ?? 0;
      const to = stops[i + 1];
      const part = to === undefined || to <= from ? 0 : Math.min(1, Math.max(0, (y - from) / (to - from)));
      const mark = marks[i] ?? 0;
      flight.go(mark + part * ((marks[i + 1] ?? mark) - mark), reduced ?? false);
      setIndex(part > 0.6 ? i + 1 : i);
    };
    const settle = () => {
      measure();
      update();
    };

    settle();
    const resize = new ResizeObserver(settle);
    resize.observe(document.body);
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      flight.stop();
      resize.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [reduced, sections]);

  const height = ROW * sections.length;
  const d = trail(sections.length);
  const dashes = {
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeDasharray: `${DASH} ${GAP}`,
    pathLength: (sections.length - 1) * 4 * (DASH + GAP) + DASH,
  } as const;

  return (
    <nav aria-label="On this page" className="sticky top-24 z-10 hidden w-44 shrink-0 self-start xl:block">
      <p className="mb-3 text-xs font-medium text-muted">On this page</p>
      <div className="relative" style={{ height }}>
        <svg width={X * 2} height={height} aria-hidden="true" fill="none" className="absolute top-0 left-0 overflow-visible">
          <mask id={`${id}-flown`} maskUnits="userSpaceOnUse" x="-10" y="-10" width={X * 2 + 20} height={height + 20}>
            <path ref={flown} d={d} stroke="#fff" strokeWidth="6" strokeDasharray="0 9999" />
          </mask>
          <path ref={line} d={d} {...dashes} className="stroke-line-strong" />
          <path d={d} {...dashes} mask={`url(#${id}-flown)`} className="stroke-brand" />
        </svg>
        <ul className="absolute inset-0 m-0 list-none p-0">
          {sections.map((s, i) => (
            <li key={s.id} style={{ height: ROW }} className="flex items-center pl-11">
              <a
                href={`#${s.id}`}
                aria-current={i === index ? "location" : undefined}
                className={cn(
                  "rounded-md py-1 pr-2 text-[13px] whitespace-nowrap no-underline outline-none transition-colors duration-200 hover:text-fg",
                  i === index ? "font-medium text-fg" : "text-muted",
                )}
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <PaperPlane spot={plane} nose={nose} />
      </div>
    </nav>
  );
}
