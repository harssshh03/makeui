"use client";

import * as React from "react";
import { useReducedMotion } from "motion/react";

import { PaperPlane } from "@/components/docs/paper-plane";
import { sendPaper } from "@/components/landing/paper-sheet";
import { glide, type Glide } from "@/lib/glide";

/** Below this the page has no margin left for the trail. The plane stays in the headline then. */
const ROOM = 1392;
/** Sideways for every pixel down, where one bend meets the next. Every curve joins at this slope, so there are no corners. */
const LEAN = 0.21;

interface Way {
  d: string;
  /** Height on the trail, and how far down the screen it should be when the plane gets there. */
  marks: [y: number, screen: number][];
  /** The middle of the sheet the plane turns into, and its top edge. */
  land: { x: number; y: number; top: number };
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

/** From the full stop of the headline, down one margin, across, down the other, and into the middle of the sheet it unfolds to. */
function route(root: HTMLElement): Way | null {
  const from = root.querySelector<HTMLElement>("[data-plane]");
  const to = root.querySelector<HTMLElement>("[data-land]");
  const stops = [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((el) => place(el, root));
  if (!from || !to || !stops[0]) return null;
  const width = root.offsetWidth;
  const slot = place(from, root);
  const [sx, sy] = [(slot.left + slot.right) / 2, (slot.top + slot.bottom) / 2];
  const last = place(to, root);
  const [ex, ey] = [(last.left + last.right) / 2, (last.top + last.bottom) / 2];
  const land = { x: ex, y: ey, top: last.top };
  if (width < ROOM) return { d: `M${sx} ${sy}h40`, marks: [], land };

  const sides = [(width + stops[0].right) / 2, stops[0].left / 2];
  let x = sides[0]!;
  let y = sy + 190;
  // The first swoop is quick, or the page would scroll away from under it.
  const marks: Way["marks"] = [[y, 0.32]];
  let bend = 1;
  let d = `M${sx} ${sy}C${sx + (x - sx) * 0.7} ${sy} ${x - LEAN * 150} ${sy + 40} ${x} ${y}`;
  const down = (end: number) => {
    const n = Math.max(1, Math.round((end - y) / 170));
    const step = (end - y) / n;
    const sway = LEAN * step * 0.36;
    for (let i = 0; i < n; i++, bend = -bend) {
      d += `C${x + bend * sway} ${y + step * 0.36} ${x + bend * sway} ${y + step * 0.64} ${x} ${y + step}`;
      y += step;
    }
  };
  stops.forEach((stop, i) => {
    const side = sides[i % 2]!;
    const gap = stop.top - y;
    if (side !== x) {
      const [deep, lean] = [gap * 0.86, bend * LEAN * gap * 0.86];
      d += `C${x + lean} ${y + deep} ${side - lean} ${stop.top - deep} ${side} ${stop.top}`;
      x = side;
      y = stop.top;
    } else down(stop.top);
    marks.push([stop.top, 0.4]);
    down(stop.bottom);
    marks.push([stop.bottom, 0.68]);
  });
  down(ey - 150);
  d += `C${x + bend * LEAN * 110} ${ey - 40} ${x + (ex - x) * 0.35} ${ey} ${ex} ${ey}`;
  marks.push([ey, 0.86]);
  return { d, marks, land };
}

/** Where the wing tips are, counted from the middle of the plane, and the colour each wing leaves behind. */
const WINGS = [
  { back: 13, out: -10.2, ink: "#9599ff" },
  { back: 11, out: 9.5, ink: "#6c70f1" },
] as const;
/** How long the lines are while the plane rests, and at most. */
const [REST, LONG] = [150, 620];

/** The outline of one line: as thick as a pen at the wing, nothing at the end, and drifting towards the other one. */
function wake(point: Glide["point"], at: number, end: number, turn: number, { back, out }: (typeof WINGS)[number]) {
  const way = Math.sign(at - end) || 1;
  const from = at - way * back;
  const long = Math.abs(from - end);
  const n = Math.max(4, Math.ceil(long / 9));
  const thick = 1.15 * Math.min(1, long / 60);
  const [x0, y0] = point(at);
  const tip = [x0 - Math.cos(turn) * back - Math.sin(turn) * out, y0 - Math.sin(turn) * back + Math.cos(turn) * out] as const;
  const [left, right]: [string[], string[]] = [[], []];
  /** How far the wing is from the path. The plane turns a little late, so the line starts at the wing and eases onto the path. */
  let off = [0, 0];
  let head = [0, 0];
  let tail = [0, 0];
  for (let i = 0; i <= n; i++) {
    const k = i / n;
    const s = from + (end - from) * k;
    const [x, y] = point(s);
    const [ax, ay] = point(s - 3);
    const [bx, by] = point(s + 3);
    const angle = Math.atan2((by - ay) * way, (bx - ax) * way);
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const side = out * (1 - 0.72 * k);
    let [px, py] = [x - sin * side, y + cos * side];
    if (!i) off = [tip[0] - px, tip[1] - py];
    const ease = Math.exp(-(((k * long) / 70) ** 2));
    px += off[0]! * ease;
    py += off[1]! * ease;
    const half = thick * (1 - k) ** 0.8;
    left.push(`${(px - sin * half).toFixed(1)} ${(py + cos * half).toFixed(1)}`);
    right.unshift(`${(px + sin * half).toFixed(1)} ${(py - cos * half).toFixed(1)}`);
    if (!i) head = [px, py];
    tail = [px, py];
  }
  return { d: `M${left.join("L")}L${right.join("L")}Z`, head, tail };
}

/** The paper plane leaves the headline when you scroll, draws a line with each wing, and unfolds into the sheet at the end. */
export function Flight() {
  const reduced = useReducedMotion();
  const id = React.useId();
  const box = React.useRef<HTMLDivElement>(null);
  const line = React.useRef<SVGPathElement>(null);
  const wakes = React.useRef<SVGSVGElement>(null);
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
    const sheet = root?.querySelector<HTMLElement>("[data-land]");
    if (!path || !root || !sheet || !way) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    /** The sheet is still below the screen, or only just peeks in. */
    const below = () => top + way.land.top - window.scrollY > window.innerHeight * 0.92;

    if (!way.marks.length) {
      // The plane stays behind the last word.
      const rest = path.getPointAtLength(0);
      if (spot.current) spot.current.style.transform = `translate3d(${rest.x}px, ${rest.y}px, 0)`;
      // No room to fly here. The sheet unfolds by itself when you get to it.
      if (reduced || !below()) return sendPaper(sheet, { open: true });
      sendPaper(sheet, { open: false });
      const [x, y] = [sheet.offsetWidth * -0.3, sheet.offsetHeight * -0.3];
      const watch = new IntersectionObserver(([entry]) => entry?.isIntersecting && sendPaper(sheet, { open: true, x, y, turn: 40 }), { threshold: 0.3 });
      watch.observe(sheet);
      return () => watch.disconnect();
    }

    /** The plane, and the far end of its lines. */
    let at = -1;
    let end = 0;
    let forward = 1;
    let before = 0;
    let frame = 0;
    let moved = false;
    /** Where the plane is going, and whether it is a sheet of paper right now. */
    let target = 0;
    let landed = !below();
    const turnInto = (paper: boolean) => {
      landed = paper;
      const [x, y] = at < 0 ? [way.land.x, way.land.y] : flight.point(at);
      const turn = Number(nose.current?.dataset.turn ?? 0);
      if (!reduced) sendPaper(sheet, { open: paper, x: x - way.land.x, y: y - way.land.y, turn });
      if (spot.current) spot.current.style.visibility = paper ? "hidden" : "";
      if (wakes.current) wakes.current.style.opacity = paper ? "0" : "1";
    };
    const draw = () => {
      const short = Math.abs(at - end) < 18;
      const turn = (Number(nose.current?.dataset.turn ?? 0) * Math.PI) / 180;
      WINGS.forEach((wing, i) => {
        const shape = wakes.current?.querySelectorAll("path")[i];
        const ink = wakes.current?.querySelectorAll("linearGradient")[i];
        if (!shape || !ink) return;
        if (short) return shape.setAttribute("d", "");
        const { d, head, tail } = wake(flight.point, at, end, turn, wing);
        shape.setAttribute("d", d);
        ["x1", "y1", "x2", "y2"].forEach((key, k) => ink.setAttribute(key, [...head, ...tail][k]!.toFixed(1)));
      });
    };
    /** The far end of the lines comes after the plane, slower than it. True while it is on its way. */
    const follow = () => {
      const now = performance.now();
      const dt = Math.min(0.05, (now - before) / 1000);
      before = now;
      const goal = at - forward * Math.min(REST, at * 0.5);
      end += (goal - end) * (reduced ? 1 : 1 - Math.exp(-2.8 * dt));
      end = Math.min(at + LONG, Math.max(at - LONG, end, 0));
      draw();
      return Math.abs(goal - end) > 0.5;
    };
    const settle = () => {
      const more = moved || follow();
      moved = false;
      frame = more ? requestAnimationFrame(settle) : 0;
    };

    const flight = glide(path, spot.current, nose.current, {
      every: 3,
      pull: 9,
      onMove: (length) => {
        if (at < 0) at = end = length;
        if (Math.abs(length - at) > 0.4) forward = Math.sign(length - at);
        at = length;
        moved = true;
        if (!frame) {
          before = performance.now() - 16;
          frame = requestAnimationFrame(settle);
        }
        // Drawn together with the plane, so the lines never come off the wings.
        follow();
        if (!landed && target === flight.total && target - length < 70) turnInto(true);
      },
    });
    turnInto(landed);
    const last = document.documentElement.scrollHeight - window.innerHeight;
    const stops: [scroll: number, length: number][] = [[0, 0]];
    for (const [i, [y, screen]] of way.marks.entries()) {
      const final = i === way.marks.length - 1;
      const scroll = Math.min(last - (final ? 0 : 40), top + y - screen * window.innerHeight);
      stops.push([Math.max(stops.at(-1)![0] + 1, scroll), final ? flight.total : flight.at(y)]);
    }
    const update = () => {
      const y = window.scrollY;
      // Once it is a sheet it stays one while you can see it, so it never folds up under your hands.
      if (landed && !below()) target = flight.total;
      else {
        const i = stops.findIndex(([scroll]) => scroll > y);
        const [[a, from], [b, to]] = i < 1 ? [stops.at(-1)!, stops.at(-1)!] : [stops[i - 1]!, stops[i]!];
        target = i < 1 ? flight.total : from + ((y - a) / (b - a)) * (to - from);
        if (landed) turnInto(false);
      }
      flight.go(target, reduced ?? false);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      flight.stop();
      window.removeEventListener("scroll", update);
    };
  }, [reduced, way]);

  return (
    <div ref={box} aria-hidden={way ? undefined : true} className="pointer-events-none absolute inset-0 z-20 overflow-clip">
      {way ? (
        <>
          {/* The way itself is never shown. The plane only reads it. */}
          <svg aria-hidden="true" className="absolute size-0">
            <path ref={line} d={way.d} fill="none" />
          </svg>
          <svg aria-hidden="true" ref={wakes} className="absolute top-0 left-0 size-px overflow-visible transition-opacity duration-300">
            {WINGS.map(({ ink }, i) => (
              <React.Fragment key={ink}>
                <linearGradient id={`${id}-${i}`} gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor={ink} />
                  <stop offset="0.35" stopColor={ink} stopOpacity="0.6" />
                  <stop offset="1" stopColor={ink} stopOpacity="0" />
                </linearGradient>
                <path fill={`url(#${id}-${i})`} />
              </React.Fragment>
            ))}
          </svg>
          <PaperPlane spot={spot} nose={nose} className="w-[clamp(1.3rem,2.3vw,2rem)]" />
        </>
      ) : null}
    </div>
  );
}
