"use client";

import * as React from "react";
import { animate, useInView, useReducedMotion } from "motion/react";
import { HandGrabbingIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

type Point = readonly [x: number, y: number];
type Axis = "x" | "y";
/** One fold that is done: which way it went, and from which side. */
type Fold = { axis: Axis; from: 1 | -1 };
type Rect = { x0: number; y0: number; x1: number; y1: number };

export interface PaperFoldProps {
  /** The front of the sheet. It stays live, also while a corner is up. */
  children: React.ReactNode;
  /** What it is called. Shown on the folded sheet, and read out. */
  name: string;
  /** Printed on the back. You see it when the sheet is folded once. */
  back?: React.ReactNode;
  /** Colour of the back, like origami paper. Left out, the front shines through a little. */
  color?: string;
  /** How many times it is folded. Leave it out and the sheet keeps count itself. */
  folds?: number;
  defaultFolds?: number;
  onFoldsChange?: (folds: number) => void;
  /** How often it can be folded. */
  max?: number;
  /** Shows how it works: a hand takes the corner and pulls it over, twice. It is gone for good once you fold it yourself. */
  peek?: boolean;
  /** Once folded, the sheet can be moved around. It goes home when it opens. */
  loose?: boolean;
  /** Keeps the folded sheet in the middle of its place. */
  centered?: boolean;
  /** Classes for the sheet: its size, its padding, its round corners. */
  className?: string;
}

const dot = (a: Point, b: Point) => a[0] * b[0] + a[1] * b[1];
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const px = (points: Point[]) => (points.length < 3 ? "polygon(0 0)" : `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(",")})`);

/** The outline of the sheet, with its round corners, walked clockwise. */
function outline(w: number, h: number, radius: number): Point[] {
  const r = Math.min(radius, w / 2, h / 2);
  const corners: [number, number, number][] = [[w - r, r, -90], [w - r, h - r, 0], [r, h - r, 90], [r, r, 180]];
  return corners.flatMap(([cx, cy, from]) =>
    Array.from({ length: 7 }, (_, i): Point => {
      const a = ((from + i * 15) * Math.PI) / 180;
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    }),
  );
}

/** Keeps the part of a shape where `far` is at least nought. */
function cut(shape: Point[], far: (p: Point) => number): Point[] {
  return shape.flatMap((b, i) => {
    const a = shape[(i + shape.length - 1) % shape.length]!;
    const [fa, fb] = [far(a), far(b)];
    const out: Point[] = [];
    if (fa >= 0 !== fb >= 0) out.push([lerp(a[0], b[0], fa / (fa - fb)), lerp(a[1], b[1], fa / (fa - fb))]);
    if (fb >= 0) out.push(b);
    return out;
  });
}

const inside = (shape: Point[], { x0, y0, x1, y1 }: Rect) =>
  cut(cut(cut(cut(shape, (p) => p[0] - x0), (p) => x1 - p[0]), (p) => p[1] - y0), (p) => y1 - p[1]);

/** More points on every side, so that a side can bend. */
const dense = (shape: Point[]) =>
  shape.flatMap((b, i) => {
    const a = shape[(i + shape.length - 1) % shape.length]!;
    const n = Math.min(16, Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)));
    return Array.from({ length: n }, (_, k): Point => [lerp(a[0], b[0], (k + 1) / n), lerp(a[1], b[1], (k + 1) / n)]);
  });

/** What is left of the sheet after these folds. */
function left(w: number, h: number, folds: Fold[]): Rect {
  return folds.reduce<Rect>(
    (r, { axis, from }) => {
      const [a, b] = axis === "x" ? [r.x0, r.x1] : [r.y0, r.y1];
      const middle = (a + b) / 2;
      const [lo, hi] = from > 0 ? [a, middle] : [middle, b];
      return axis === "x" ? { ...r, x0: lo, x1: hi } : { ...r, y0: lo, y1: hi };
    },
    { x0: 0, y0: 0, x1: w, y1: h },
  );
}

