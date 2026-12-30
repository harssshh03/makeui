"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { PaperPlane } from "@/components/docs/paper-plane";
import { glide, type Glide } from "@/lib/glide";
import { cn } from "@/lib/utils";

export interface PageSection {
  id: string;
  label: string;
}

const ROW = 36;
const X = 14;
const SWAY = 11;
/** Dots between two stops, on the way that is still ahead. */
const DOTS = 7;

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

/** The air behind the plane: a thin line that is finest where it began. */
function wake(flight: Glide, at: number) {
  // It comes out from under the tail.
  const end = at - 9;
  if (end < 2) return "";
  const n = Math.ceil(end / 2.5);
  const sides: [string[], string[]] = [[], []];
  for (let i = 0; i <= n; i++) {
    const s = (end * i) / n;
    const [x, y] = flight.point(s);
    const [ax, ay] = flight.point(Math.max(0, s - 1));
    const [bx, by] = flight.point(s + 1);
    const long = Math.hypot(bx - ax, by - ay) || 1;
    const half = 0.3 + 0.95 * (i / n) ** 1.7;
    const [nx, ny] = [(-(by - ay) / long) * half, ((bx - ax) / long) * half];
    sides[0].push(`${(x + nx).toFixed(2)} ${(y + ny).toFixed(2)}`);
    sides[1].unshift(`${(x - nx).toFixed(2)} ${(y - ny).toFixed(2)}`);
  }
  return `M${sides[0].join("L")}L${sides[1].join("L")}Z`;
}

/** Section list beside a component page. A paper plane glides down the trail as you scroll, and turns round when you go back up. */
export function OnThisPage({ sections }: { sections: PageSection[] }) {
  const reduced = useReducedMotion();
  const line = React.useRef<SVGPathElement>(null);
  const flown = React.useRef<SVGPathElement>(null);
  const ahead = React.useRef<SVGRectElement>(null);
  const plane = React.useRef<HTMLSpanElement>(null);
  const nose = React.useRef<HTMLSpanElement>(null);
  const [index, setIndex] = React.useState(0);

  React.useEffect(() => {
    const path = line.current;
    if (!path) return;
    const flight = glide(path, plane.current, nose.current, {
      onMove: (at, _, y) => {
        flown.current?.setAttribute("d", wake(flight, at));
        // What is behind the plane has been flown, so its dots make room for the line.
        ahead.current?.setAttribute("y", y.toFixed(1));
      },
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
  const id = React.useId();

  return (
    <nav aria-label="On this page" className="sticky top-24 z-10 hidden w-44 shrink-0 self-start xl:block">
      <p className="mb-3 text-xs font-medium text-muted">On this page</p>
      <div className="relative" style={{ height }}>
        <svg width={X * 2} height={height} aria-hidden="true" fill="none" className="absolute top-0 left-0 overflow-visible">
          <clipPath id={id}>
            <rect ref={ahead} x="-10" y="0" width={X * 2 + 20} height={height} />
          </clipPath>
          <path ref={line} d={d} strokeWidth="2" strokeLinecap="round" strokeDasharray="0 1" pathLength={(sections.length - 1) * DOTS} clipPath={`url(#${id})`} className="stroke-line-strong" />
          <path ref={flown} className="fill-brand" />
          {/* One stop for each section. */}
          {sections.map((s, i) => (
            <circle key={s.id} cx={X} cy={ROW / 2 + i * ROW} r={i <= index ? 2.75 : 2.25} className={cn("transition-[fill,r] duration-300", i <= index ? "fill-brand" : "fill-muted/60")} />
          ))}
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
