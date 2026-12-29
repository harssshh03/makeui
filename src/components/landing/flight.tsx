"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { PaperPlane } from "@/components/docs/paper-plane";
import { glide } from "@/lib/glide";

/** Below this the page has no margin left for the trail. The plane stays in the headline then. */
const ROOM = 1392;
const SWAY = 13;

interface Way {
  d: string;
  width: number;
  height: number;
  /** Height on the trail, and how far down the screen it should be when the plane gets there. */
  marks: [y: number, screen: number][];
}

/** Where something is inside the page, whatever it is animating at the moment. */
function place(el: HTMLElement, root: HTMLElement) {
  let [x, y] = [0, 0];
  for (let at: HTMLElement | null = el; at && at !== root; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { left: x, top: y, right: x + el.offsetWidth, bottom: y + el.offsetHeight };
}

/** From the full stop of the headline, down one margin, across, down the other, and on to the last stop. */
function route(root: HTMLElement): Way | null {
  const from = root.querySelector<HTMLElement>("[data-plane]");
  const to = root.querySelector<HTMLElement>("[data-land]");
  const stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => place(el, root));
  if (!from || !to || !stops[0]) return null;
  const [width, height] = [root.offsetWidth, root.offsetHeight];
  const slot = place(from, root);
  const [sx, sy] = [(slot.left + slot.right) / 2, (slot.top + slot.bottom) / 2];
  if (width < ROOM) return { d: `M${sx} ${sy}h40`, width, height, marks: [] };

  const sides = [(width + stops[0].right) / 2, stops[0].left / 2];
  const marks: Way["marks"] = [];
  let x = sides[0]!;
  let y = sy + 190;
  let d = `M${sx} ${sy}C${sx + (x - sx) * 0.7} ${sy} ${x} ${sy + 40} ${x} ${y}`;
  let bend = 1;
  const down = (end: number) => {
    const n = Math.max(1, Math.round((end - y) / 170));
    const step = (end - y) / n;
    for (let i = 0; i < n; i++, bend = -bend) {
      d += `C${x + bend * SWAY} ${y + step * 0.36} ${x + bend * SWAY} ${y + step * 0.64} ${x} ${y + step}`;
      y += step;
    }
  };
  stops.forEach((stop, i) => {
    const side = sides[i % 2]!;
    const gap = stop.top - y;
    if (side !== x) {
      d += `C${x} ${y + gap * 0.86} ${side} ${stop.top - gap * 0.86} ${side} ${stop.top}`;
      x = side;
      y = stop.top;
    } else down(stop.top);
    marks.push([stop.top, 0.4]);
    down(stop.bottom);
    marks.push([stop.bottom, 0.68]);
  });
  const last = place(to, root);
  const [ex, ey] = [last.left - 32, (last.top + last.bottom) / 2];
  down(ey - 90);
  d += `C${x} ${ey - 30} ${x + 2} ${ey} ${ex} ${ey}`;
  marks.push([ey, 0.6]);
  return { d, width, height, marks };
}

/** The paper plane shows the way through the page. It leaves the headline when you scroll and lands at the install command. */
export function Flight() {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const line = React.useRef<SVGPathElement>(null);
  const shade = React.useRef<HTMLDivElement>(null);
  const flown = React.useRef<HTMLDivElement>(null);
  const spot = React.useRef<HTMLSpanElement>(null);
  const nose = React.useRef<HTMLSpanElement>(null);
  const [way, setWay] = React.useState<Way | null>(null);

  React.useLayoutEffect(() => {
    const root = box.current?.parentElement;
    if (!root) return;
    const measure = () =>
      setWay((old) => {
        const next = route(root);
        return next?.d === old?.d ? old : next;
      });
    const watch = new ResizeObserver(measure);
    watch.observe(root);
    // The headline is wider or narrower once its font is in.
    void document.fonts.ready.then(measure);
    return () => watch.disconnect();
  }, []);

  React.useLayoutEffect(() => {
    const path = line.current;
    const root = box.current?.parentElement;
    if (!path || !root || !way) return;
    const flight = glide(path, spot.current, nose.current, {
      every: 3,
      pull: 9,
      onMove: (_at, _x, at) => {
        // A hair above the plane, or a flat stretch would be half coloured before it gets there.
        const y = at - 2;
        // Two layers slide against each other, so the coloured part grows without drawing anything again.
        if (shade.current) shade.current.style.transform = `translate3d(0, ${(y - way.height).toFixed(1)}px, 0)`;
        if (flown.current) flown.current.style.transform = `translate3d(0, ${(way.height - y).toFixed(1)}px, 0)`;
      },
    });
    const top = root.getBoundingClientRect().top + window.scrollY;
    const end = document.documentElement.scrollHeight - window.innerHeight;
    const stops: [scroll: number, length: number][] = [[0, 0]];
    for (const [i, [y, screen]] of way.marks.entries()) {
      const last = i === way.marks.length - 1;
      const scroll = Math.min(end - (last ? 0 : 40), top + y - screen * window.innerHeight);
      stops.push([Math.max(stops.at(-1)![0] + 1, scroll), last ? flight.total : flight.at(y)]);
    }
    const update = () => {
      const y = window.scrollY;
      const i = stops.findIndex(([scroll]) => scroll > y);
      if (i < 1) return flight.go(stops.at(-1)![1], reduced ?? false);
      const [[a, from], [b, to]] = [stops[i - 1]!, stops[i]!];
      flight.go(from + ((y - a) / (b - a)) * (to - from), reduced ?? false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      flight.stop();
      window.removeEventListener("scroll", update);
    };
  }, [reduced, way]);

  const trail = {
    d: way?.d,
    fill: "none",
    strokeWidth: 1.75,
    strokeLinecap: "round",
    strokeDasharray: "4 9",
  } as const;
  const wide = Boolean(way?.marks.length);

  return (
    <>
      <div ref={box} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        {way ? (
          <>
            <svg width={way.width} height={way.height} className="absolute inset-0">
              <path ref={line} {...trail} className={wide ? "stroke-line-strong" : "stroke-transparent"} />
            </svg>
            {wide ? (
              <div ref={shade} className="absolute inset-0 overflow-hidden will-change-transform">
                <div ref={flown} className="absolute inset-0 will-change-transform">
                  <svg width={way.width} height={way.height} className="absolute inset-0">
                    <path {...trail} className="stroke-brand" />
                  </svg>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </div>
      <div className="pointer-events-none absolute inset-0 z-20 overflow-clip">
        {way ? <PaperPlane spot={spot} nose={nose} className="w-[clamp(1.3rem,2.3vw,2rem)]" /> : null}
      </div>
    </>
  );
}