/** How round the paper bends while it is held, and when it lies flat. */
const [BEND, FLAT] = [15, 1.3];
/** By itself it always halves the longer side. */
const longer = ({ x0, y0, x1, y1 }: Rect): Axis => (x1 - x0 > y1 - y0 ? "x" : "y");
const alone = (w: number, h: number, n: number) => {
  const folds: Fold[] = [];
  while (folds.length < n) folds.push({ axis: longer(left(w, h, folds)), from: 1 });
  return folds;
};
/** Where you can take hold of the sheet: a corner folds either way, a side folds one way. */
const HANDLES = [
  { x: 1, y: 1 }, { x: -1, y: 1 }, { x: 1, y: -1 }, { x: -1, y: -1 },
  { x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 },
] as const;

/** Turns a way on the screen into a way on the sheet, whatever angle or size the sheet is shown at. */
function compass(sheet: HTMLElement) {
  const pin = sheet.appendChild(document.createElement("i"));
  const spot = (x: number, y: number): Point => {
    pin.style.cssText = `position:absolute;left:${x}px;top:${y}px`;
    const box = pin.getBoundingClientRect();
    return [box.x, box.y];
  };
  const [o, a, b] = [spot(0, 0), spot(100, 0), spot(0, 100)];
  pin.remove();
  const [ax, ay, bx, by] = [(a[0] - o[0]) / 100, (a[1] - o[1]) / 100, (b[0] - o[0]) / 100, (b[1] - o[1]) / 100];
  const size = ax * by - bx * ay || 1;
  return (x: number, y: number): Point => [(x * by - y * bx) / size, (y * ax - x * ay) / size];
}

/** Everything one flap needs, worked out from where the paper is held and where that point is now. */
function bend(sheet: Point[], hold: Point, now: Point, roundest: number) {
  const v: Point = [hold[0] - now[0], hold[1] - now[1]];
  const reach = Math.hypot(...v);
  if (reach < 1) return null;
  const n: Point = [v[0] / reach, v[1] / reach];
  const r = Math.min(roundest, (reach / Math.PI) * 0.8);
  // The sheet lies flat up to here, goes half round a roll of this radius, and comes back on top.
  const start = dot(hold, n) - (reach + Math.PI * r) / 2;
  const far = (p: Point) => dot(p, n) - start;
  const move = (p: Point, by: number): Point => [p[0] + n[0] * by, p[1] + n[1] * by];
  const shape = dense(sheet);
  const front = cut(shape, (p) => (Math.PI / 2) * r - far(p)).map((p) => {
    const s = far(p);
    return s > 0 ? move(p, r * Math.sin(s / r) - s) : p;
  });
  const flap = cut(shape, (p) => far(p) - (Math.PI / 2) * r).map((p) => {
    const s = far(p);
    return s < Math.PI * r ? move(p, Math.PI * r - r * Math.sin(s / r) - s) : p;
  });
  const middle = start + (Math.PI * r) / 2;
  const mirror = (p: Point) => move(p, -2 * (dot(p, n) - middle));
  return { n, r, front, flap, shown: flap.map(mirror), middle, edge: start + Math.PI * r - r };
}

/**
 * A sheet that folds like paper. Take a corner or a side and pull it over: let go past the middle and it stays folded.
 * Press the folded sheet to open it again.
 */
export function PaperFold({
  children,
  name,
  back,
  color,
  folds: asked,
  defaultFolds = 0,
  onFoldsChange,
  max = 2,
  peek = false,
  loose = false,
  centered = false,
  className,
}: PaperFoldProps) {
  const reduced = useReducedMotion();
  const root = React.useRef<HTMLDivElement>(null);
  const front = React.useRef<HTMLDivElement>(null);
  const ground = React.useRef<HTMLSpanElement>(null);
  const flaps = React.useRef<(HTMLDivElement | null)[]>([]);
  const [own, setOwn] = React.useState(defaultFolds);
  const [done, setDone] = React.useState<Fold[]>(() => Array.from({ length: Math.min(max, asked ?? defaultFolds) }, () => ({ axis: "x", from: 1 })));
  /** A flap that is up in the air right now. */
  const [air, setAir] = React.useState<Fold | null>(null);
  const [size, setSize] = React.useState<Point>([0, 0]);
  const run = React.useRef<ReturnType<typeof animate>>(undefined);
  const held = React.useRef<{ hold: Point; now: Point; bend: number } | null>(null);
  /** The handle whose corner looks up, and whether somebody is pulling right now. */
  const [near, setNear] = React.useState<number | null>(null);
  const grabbed = React.useRef(false);
  /** The hand that shows the move, how often it did, and whether somebody knows by now. */
  const hand = React.useRef<HTMLSpanElement>(null);
  const shown = React.useRef(0);
  const [knows, setKnows] = React.useState(false);
  const seen = useInView(root, { amount: 0.7 });
  const goal = Math.min(max, asked ?? own);
  const [w, h] = size;
  const rect = left(w, h, done);

  const sheetOf = (folds: Fold[]) => inside(outline(w, h, parseFloat(getComputedStyle(front.current!).borderTopLeftRadius) || 0), left(w, h, folds));
  /** Someone folded or opened it by hand. */
  const report = (at: number) => {
    if (asked === undefined) setOwn(at);
    setKnows(true);
    if (at !== goal) onFoldsChange?.(at);
  };

  /** Draws the flap with this number, and cuts away what lies under it. */
  const draw = (index: number, folds: Fold[], hold: Point, now: Point, round: number) => {
    const shape = bend(sheetOf(folds), hold, now, round);
    const el = flaps.current[index];
    const under = index ? flaps.current[index - 1] : front.current;
    if (!el || !under || !ground.current) return;
    shine(index);
    el.style.visibility = shape ? "visible" : "hidden";
    if (!shape) {
      if (!index) under.style.clipPath = "";
      return;
    }
    const { n, r, front: stay, flap, shown, middle, edge } = shape;
    const [cast, paper] = [el.children[0] as HTMLElement, el.children[1] as HTMLElement];
    (cast.firstElementChild as HTMLElement).style.clipPath = px(shown);
    cast.style.transform = `translate(${(r * 0.25).toFixed(1)}px, ${(2 + r * 0.8).toFixed(1)}px)`;
    cast.style.setProperty("--cast", (0.16 + Math.min(0.14, r / 90)).toFixed(3));
    const [a, b, c] = [1 - 2 * n[0] * n[0], -2 * n[0] * n[1], 1 - 2 * n[1] * n[1]];
    paper.style.transform = `matrix(${a}, ${b}, ${b}, ${c}, ${2 * middle * n[0]}, ${2 * middle * n[1]})`;
    paper.style.clipPath = px(flap);
    const light = paper.querySelector<HTMLElement>(":scope > [data-light]")!;
    const span = 2 * (w + h);
    light.style.width = `${r * 9}px`;
    light.style.opacity = String(Math.min(1, 0.35 + r / 12));
    light.style.height = `${span}px`;
    light.style.transform = `translate(${edge * n[0]}px, ${edge * n[1]}px) rotate(${Math.atan2(n[1], n[0])}rad) translateY(${-span / 2}px)`;
    // The sheet below ends where the paper starts to rise. A folded one is mirrored, so its shape is too.
    if (!index) under.style.clipPath = px(stay);
    else {
      (under.children[0]!.firstElementChild as HTMLElement).style.clipPath = px([]);
      (under.children[1] as HTMLElement).style.clipPath = px(stay.map((p) => reflect(folds, p)));
    }
    ground.current.style.clipPath = px(stay);
  };

  /** Where a point of the top side sits on the sheet before the last of these folds. */
  const reflect = (folds: Fold[], p: Point): Point => {
    const last = folds.at(-1)!;
    const r = left(w, h, folds.slice(0, -1));
    return last.axis === "x" ? [r.x0 + r.x1 - p[0], p[1]] : [p[0], r.y0 + r.y1 - p[1]];
  };

  /** Where to hold for this fold, and where that point ends up. */
  const ends = (folds: Fold[], { axis, from }: Fold, near?: Point): [Point, Point] => {
    const r = left(w, h, folds);
    const [xs, ys] = [[r.x0, r.x1], [r.y0, r.y1]] as const;
    const side = from > 0 ? 1 : 0;
    if (axis === "x") return [[xs[side]!, near?.[1] ?? r.y1], [xs[1 - side]!, near?.[1] ?? r.y1]];
    return [[near?.[0] ?? r.x1, ys[side]!], [near?.[0] ?? r.x1, ys[1 - side]!]];
  };

  /** What to do as soon as the flap that was asked for is on the page. */
  const ready = React.useRef<(() => void) | null>(null);
  React.useLayoutEffect(() => {
    const next = ready.current;
    ready.current = null;
    next?.();
  });
  /** Brings a flap into the picture. */
  const lift = (fold: Fold, then: () => void) => {
    ready.current = then;
    setAir(fold);
  };
  /** The front shines through the back a little. It is copied once for that. */
  const shine = (index: number) => {
    const el = flaps.current[index];
    const ghost = el?.querySelector<HTMLElement>("[data-ghost]");
    if (ghost && !ghost.childElementCount && front.current) {
      const copy = front.current.cloneNode(true) as HTMLElement;
      copy.style.clipPath = "";
      copy.querySelectorAll("[id]").forEach((node) => node.removeAttribute("id"));
      const drawn = front.current.querySelectorAll("canvas");
      copy.querySelectorAll("canvas").forEach((canvas, i) => canvas.getContext("2d")?.drawImage(drawn[i]!, 0, 0));
      ghost.append(copy);
    }
  };

  /** Puts the hand on the point that is held, or takes it away. */
  const point = (at: Point | null) => {
    const el = hand.current;
    if (!el) return;
    if (at) el.style.translate = `${at[0].toFixed(1)}px ${at[1].toFixed(1)}px`;
    el.dataset.on = String(Boolean(at));
  };

  /** Moves the held point to a place, then calls `then`. */
  const travel = (to: Point, round: number, how: { time?: number; arc?: number }, then: () => void) => {
    const from = held.current!;
    run.current?.stop();
    const finish = () => {
      held.current = { hold: from.hold, now: to, bend: round };
      then();
    };
    if (reduced) return finish();
    const [dx, dy] = [to[0] - from.now[0], to[1] - from.now[1]];
    const arc = how.arc ?? 0;
    run.current = animate(0, 1, {
      ...(how.time ? { duration: how.time, ease: [0.45, 0, 0.15, 1] } : { type: "spring", stiffness: 260, damping: 34 }),
      onUpdate: (k) => {
        const swing = Math.sin(Math.min(1, Math.max(0, k)) * Math.PI) * arc;
        const now: Point = [from.now[0] + dx * k + dy * swing, from.now[1] + dy * k - dx * swing];
        const bow = lerp(from.bend, round, Math.max(0, (k - 0.55) / 0.45));
        held.current = { hold: from.hold, now, bend: bow };
        draw(done.length, done, from.hold, now, bow);
        if (hand.current?.dataset.on === "true") point(now);
      },
      onComplete: finish,
    });
  };

  const settle = (fold: Fold, how: { time?: number; arc?: number; alone?: boolean } = {}) => {
    const [, to] = ends(done, fold, held.current!.hold);
    travel(to, FLAT, how, () => {
      draw(done.length, done, held.current!.hold, to, FLAT);
      held.current = null;
      setDone([...done, fold]);
      setAir(null);
      if (!how.alone) report(done.length + 1);
    });
  };
  const drop = (how: { time?: number; arc?: number } = {}) =>
    travel(held.current!.hold, BEND, how, () => {
      held.current = null;
      if (front.current && !done.length) front.current.style.clipPath = "";
      setAir(null);
    });

  /** Takes the last fold back. */
  const open = (alone = false) => {
    const fold = done.at(-1);
    if (!fold || air) return;
    const before = done.slice(0, -1);
    setDone(before);
    opening.current = { fold, alone };
    setAir(fold);
  };
  const opening = React.useRef<{ fold: Fold; alone: boolean } | null>(null);
  // Runs in the render that already knows the sheet is one fold lighter.
  React.useLayoutEffect(() => {
    if (!opening.current) return;
    const { fold, alone } = opening.current;
    opening.current = null;
    const [hold, now] = ends(done, fold);
    held.current = { hold, now, bend: BEND };
    drop({ time: 0.62, arc: fold.axis === "y" ? -0.12 : 0.12 });
    if (!alone) report(done.length);
  });

  React.useLayoutEffect(() => {
    const el = front.current;
    if (!el) return;
    const measure = () => setSize([el.offsetWidth, el.offsetHeight]);
    measure();
    setDone((folds) => alone(el.offsetWidth, el.offsetHeight, folds.length));
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => {
      watch.disconnect();
      run.current?.stop();
    };
  }, []);

  // Folded sheets are drawn again when they are done, and when their size changes.
  React.useLayoutEffect(() => {
    if (!w || air) return;
    if (!done.length) {
      if (front.current) front.current.style.clipPath = "";
      if (ground.current) ground.current.style.clipPath = "";
      return;
    }
    done.forEach((fold, i) => {
      const before = done.slice(0, i);
      const [hold, now] = ends(before, fold);
      draw(i, before, hold, now, FLAT);
    });
    const shape = px(sheetOf(done));
    if (ground.current) ground.current.style.clipPath = shape;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [w, h, done, air]);

  // Asked for more or fewer folds: one at a time, until it is right.
  React.useEffect(() => {
    if (!w || done.length === goal || grabbed.current || (air && near === null)) return;
    const next = requestAnimationFrame(() => {
      if (air && held.current) {
        // A corner is only looking up. It can go all the way, or lie down first.
        setNear(null);
        return goal > done.length ? settle(air, { alone: true, time: 0.7, arc: air.axis === "y" ? 0.14 : -0.14 }) : drop();
      }
      if (held.current) return;
      if (done.length > goal) return open(true);
      const fold: Fold = { axis: longer(rect), from: 1 };
      const [hold] = ends(done, fold);
      lift(fold, () => {
        held.current = { hold, now: hold, bend: BEND };
        settle(fold, { alone: true, time: done.length ? 0.5 : 0.7, arc: fold.axis === "y" ? 0.14 : -0.14 });
      });
    });
    return () => cancelAnimationFrame(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, done, air, near, w]);

  const corner = (at: { x: number; y: number }): Point => [
    at.x ? (at.x > 0 ? rect.x1 : rect.x0) : (rect.x0 + rect.x1) / 2,
    at.y ? (at.y > 0 ? rect.y1 : rect.y0) : (rect.y0 + rect.y1) / 2,
  ];

  /** The corner looks up when you come near, and lies down when you leave. */
  const look = (i: number) => {
    if (reduced || air || held.current || done.length >= max) return;
    const { x, y } = HANDLES[i]!;
    const hold = corner(HANDLES[i]!);
    setKnows(true);
    setNear(i);
    const deep = x && y ? 30 : 16;
    lift(x && (!y || longer(rect) === "x") ? { axis: "x", from: x as 1 | -1 } : { axis: "y", from: y as 1 | -1 }, () => {
      held.current = { hold, now: hold, bend: BEND };
      travel([hold[0] - x * deep, hold[1] - y * deep], BEND, {}, () => undefined);
    });
  };
  const lookAway = () => {
    if (grabbed.current || near === null) return;
    setNear(null);
    if (held.current && air) drop();
  };

  // The hand takes the corner most of the way over and brings it back. After the second time it only holds the corner up.
  const showing = peek && !knows && !reduced && !done.length && !goal;
  React.useEffect(() => {
    if (!showing || !seen || !w || air || held.current) return;
    const timer = setTimeout(() => {
      const hold = corner(HANDLES[0]);
      const axis = longer(rect);
      const far: Point = axis === "x" ? [hold[0] - (rect.x1 - rect.x0) * 0.8, hold[1] - h * 0.12] : [hold[0] - w * 0.12, hold[1] - (rect.y1 - rect.y0) * 0.8];
      point(hold);
      setNear(0);
      lift({ axis, from: 1 }, () => {
        held.current = { hold, now: hold, bend: BEND };
        if (shown.current++ > 1) return travel([hold[0] - 34, hold[1] - 30], BEND, { time: 0.5 }, () => undefined);
        travel(far, BEND, { time: 1.3, arc: axis === "x" ? -0.12 : 0.12 }, () => {
          run.current = animate(0, 1, {
            duration: 0.35,
            onComplete: () => {
              drop({ time: 0.8, arc: axis === "x" ? 0.08 : -0.08 });
              setTimeout(() => shown.current < 3 && point(null), 760);
            },
          });
        });
      });
    }, shown.current ? 1300 : 900);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing, seen, w, air]);
  React.useEffect(() => {
    if (!showing) point(null);
  }, [showing]);

  const take = (i: number) => (e: React.PointerEvent<HTMLSpanElement>) => {
    if (e.button || done.length >= max || (air && near === null)) return;
    e.preventDefault();
    setKnows(true);
    const grip = e.currentTarget;
    grip.setPointerCapture(e.pointerId);
    run.current?.stop();
    grabbed.current = true;
    const { x, y } = HANDLES[i]!;
    const hold = corner(HANDLES[i]!);
    // Moving pixels on the screen may be scaled or turned, so ask the page how.
    const turned = compass(root.current!);
    let fold: Fold = x ? { axis: "x", from: x as 1 | -1 } : { axis: "y", from: y as 1 | -1 };
    const begin: Point = (near === i && held.current?.now) || hold;
    setAir(fold);
    held.current = { hold, now: begin, bend: BEND };
    let last = { at: performance.now(), p: begin, v: [0, 0] as Point };
    const move = (m: PointerEvent) => {
      const [mx, my] = turned(m.clientX - e.clientX, m.clientY - e.clientY);
      const to: Point = [
        x ? Math.min(rect.x1 + 4, Math.max(rect.x0 - 4, begin[0] + mx)) : hold[0] + mx * 0.35,
        y ? Math.min(rect.y1 + 4, Math.max(rect.y0 - 4, begin[1] + my)) : hold[1] + my * 0.35,
      ];
      const [dx, dy] = [Math.abs(to[0] - hold[0]) / (rect.x1 - rect.x0), Math.abs(to[1] - hold[1]) / (rect.y1 - rect.y0)];
      const axis: Axis = !y ? "x" : !x ? "y" : fold.axis === "x" ? (dy > dx * 1.15 ? "y" : "x") : dx > dy * 1.15 ? "x" : "y";
      if (axis !== fold.axis) {
        fold = { axis, from: (axis === "x" ? x : y) as 1 | -1 };
        setAir(fold);
      }
      const now = performance.now();
      const dt = Math.max(8, now - last.at);
      last = { at: now, p: to, v: [(to[0] - last.p[0]) / dt, (to[1] - last.p[1]) / dt] };
      held.current = { hold, now: to, bend: BEND };
      draw(done.length, done, hold, to, BEND);
    };
    const end = () => {
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", end);
      grip.removeEventListener("pointercancel", end);
      grabbed.current = false;
      setNear(null);
      const k = fold.axis === "x" ? 0 : 1;
      const long = k ? rect.y1 - rect.y0 : rect.x1 - rect.x0;
      // Where it is going counts as much as where it is.
      const reach = (hold[k] - (last.p[k] + last.v[k] * 120)) * fold.from;
      if (reach > long * 0.42) settle(fold);
      else drop();
    };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", end);
    grip.addEventListener("pointercancel", end);
  };

  /** A folded sheet: press to open, drag to move. */
  const carry = (e: React.PointerEvent<HTMLButtonElement>) => {
    const box = root.current;
    if (!loose || !box || e.button) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const from = new DOMMatrix(getComputedStyle(box).translate === "none" ? undefined : `translate(${getComputedStyle(box).translate.split(" ").map((v) => v || "0px").join(",")})`);
    let moved = false;
    const move = (m: PointerEvent) => {
      const [dx, dy] = [m.clientX - e.clientX, m.clientY - e.clientY];
      if (Math.hypot(dx, dy) > 4) moved = true;
      if (moved) box.style.translate = `${from.e + dx}px ${from.f + dy}px`;
    };
    const end = () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
      if (moved) el.addEventListener("click", (c) => c.stopImmediatePropagation(), { capture: true, once: true });
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  };
  const goHome = () => {
    const box = root.current;
    if (!box || !box.style.translate) return;
    box.animate([{ translate: box.style.translate }, { translate: "0px 0px" }], { duration: reduced ? 0 : 520, easing: "cubic-bezier(.3,1.2,.4,1)" });
    box.style.translate = "";
  };

  // It already moves to the middle while it is folding.
  const next = air && goal > done.length ? left(w, h, [...done, air]) : rect;
  const middle: React.CSSProperties | undefined = centered
    ? { transform: `translate(${w / 2 - (next.x0 + next.x1) / 2}px, ${h / 2 - (next.y0 + next.y1) / 2}px)` }
    : undefined;
  // Light words on dark paper, dark words on light paper.
  const ink = color && `oklch(from ${color} clamp(0.24, (0.7 - l) * 100, 1) 0 0)`;
  const layers = air ? [...done, air] : done;
  const top = done.length;
  const place = ({ x0, y0, x1, y1 }: Rect) => ({ left: x0, top: y0, width: x1 - x0, height: y1 - y0 });

  return (
    <div ref={root} data-slot="paper-fold" data-folds={done.length} style={middle} className={cn("relative isolate w-fit max-w-full", centered && w > 0 && "transition-transform duration-600 ease-[cubic-bezier(.45,0,.15,1)] motion-reduce:transition-none", !w && top > 0 && "invisible")}>
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 translate-y-2.5 opacity-16 blur-[14px] dark:opacity-60">
        <span ref={ground} className="block size-full rounded-2xl bg-[#14142b] dark:bg-black" />
      </span>
      <div ref={front} inert={top > 0} className={cn("relative rounded-2xl bg-bg text-fg", top > 0 && "invisible", className)}>
        {children}
      </div>

      {/* It lies below the flaps, so what is printed on the back can have buttons of its own. */}
      {top > 0 && !air ? (
        <button
          type="button"
          aria-label={`Unfold ${name}`}
          onPointerDown={carry}
          onClick={() => {
            goHome();
            open();
          }}
          style={place(rect)}
          className={cn("peer absolute border-0 bg-transparent p-0 outline-none", loose ? "cursor-grab touch-none active:cursor-grabbing" : "cursor-pointer")}
        />
      ) : null}

      {layers.map((fold, i) => {
        // The half that comes over. What is printed on it is turned round, so that you can read it.
        const half = left(w, h, [...layers.slice(0, i), { ...fold, from: -fold.from as 1 | -1 }]);
        const flip = fold.axis === "x" ? "scaleX(-1)" : "scaleY(-1)";
        return (
          <div
            key={i}
            ref={(el) => void (flaps.current[i] = el)}
            aria-hidden={i !== top - 1 || undefined}
            inert={air !== null || i !== top - 1}
            className={cn("pointer-events-none absolute inset-0 transition-[filter] duration-150 peer-focus-visible:brightness-93", i < top - 1 && "hidden")}
          >
            <span aria-hidden="true" className="absolute inset-0 opacity-(--cast) blur-[7px] dark:opacity-[calc(var(--cast)*2.4)]">
              <span className="block size-full bg-[#14142b] dark:bg-black" />
            </span>
            <div style={{ backgroundColor: color }} className="absolute inset-0 origin-top-left bg-[color-mix(in_srgb,var(--bg)_88%,#8b8ba8)] text-fg">
              <div data-ghost="" aria-hidden="true" inert className={cn("absolute inset-0 blur-[1.5px] [&>*]:absolute [&>*]:inset-0 [&>*]:bg-transparent!", color ? "opacity-6 mix-blend-multiply" : "opacity-16")} />
              <div style={{ ...place(half), transform: flip }} className="absolute grid">
                {i === 0 && back ? (
                  <div className="min-h-0 min-w-0 overflow-hidden [&_a]:pointer-events-auto [&_button]:pointer-events-auto">{back}</div>
                ) : (
                  <span style={{ color: ink }} className={cn("self-center justify-self-center px-0.5 text-center text-[13px] leading-tight font-medium text-body transition-opacity duration-300", air && i === layers.length - 1 && "opacity-0")}>{name}</span>
                )}
              </div>
              <span
                data-light=""
                aria-hidden="true"
                className="absolute top-0 left-0 origin-top-left bg-[linear-gradient(90deg,rgb(16_16_40/.34),rgb(16_16_40/.16)_2%,rgb(16_16_40/.05)_5%,rgb(255_255_255/.55)_9%,rgb(255_255_255/.3)_14%,rgb(16_16_40/.05)_34%,transparent)] dark:bg-[linear-gradient(90deg,rgb(0_0_0/.5),rgb(0_0_0/.2)_3%,rgb(255_255_255/.14)_9%,rgb(255_255_255/.06)_16%,rgb(0_0_0/.12)_36%,transparent)]"
              />
            </div>
          </div>
        );
      })}

      {top < max
        ? HANDLES.map((at, i) => {
            const isCorner = at.x !== 0 && at.y !== 0;
            const [cx, cy] = corner(at);
            const [wide, tall] = isCorner ? [38, 38] : at.x ? [14, rect.y1 - rect.y0 - 76] : [rect.x1 - rect.x0 - 76, 14];
            if (wide <= 0 || tall <= 0) return null;
            return (
              <span
                key={i}
                aria-hidden="true"
                onPointerEnter={(e) => e.pointerType === "mouse" && look(i)}
                onPointerLeave={lookAway}
                data-handle=""
                onPointerDown={take(i)}
                style={{ left: cx - (at.x > 0 ? wide - 8 : at.x < 0 ? 8 : wide / 2), top: cy - (at.y > 0 ? tall - 8 : at.y < 0 ? 8 : tall / 2), width: wide, height: tall }}
                className="absolute z-10 cursor-grab touch-none select-none active:cursor-grabbing"
              />
            );
          })
        : null}
      {peek ? (
        <span ref={hand} data-on="false" aria-hidden="true" className="pointer-events-none absolute top-0 left-0 z-20 text-[#1b1b1f] opacity-0 transition-opacity duration-200 data-[on=true]:opacity-100">
          <HandGrabbingIcon weight="fill" className="size-8 -translate-x-1/2 -translate-y-1/4 -rotate-12 overflow-visible drop-shadow-[0_2px_3px_rgb(20_20_50/.35)] [paint-order:stroke] [stroke-linejoin:round] [stroke-width:26] stroke-white" />
        </span>
      ) : null}
      <button
        type="button"
        onClick={() => {
          if (done.length >= max) return open();
          if (near === null && air) return;
          setNear(null);
          if (held.current && air) settle(air, { time: 0.6 });
          else report(done.length + 1);
        }}
        onFocus={(e) => e.currentTarget.matches(":focus-visible") && look(0)}
        onBlur={lookAway}
        className="sr-only"
      >
        {done.length >= max ? `Unfold ${name}` : `Fold ${name}`}
      </button>
    </div>
  );
}
