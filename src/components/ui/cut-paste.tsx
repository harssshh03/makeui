"use client";

import * as React from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from "motion/react";
import { CopyIcon, ScissorsIcon } from "@phosphor-icons/react";

import { Btn, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface CutPasteProps {
  /** The text on the sheet, one string for each paragraph. */
  value: string[];
  /** Called when words are pasted. Set the old value again to undo: the words travel back. */
  onValueChange: (value: string[]) => void;
  /** Printed above the text. It cannot be cut. */
  title?: React.ReactNode;
  /** Says under the sheet what you can do next. Screen readers hear it either way. */
  hints?: boolean;
  /** Shows how it works: the last sentence is cut out, tried at the top, and put back. It stops for good once you touch the sheet. */
  peek?: boolean;
  /** Classes for the outer box, such as its width. */
  className?: string;
}

type Point = [x: number, y: number];
type Word = { id: number; text: string };
type Page = Word[][];
type Box = { x: number; y: number; w: number; h: number };
/** Words `a` to `b` of a paragraph, both included. */
type Pick = { p: number; a: number; b: number };
/** A place between words: before word `at` of a paragraph. `after` keeps it at the end of a line, behind the word before it. */
type Gap = { p: number; at: number; after?: boolean };
/** A bit of paper with one word on it. Without a word it only fills up the end of a line. */
type Cell = Box & { id: number; text: string };
type Strip = { cells: Cell[]; from: Point };
type Step = "pick" | "ready" | "cutting" | "held" | "landing";

const SAY: Record<Step, string> = {
  pick: "Press a sentence, or drag over a few words.",
  ready: "Cut it out, or take a copy.",
  cutting: "Cutting it out.",
  held: "Now press where it should go.",
  landing: "There it goes.",
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const join = (page: Page) => page.map((words) => words.map((w) => w.text).join(" "));
const split = (text: string) => text.split(/\s+/).filter(Boolean);

/** Words that are there from the start are numbered in order, so the server and the browser agree. New ones count on from here. */
let ids = 1e6;
const fresh = (text: string): Word => ({ id: ++ids, text });

/** Which words stayed, which moved and which are new: a word keeps its id, so it can travel to its new place. */
function match(page: Page, value: string[]): { page: Page; moved: number[] } {
  const old = page.flat();
  const next = value.map(split);
  const flat = next.flat();
  const [n, m] = [old.length, flat.length];
  const best = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) best[i]![j] = old[i]!.text === flat[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
  const found: (Word | undefined)[] = Array(m).fill(undefined);
  const left = new Set(old);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (old[i]!.text === flat[j]) {
      found[j++] = old[i]!;
      left.delete(old[i++]!);
    } else if (best[i + 1]![j]! >= best[i]![j + 1]!) i++;
    else j++;
  }
  const moved: number[] = [];
  flat.forEach((text, j) => {
    if (found[j]) return;
    const from = [...left].find((w) => w.text === text);
    if (!from) return;
    left.delete(from);
    found[j] = from;
    moved.push(from.id);
  });
  let j = 0;
  return { page: next.map((words) => words.map((text) => found[j++] ?? fresh(text))), moved };
}

/** Two lines that do not lie under each other. */
const separate = (rows: Box[]) => rows[0]!.x > rows[1]!.x + rows[1]!.w - 12;

/** One rectangle for each line the words are on. Lines that run on reach the edges of the text. */
function rowsOf(boxes: Box[]): Box[] {
  const rows: Box[] = [];
  for (const b of boxes) {
    const last = rows.at(-1);
    if (last && Math.abs(last.y - b.y) < b.h / 2) last.w = b.x + b.w - last.x;
    else rows.push({ ...b });
  }
  if (rows.length < 2) return rows;
  const left = Math.min(...rows.slice(1).map((r) => r.x));
  const right = Math.max(...rows.slice(0, -1).map((r) => r.x + r.w));
  // Two short lines that do not touch are two pieces of paper. They keep their own ends.
  if (rows.length === 2 && separate(rows)) return rows;
  return rows.map((r, i) => {
    const x = i ? left : r.x;
    return { ...r, x, w: (i < rows.length - 1 ? right : r.x + r.w) - x };
  });
}

/** The line the scissors follow: round every piece, clockwise. */
function outline(rows: Box[]): Point[][] {
  if (rows.length === 2 && separate(rows)) return rows.map((r) => outline([r])[0]!);
  const right = rows.flatMap((r): Point[] => [[r.x + r.w, r.y], [r.x + r.w, r.y + r.h]]);
  const left = rows.toReversed().flatMap((r): Point[] => [[r.x, r.y + r.h], [r.x, r.y]]);
  const all = [...right, ...left];
  // Start at the top left, and leave out points on a straight side.
  const round = [all.at(-1)!, ...all.slice(0, -1)].filter((p, i, a) => i === 0 || Math.hypot(p[0] - a[i - 1]![0], p[1] - a[i - 1]![1]) > 0.5);
  return [
    round.filter((p, i, a) => {
      if (!i) return true;
      const [q, r] = [a[i - 1]!, a[(i + 1) % a.length]!];
      return Math.abs((p[0] - q[0]) * (r[1] - p[1]) - (p[1] - q[1]) * (r[0] - p[0])) > 0.5;
    }),
  ];
}

/** Every word gets half of the space on both sides, so that cut words lie edge to edge. */
const SPACE = 2.4;
const cellsIn = (words: Word[], places: Map<number, Box>) =>
  words.flatMap((w): Cell[] => {
    const b = places.get(w.id);
    return b ? [{ id: w.id, text: w.text, x: b.x - SPACE, y: b.y, w: b.w + SPACE * 2, h: b.h }] : [];
  });

const drawn = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
/** The hole in the sheet. It closes line by line, like paper that is pushed together. */
const holeOf = (rows: Box[], shut: number) =>
  shut
    ? rows.map((r) => drawn([[r.x, r.y + (r.h / 2) * shut], [r.x + r.w, r.y + (r.h / 2) * shut], [r.x + r.w, r.y + r.h - (r.h / 2) * shut], [r.x, r.y + r.h - (r.h / 2) * shut]])).join("")
    : outline(rows).map(drawn).join("");

/** How fast the scissors go, in pixels a second, how long they take for a corner, and how far they go on one snip. */
const [PACE, CORNER, SNIP] = [980, 0.1, 30];
/** How wide the blades stand open, in degrees. */
const [SHUT, OPEN] = [3, 19];

/** The way of the scissors in time: where the cut is, which way they look, how wide they are open. */
function route(shapes: Point[][]) {
  type Leg = { time: number; at: (k: number) => { p: Point; turn: number; open: number; done: number } };
  const legs: Leg[] = [];
  let turn = 0;
  shapes.forEach((points, piece) => {
    const sides = points.map((a, i) => {
      const b = points[(i + 1) % points.length]!;
      return { a, b, long: Math.hypot(b[0] - a[0], b[1] - a[1]) };
    });
    const total = sides.reduce((sum, s) => sum + s.long, 0);
    let been = 0;
    if (piece) {
      const [a, b] = [shapes[piece - 1]![0]!, points[0]!];
      const from = turn;
      legs.push({ time: 0.2, at: (k) => ({ p: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], turn: lerp(from, 0, k), open: OPEN, done: piece }) });
      turn = 0;
    }
    sides.forEach(({ a, b, long }, i) => {
      const to = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      const from = turn;
      const bend = ((((to - from) % 360) + 540) % 360) - 180;
      turn = from + bend;
      const [here, start] = [turn, been];
      if (i)
        legs.push({
          time: CORNER * (Math.abs(bend) / 90),
          at: (k) => ({ p: a, turn: lerp(from, here, k * k * (3 - 2 * k)), open: lerp(SHUT + 4, OPEN, k), done: piece + start / total }),
        });
      const snips = Math.max(1, Math.round(long / SNIP));
      legs.push({
        time: Math.max(0.07, long / PACE),
        at: (k) => ({
          p: [lerp(a[0], b[0], k), lerp(a[1], b[1], k)],
          turn: here,
          // Open slowly, close with a snip.
          open: lerp(SHUT, OPEN, 0.5 + 0.5 * Math.cos(2 * Math.PI * ((k * snips) % 1) ** 0.8)),
          done: piece + (start + long * k) / total,
        }),
      });
      been += long;
    });
  });
  const long = legs.reduce((sum, l) => sum + l.time, 0);
  return {
    // A long passage is cut faster, not longer.
    time: Math.min(1.5, long),
    at: (k: number) => {
      let t = k * long;
      const leg = legs.find((l) => t <= l.time || ((t -= l.time), false)) ?? legs.at(-1)!;
      return leg.at(clamp(t / leg.time, 0, 1));
    },
  };
}

/** One half of the scissors, closed. The other half is the same, turned over. */
function Half({ id, over }: { id: string; over?: boolean }) {
  return (
    <g transform={over ? undefined : "scale(1 -1)"}>
      <path d="M-15 5.200C-9 4-6 1.800-3 .2L-1-4.600C3-5.600 9-5.400 15-4.200 23-2.600 31-.6 36 .7 24 1.500 10 1.900 2 2.200L-8 7.600-15 8.600Z" fill={`url(#${id}-steel)`} />
      <path d="M-.6-4.300C4-5.200 9-5 15-3.800 22-2.400 29-.7 34.500.5" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth=".7" />
      {/* The bow, with a rounded edge that catches the light. */}
      <path d="M-5.500 3C-8 2.300-11 2.600-14 4-17 1.800-23 1.200-28 3.600-34.500 6.800-36 13.400-31.500 16.600-27 19.800-18.500 18-14.500 13-12.500 10.500-9 9.200-5 7.200ZM-17 7C-14.500 9-17.500 12.400-21.500 14-25.500 15.500-29.600 14.900-29.800 12.200-30 9.600-26.500 7.200-23 6.300-20.500 5.700-18.400 5.900-17 7Z" fill={`url(#${id}-grip)`} fillRule="evenodd" />
      <path d="M-13.800 4.900C-17 2.800-23 2.300-27.700 4.500-31.600 6.400-33.700 9.500-33.400 12.200" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1" strokeLinecap="round" />
    </g>
  );
}

/**
 * A sheet of text with a pair of scissors. Press a sentence or drag over some words, cut them out, and put them down
 * somewhere else. The text closes behind them and makes room where they land.
 */
export function CutPaste({ value, onValueChange, title, hints = true, peek = false, className }: CutPasteProps) {
  const reduced = useReducedMotion();
  const id = React.useId().replace(/:/g, "");
  const root = React.useRef<HTMLDivElement>(null);
  const sheet = React.useRef<HTMLDivElement>(null);
  const text = React.useRef<HTMLDivElement>(null);
  const slits = React.useRef<(SVGPathElement | null)[]>([]);
  const hole = React.useRef<SVGSVGElement>(null);
  const bits = React.useRef<(HTMLSpanElement | null)[]>([]);
  const paper = React.useRef<HTMLDivElement>(null);

  const [{ page, moved }, setText] = React.useState<{ page: Page; moved: number[] }>(() => {
    let n = 0;
    return { page: value.map((v) => split(v).map((word) => ({ id: n++, text: word }))), moved: [] };
  });
  // Somebody changed the text from outside, or took a paste back.
  if (join(page).join("\n") !== value.map((v) => split(v).join(" ")).join("\n")) setText(match(page, value));

  const [step, setStep] = React.useState<Step>("pick");
  const [hover, setHover] = React.useState<Pick | null>(null);
  const [pick, setPick] = React.useState<Pick | null>(null);
  const [gap, setGap] = React.useState<Gap | null>(null);
  const [strip, setStrip] = React.useState<Strip | null>(null);
  /** The words in hand were cut out, not copied. */
  const [cutOut, setCutOut] = React.useState(false);
  const [open, setOpen] = React.useState<Box[] | null>(null);
  /** Goes up when the sheet has another width, so that everything is measured again. */
  const [, remeasure] = React.useReducer((n: number) => n + 1, 0);
  const [knows, setKnows] = React.useState(false);
  const seen = useInView(root, { amount: 0.6 });

  /** Where every word lies when nothing moves. */
  const rest = React.useRef(new Map<number, Box & { row: number; p: number }>());
  const [boxes, setBoxes] = React.useState<Map<number, Box & { row: number; p: number }>>(() => new Map());
  const tall = React.useRef(0);
  const run = React.useRef<{ stop: () => void }>(undefined);
  const anchor = React.useRef<{ p: number; i: number; moved: boolean } | null>(null);
  const cursor = React.useRef<Point | null>(null);
  /** The strip comes from the hand. Without it, words that moved are picked up where they were. */
  const inHand = React.useRef<{ strip: Strip; ids: number[] } | null>(null);
  /** Set when a strip has to come down as soon as it is on the page. */
  const landing = React.useRef<{ strip: Strip; ids: number[] } | null>(null);
  /** The sheet is showing how it works, how often it did, and how long it still holds the strip. */
  const peeking = React.useRef(false);
  const rounds = React.useRef(0);
  const hold = React.useRef<ReturnType<typeof setTimeout>>(undefined);

  // Scissors: where the blades cross, which way they look, how wide they stand open.
  const [sx, sy, turn, wide] = [useMotionValue(0), useMotionValue(0), useMotionValue(0), useMotionValue(10)];
  const blades = React.useRef<(SVGGElement | null)[]>([]);
  React.useLayoutEffect(() => {
    const stand = (v: number) => [v, -v].forEach((a, i) => blades.current[i]?.setAttribute("transform", `rotate(${a.toFixed(2)})`));
    stand(wide.get());
    return wide.on("change", stand);
  }, [wide]);
  // The strip follows the hand and swings behind it a little.
  const [toX, toY] = [useMotionValue(0), useMotionValue(0)];
  const follow = { stiffness: 420, damping: 40, mass: 0.9 };
  const [x, y] = [useSpring(toX, follow), useSpring(toY, follow)];
  const swing = useSpring(useTransform(useVelocity(x), [-1400, 1400], [-7, 7]), { stiffness: 260, damping: 26 });
  const up = useMotionValue(0);
  const rotate = useTransform(() => (swing.get() - 1.4) * up.get());
  const scale = useTransform(up, (v) => 1 + v * 0.035);
  const filter = useTransform(
    up,
    (v) => `drop-shadow(0 ${(v * 1).toFixed(2)}px ${(v * 1.5).toFixed(2)}px rgb(20 20 40 / ${(v * 0.12).toFixed(3)})) drop-shadow(0 ${(v * 14).toFixed(2)}px ${(v * 13).toFixed(2)}px rgb(20 20 40 / ${(v * 0.2).toFixed(3)}))`,
  );

  /** Pixels on the screen may be scaled. This gives a place on the sheet as it was laid out. */
  const local = (cx: number, cy: number): Point => {
    const el = root.current!;
    const box = el.getBoundingClientRect();
    const zoom = box.width / el.offsetWidth || 1;
    return [(cx - box.left) / zoom, (cy - box.top) / zoom];
  };
  const wordAt = (wid: number) => text.current?.querySelector<HTMLElement>(`[data-word="${wid}"]`);
  const measure = () => {
    const map = new Map<number, Box & { row: number; p: number }>();
    const el = root.current;
    if (!el || !text.current) return map;
    const frame = el.getBoundingClientRect();
    const zoom = frame.width / el.offsetWidth || 1;
    let [row, top, par] = [0, -1e9, -1];
    for (const node of text.current.querySelectorAll<HTMLElement>("[data-word]")) {
      const b = node.getBoundingClientRect();
      const p = Number(node.dataset.p);
      const box = { x: (b.left - frame.left) / zoom, y: (b.top - frame.top) / zoom, w: b.width / zoom, h: b.height / zoom };
      if (p !== par) [row, top, par] = [0, box.y, p];
      else if (box.y - top > box.h / 2) [row, top] = [row + 1, box.y];
      map.set(Number(node.dataset.word), { ...box, row, p });
    }
    return map;
  };
  const cellsOf = (words: Word[]) => cellsIn(words, rest.current);
  /** Two short pieces that do not touch lie one behind the other in your hand. */
  const inOneLine = (lying: Strip): Strip => {
    const rows = rowsOf(lying.cells);
    if (rows.length !== 2 || !separate(rows)) return lying;
    const by = [rows[0]!.x + rows[0]!.w - rows[1]!.x, rows[0]!.y - rows[1]!.y];
    return { ...lying, cells: lying.cells.map((c) => (Math.abs(c.y - rows[1]!.y) < 2 ? { ...c, x: c.x + by[0]!, y: c.y + by[1]! } : c)) };
  };
  /** Where the words lay when they were cut, so that they can move together from there. */
  const apart = React.useRef<Strip | null>(null);
  React.useLayoutEffect(() => {
    const lying = apart.current;
    apart.current = null;
    if (!lying || !strip || reduced) return;
    strip.cells.forEach((c, i) => {
      const was = lying.cells[i];
      if (was && (was.x !== c.x || was.y !== c.y)) bits.current[i]?.animate([{ translate: `${was.x - c.x}px ${was.y - c.y}px` }, { translate: "0px 0px" }], { duration: 420, easing: "cubic-bezier(.3,0,.1,1)" });
    });
  }, [strip, reduced]);
  const wordsOf = ({ p, a, b }: Pick) => page[p]?.slice(a, b + 1) ?? [];
  /** The strip as it lies in the sheet: its words, and bare paper at the ends of its lines. */
  const stripOf = (cells: Cell[]): Strip => {
    const from: Point = [cells[0]!.x, cells[0]!.y];
    const rows = rowsOf(cells);
    const spaced = cells.map((c, i) => {
      const next = cells[i + 1];
      return next && Math.abs(next.y - c.y) < 2 ? { ...c, w: next.x - c.x } : c;
    });
    const bare = rows.flatMap((r, i): Cell[] => {
      const last = spaced.findLast((c) => Math.abs(c.y - r.y) < 2)!;
      const end = last.x + last.w;
      return r.x + r.w - end > 0.5 ? [{ id: -1 - i, text: "", x: end - 1, y: r.y, w: r.x + r.w - end + 1, h: r.h }] : [];
    });
    return { from, cells: [...spaced, ...bare].map((c) => ({ ...c, x: c.x - from[0], y: c.y - from[1] })) };
  };

  /** Where the scissors lie when nobody needs them: over the top right corner of the sheet. */
  const park = (now = false) => {
    const el = sheet.current;
    if (!el) return;
    const home = [el.offsetLeft + el.offsetWidth - 30, el.offsetTop + 27];
    const to = 138 + 360 * Math.round((turn.get() - 138) / 360);
    if (now || reduced) return [sx.jump(home[0]!), sy.jump(home[1]!), turn.jump(138), wide.jump(11)];
    const soft = { type: "spring", duration: 0.65, bounce: 0 } as const;
    void animate(sx, home[0]!, soft);
    void animate(sy, home[1]!, soft);
    void animate(turn, to, soft);
    void animate(wide, 11, soft);
  };
  /** Brings them to the start of the cut, wide open. */
  const ready = (cells: Cell[]) => {
    const [start] = outline(rowsOf(cells))[0]!;
    if (!start || reduced) return;
    const soft = { type: "spring", duration: 0.5, bounce: 0 } as const;
    void animate(sx, start[0], soft);
    void animate(sy, start[1], soft);
    void animate(turn, 360 * Math.round(turn.get() / 360), soft);
    void animate(wide, OPEN, soft);
  };

  const choose = (next: Pick | null, at: Step = next ? "ready" : "pick") => {
    setPick(next);
    setHover(null);
    setStep(at);
    if (next && at === "ready") ready(cellsOf(wordsOf(next)));
    if (!next) park();
  };

  /** The sentence a word belongs to. */
  const sentence = (p: number, i: number): Pick => {
    const words = page[p]!;
    const ends = (k: number) => /[.!?…]["”’)]*$/.test(words[k]!.text);
    let [a, b] = [i, i];
    while (a > 0 && !ends(a - 1)) a--;
    while (b < words.length - 1 && !ends(b)) b++;
    return { p, a, b };
  };

  const side = (i: number, after: boolean) => ({ at: i + (after ? 1 : 0), after });
  /** The word closest to a place, and the gap closest to it. */
  const closest = ([px, py]: Point, only?: number) => {
    let best: { p: number; i: number; far: number; box: Box } | null = null;
    page.forEach((words, p) => {
      if (only !== undefined && only !== p) return;
      words.forEach((w, i) => {
        const b = rest.current.get(w.id);
        if (!b) return;
        const dy = Math.max(b.y - py, py - b.y - b.h, 0);
        const dx = Math.max(b.x - px, px - b.x - b.w, 0);
        const far = dy * 40 + dx;
        if (!best || far < best.far) best = { p, i, far, box: b };
      });
    });
    const found = best as { p: number; i: number; far: number; box: Box } | null;
    return found && { p: found.p, i: found.i, ...side(found.i, px > found.box.x + found.box.w / 2), far: found.far };
  };
  /** Back where it came from, which is the hole. */
  const home = (g: Gap) => cutOut && pick !== null && g.p === pick.p && g.at >= pick.a && g.at <= pick.b + 1;
  const aim = (g: Gap | null) => setGap((old) => (g && !home(g) ? (old && old.p === g.p && old.at === g.at && old.after === g.after ? old : g) : null));

  /** Cuts round the words and lifts them out. */
  const lift = (cut: boolean, then?: () => void) => {
    if (!pick || (step !== "ready" && step !== "pick")) return;
    const words = wordsOf(pick);
    const cells = cellsOf(words);
    if (!cells.length) return;
    const rows = rowsOf(cells);
    const lying = stripOf(cells);
    const next = inOneLine(lying);
    if (!peeking.current) void navigator.clipboard?.writeText(words.map((w) => w.text).join(" ")).catch(() => undefined);
    const loose = () => {
      setStrip(next);
      setCutOut(cut);
      setOpen(cut ? rows : null);
      setStep("held");
      apart.current = lying;
      inHand.current = { strip: next, ids: words.map((w) => w.id) };
      for (const v of [toX, x]) v.jump(next.from[0]);
      for (const v of [toY, y]) v.jump(next.from[1]);
      toY.set(next.from[1] - 7);
      void animate(up, 1, reduced ? { duration: 0 } : { type: "spring", duration: 0.5, bounce: 0 });
      park();
      if (cursor.current && !peeking.current) carry(cursor.current);
      then?.();
    };
    setStep("cutting");
    text.current?.focus({ preventScroll: true });
    if (reduced) return loose();
    const way = route(outline(rows));
    [sx, sy, turn, wide].forEach((v) => v.stop());
    const first = way.at(0);
    const from = [sx.get(), sy.get(), turn.get()] as const;
    turn.jump(from[2] % 360);
    // Pressed before the scissors were there? Then they catch up on the way.
    const late = Math.hypot(from[0] - first.p[0], from[1] - first.p[1]) > 3 ? 0.18 : 0;
    const total = way.time + late;
    run.current?.stop();
    run.current = animate(0, total, {
      duration: total,
      ease: "linear",
      onUpdate: (t) => {
        const now = way.at(clamp((t - late) / way.time, 0, 1));
        const k = late ? clamp(t / late, 0, 1) : 1;
        const soft = 1 - (1 - k) ** 3;
        sx.set(lerp(from[0], now.p[0], soft));
        sy.set(lerp(from[1], now.p[1], soft));
        turn.set(lerp(from[2] % 360, now.turn, soft));
        wide.set(now.open);
        slits.current.forEach((el, i) => el && (el.style.strokeDashoffset = String(1 - clamp(now.done - i, 0, 1))));
      },
      onComplete: loose,
    });
  };

  /** Moves the strip under the hand, and looks for the gap it would go into. */
  const carry = (at: Point) => {
    const el = root.current!;
    const cells = inHand.current?.strip.cells ?? [];
    const w = Math.max(...cells.map((c) => c.x + c.w));
    toX.set(clamp(at[0] - Math.min(26, w / 2), -12, el.offsetWidth - Math.min(w, 60)));
    toY.set(at[1] + 13);
    const near = closest(at);
    aim(near && near.far < 60 * 40 ? near : null);
  };
  /** The hand left the sheet: the strip waits above the hole. */
  const wait = () => {
    const from = inHand.current?.strip.from;
    if (!from) return;
    toX.set(from[0]);
    toY.set(from[1] - 7);
    setGap(null);
  };

  /** Lays the strip down. Every word goes from its place in the hand to its place in the text. */
  const land = (held: Strip, ids: number[], arc: number, done: () => void) => {
    const start = { x: x.get(), y: y.get(), up: up.get() };
    const goal = new Map(cellsOf(page.flat().filter((w) => ids.includes(w.id))).map((c) => [c.id, c]));
    const first = goal.get(ids[0]!);
    run.current?.stop();
    if (!first) return done();
    const ends = held.cells.map((c) => goal.get(c.id) && { x: goal.get(c.id)!.x - first.x, y: goal.get(c.id)!.y - first.y });
    const soft = { type: "spring", duration: reduced ? 0.01 : 0.62, bounce: 0 } as const;
    swing.jump(0);
    run.current = animate(0, 1, {
      ...soft,
      onUpdate: (k) => {
        const lifted = Math.sin(clamp(k, 0, 1) * Math.PI);
        for (const [from, to, value, aimed] of [[start.x, first.x, x, toX], [start.y, first.y - lifted * arc, y, toY]] as const) {
          aimed.jump(lerp(from, to, k));
          value.jump(lerp(from, to, k));
        }
        up.set(clamp(start.up * (1 - k) + lifted * (arc ? 0.9 : 0), 0, 1.1));
        held.cells.forEach((c, i) => {
          const el = bits.current[i];
          const to = ends[i];
          if (!el) return;
          if (to) el.style.transform = `translate(${lerp(c.x, to.x, k).toFixed(2)}px, ${lerp(c.y, to.y, k).toFixed(2)}px)`;
          // Bare paper at the end of a line is not needed in the new place.
          else el.style.transform = `translate(${c.x}px, ${c.y}px) scaleX(${clamp(1 - k * 2.2, 0, 1)})`;
        });
      },
      onComplete: done,
    });
  };
  const finish = () => {
    setStrip(null);
    setOpen(null);
    setPick(null);
    setGap(null);
    setStep("pick");
    up.jump(0);
    inHand.current = null;
  };
  /** Pushes the hole together. */
  const heal = () => {
    const el = hole.current;
    const rows = open;
    if (!el || !rows) return;
    void animate(0, 1, {
      duration: reduced ? 0 : 0.32,
      ease: [0.3, 0, 0.2, 1],
      onUpdate: (k) => el.querySelectorAll("path[data-hole]").forEach((path) => path.setAttribute("d", (path.hasAttribute("data-rim") ? "M-999-999H9999V9999H-999Z" : "") + holeOf(rows, k))),
      onComplete: () => setOpen(null),
    });
  };

  const paste = (at: Gap | null = gap) => {
    if (step !== "held" || !pick || !inHand.current) return;
    setGap(null);
    if (!at || home(at)) {
      setStep("landing");
      const { strip: held, ids: own } = inHand.current;
      return land(held, own, 0, finish);
    }
    const words = wordsOf(pick);
    const added = cutOut ? words : words.map((w) => fresh(w.text));
    const next = page.map((line, p) => {
      const cut = cutOut && p === pick.p;
      const [a, b] = p === at.p ? [line.slice(0, at.at), line.slice(at.at)] : [line, []];
      const keep = (list: Word[]) => (cut ? list.filter((w) => !words.includes(w)) : list);
      return p === at.p ? [...keep(a), ...added, ...keep(b)] : keep(line);
    });
    const { strip: held } = inHand.current;
    let k = 0;
    inHand.current = { strip: { ...held, cells: held.cells.map((c) => (c.text ? { ...c, id: added[k++]!.id } : c)) }, ids: added.map((w) => w.id) };
    setStrip(inHand.current.strip);
    setStep("landing");
    if (cutOut) heal();
    const full = next.filter((line) => line.length);
    setText({ page: full, moved: [] });
    onValueChange(join(full));
  };
  /** Puts everything back as it was. */
  const cancel = () => {
    if (step === "held") return paste(null);
    if (step === "landing") return;
    run.current?.stop();
    choose(null);
  };

  // The text is another text now: words slide to their new places, and the strip comes down between them.
  const [shown, setShown] = React.useState(page);
  React.useLayoutEffect(() => {
    const before = rest.current;
    const frame = sheet.current;
    if (!frame) return;
    const drift = new Map<number, Point>();
    for (const [wid] of before) {
      const el = wordAt(wid);
      if (!el) continue;
      const t = getComputedStyle(el).translate;
      if (t !== "none") drift.set(wid, t.split(" ").map(parseFloat).concat(0).slice(0, 2) as Point);
      el.getAnimations().forEach((a) => a.id === "slide" && a.cancel());
      el.style.translate = "";
      el.style.transitionProperty = "none";
    }
    rest.current = measure();
    setBoxes(rest.current);
    setShown(page);
    for (const [wid] of rest.current) wordAt(wid)?.style.removeProperty("transition-property");
    if (!before.size) {
      tall.current = frame.offsetHeight;
      park(true);
      return;
    }
    const grown = frame.offsetHeight;
    if (Math.abs(grown - tall.current) > 1 && !reduced) frame.animate([{ height: `${tall.current}px` }, { height: `${grown}px` }], { duration: 420, easing: "cubic-bezier(.3,0,.1,1)" });
    tall.current = grown;

    let own = inHand.current;
    if (moved.length && !own) {
      // Taken back from outside. The words are picked up where they lay.
      const cells = cellsIn(page.flat().filter((w) => moved.includes(w.id)), before);
      if (cells.length) {
        own = inHand.current = { strip: stripOf(cells), ids: moved };
        for (const v of [toX, x]) v.jump(own.strip.from[0]);
        for (const v of [toY, y]) v.jump(own.strip.from[1]);
        setStrip(own.strip);
        setStep("landing");
        setPick(null);
        park();
      }
    }
    for (const [wid, now] of rest.current) {
      const el = wordAt(wid);
      if (!el || own?.ids.includes(wid)) continue;
      const was = before.get(wid);
      const timing = { duration: reduced ? 160 : 460, easing: "cubic-bezier(.3,0,.1,1)", id: "slide" };
      if (was && was.p === now.p && was.row === now.row && !reduced) {
        const [dx, dy] = drift.get(wid) ?? [0, 0];
        const by = [was.x + dx - now.x, was.y + dy - now.y];
        if (Math.hypot(by[0]!, by[1]!) > 0.3) el.animate([{ translate: `${by[0]}px ${by[1]}px` }, { translate: "0px 0px" }], timing);
      } else if (!was || Math.hypot(was.x - now.x, was.y - now.y) > 1) {
        // It went round the end of a line. It comes in from the side it left at.
        const side = !was || reduced ? 0 : now.y < was.y ? 16 : -16;
        el.animate([{ opacity: 0, translate: `${side}px 0px` }, { opacity: 0, offset: 0.4 }, { opacity: 1, translate: "0px 0px" }], timing);
      }
    }
    if (own) landing.current = own;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);
  React.useLayoutEffect(() => {
    const own = landing.current;
    if (!own || step !== "landing" || strip !== own.strip) return;
    landing.current = null;
    const fromHand = up.get() > 0.2;
    land(own.strip, own.ids, fromHand ? 0 : 26, () => {
      finish();
      // For a moment you can see which words just came.
      if (!reduced)
        for (const wid of own.ids) wordAt(wid)?.animate([{ color: "var(--brand-text)" }, { color: "var(--brand-text)", offset: 0.35 }, {}], { duration: 1500, easing: "ease-out" });
    });
  });

  React.useLayoutEffect(() => {
    let width = root.current?.offsetWidth;
    const watch = new ResizeObserver(() => {
      if (root.current?.offsetWidth === width) return;
      width = root.current?.offsetWidth;
      rest.current = measure();
      tall.current = sheet.current?.offsetHeight ?? 0;
      setBoxes(rest.current);
      setOpen((rows) => (rows && inHand.current ? rowsOf(cellsOf(inHand.current.ids.map((i) => ({ id: i, text: "" })))) : rows));
      remeasure();
      park(true);
    });
    if (root.current) watch.observe(root.current);
    // Letters have another width once the font is in.
    void document.fonts?.ready.then(() => {
      if (!root.current || inHand.current) return;
      rest.current = measure();
      tall.current = sheet.current?.offsetHeight ?? 0;
      setBoxes(rest.current);
    });
    return () => {
      watch.disconnect();
      run.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Words beside the gap move apart a little.
  React.useEffect(() => {
    const here = gap && page[gap.p];
    if (!gap || !here) return;
    const [left, right] = [here[gap.at - 1], here[gap.at]];
    const [l, r] = [left && rest.current.get(left.id), right && rest.current.get(right.id)];
    const row = (gap.after ? (l ?? r) : (r ?? l))?.row;
    const pushed: HTMLElement[] = [];
    here.forEach((w, i) => {
      const b = rest.current.get(w.id);
      const el = b && row !== undefined && b.row === row && wordAt(w.id);
      if (!el) return;
      el.style.translate = `${i < gap.at ? -3 : 3}px 0px`;
      pushed.push(el);
    });
    return () => pushed.forEach((el) => (el.style.translate = ""));
  }, [gap, page]);

  /* ---- The sheet shows how it works, until somebody touches it. ---- */
  const act = React.useRef({ lift, paste, carry, choose, cancel, closest });
  React.useEffect(() => {
    act.current = { lift, paste, carry, choose, cancel, closest };
  });
  const showing = peek && !knows && !reduced && seen;
  React.useEffect(() => {
    if (!showing) {
      // Over, also when somebody came in just as it began.
      const busy = peeking.current && step !== "pick";
      peeking.current = false;
      clearTimeout(hold.current);
      if (busy) act.current.cancel();
      return;
    }
    if (step !== "pick" && step !== "ready" && step !== "held") return;
    const back = rounds.current % 2 === 1;
    if (step === "pick" && rounds.current > 1) return;
    peeking.current = true;
    const timer = setTimeout(
      () => {
        const from = back ? { p: 0, i: 0 } : { p: page.length - 1, i: page.at(-1)!.length - 1 };
        if (step === "pick") return act.current.choose(sentence(from.p, from.i));
        if (step === "ready") return act.current.lift(true);
        const to: Gap = back ? { p: page.length - 1, at: page.at(-1)!.length } : { p: 0, at: 0 };
        const near = page[to.p]![Math.min(to.at, page[to.p]!.length - 1)]!;
        const box = rest.current.get(near.id)!;
        act.current.carry([box.x + (to.at ? box.w - 4 : 4), box.y + box.h / 2]);
        hold.current = setTimeout(() => {
          rounds.current++;
          act.current.paste(to);
        }, 1150);
      },
      step === "pick" ? (rounds.current ? 2300 : 900) : step === "ready" ? 750 : 500,
    );
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showing, step]);
  React.useEffect(() => () => clearTimeout(hold.current), []);
  /** Somebody is here. The show is over, and the text is put back. */
  const greet = () => {
    if (knows) return;
    setKnows(true);
    if (!peeking.current) return;
    clearTimeout(hold.current);
    peeking.current = false;
    if (step !== "pick") cancel();
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button || step === "cutting" || step === "landing") return;
    const at = local(e.clientX, e.clientY);
    cursor.current = at;
    if (step === "held") {
      e.currentTarget.setPointerCapture(e.pointerId);
      return carry(at);
    }
    const near = closest(at);
    if (!near || near.far > 14 * 40) return choose(null);
    e.preventDefault();
    text.current?.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.shiftKey && pick && pick.p === near.p) return choose({ p: pick.p, a: Math.min(pick.a, near.i), b: Math.max(pick.b, near.i) });
    anchor.current = { p: near.p, i: near.i, moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const at = local(e.clientX, e.clientY);
    cursor.current = at;
    if (peeking.current) return;
    if (step === "held") return carry(at);
    const from = anchor.current;
    const near = closest(at, from?.p);
    if (from) {
      if (!near || (near.i === from.i && !from.moved)) return;
      from.moved = true;
      const next = { p: from.p, a: Math.min(from.i, near.i), b: Math.max(from.i, near.i) };
      if (!pick || pick.p !== next.p || pick.a !== next.a || pick.b !== next.b) choose(next, "pick");
      return;
    }
    if (step !== "pick" || e.pointerType !== "mouse") return;
    const on = near && near.far < 60 ? sentence(near.p, near.i) : null;
    setHover((old) => (old?.p === on?.p && old?.a === on?.a ? old : on));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    // Far from any words, it goes back.
    if (step === "held") return paste(gapNow(e));
    const from = anchor.current;
    anchor.current = null;
    if (from) choose(from.moved && pick ? pick : sentence(from.p, from.i));
  };
  /** The gap under the pointer right now. The one in the state may be a moment old. */
  const gapNow = (e: React.PointerEvent): Gap | null => {
    const near = closest(local(e.clientX, e.clientY));
    return near && near.far < 60 * 40 ? { p: near.p, at: near.at, after: near.after } : null;
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    greet();
    const command = e.metaKey || e.ctrlKey;
    const key = e.key.toLowerCase();
    const stop = () => e.preventDefault();
    if (key === "escape" && step !== "pick") return stop(), cancel();
    if (step === "held") {
      if (key === "enter" || key === " " || (command && key === "v")) return stop(), paste();
      const by = { arrowright: 1, arrowleft: -1, arrowdown: 8, arrowup: -8 }[key];
      if (!by || !pick) return;
      stop();
      // Over the hole and over the ends of paragraphs in one step.
      const all = page.flatMap((words, p) => Array.from({ length: words.length + 1 }, (_, at): Gap => ({ p, at }))).filter((g) => !home(g));
      const now = gap ? all.findIndex((g) => g.p === gap.p && g.at === gap.at) : all.findIndex((g) => g.p > pick.p || (g.p === pick.p && g.at > pick.b)) - (by > 0 ? 1 : 0);
      const next = all[clamp((now < 0 ? all.length : now) + by, 0, all.length - 1)];
      if (!next) return;
      const spot = caret(next);
      if (spot) carry([spot.x, spot.y + spot.h / 2]);
      return setGap(next);
    }
    if (step === "cutting" || step === "landing") return;
    if (command && (key === "x" || key === "c") && pick) return stop(), lift(key === "x");
    if (key === "enter" && pick) return stop(), lift(true);
    const by = key === "arrowright" || key === "arrowdown" ? 1 : key === "arrowleft" || key === "arrowup" ? -1 : 0;
    if (!by || command) return;
    stop();
    if (!pick) return choose(sentence(0, 0));
    if (e.shiftKey) return choose({ ...pick, b: clamp(pick.b + by, pick.a, page[pick.p]!.length - 1) });
    // From sentence to sentence.
    const to = by > 0 ? { p: pick.p, i: pick.b + 1 } : { p: pick.p, i: pick.a - 1 };
    if (to.i >= page[pick.p]!.length) [to.p, to.i] = [pick.p + 1, 0];
    if (to.i < 0) [to.p, to.i] = [pick.p - 1, (page[pick.p - 1]?.length ?? 0) - 1];
    if (page[to.p]?.[to.i]) choose(sentence(to.p, to.i));
  };

  /** Where the line for a gap stands. */
  const caret = (g: Gap): Box | null => {
    const line = page[g.p];
    const [l, r] = [line?.[g.at - 1], line?.[g.at]].map((w) => w && boxes.get(w.id));
    const before = l && { x: l.x + l.w + SPACE, y: l.y, w: 0, h: l.h };
    const behind = r && { x: r.x - SPACE, y: r.y, w: 0, h: r.h };
    return (g.after ? (before ?? behind) : (behind ?? before)) ?? null;
  };
  const mark = gap && step === "held" ? caret(gap) : null;
  const settled = shown === page;
  const lit = settled && step !== "held" && step !== "landing" ? (pick ?? hover) : null;
  const litRows = lit ? rowsOf(cellsIn(wordsOf(lit), boxes)) : [];
  const shapes = litRows.length ? outline(litRows) : [];
  const away = new Set(strip && (cutOut || step === "landing") ? (inHandIds(strip)) : []);
  const pill = step === "ready" ? litRows.at(-1) : null;
  const wideRoot = Math.max(0, ...[...boxes.values()].map((b) => b.x + b.w));

  return (
    <div
      ref={root}
      data-slot="cut-paste"
      data-step={step}
      onPointerEnter={greet}
      onPointerDownCapture={greet}
      onPointerLeave={() => {
        cursor.current = null;
        setHover(null);
        if (step === "held" && !peeking.current) wait();
      }}
      className={cn("relative isolate w-full max-w-md select-none", className)}
    >
      <div
        ref={sheet}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          anchor.current = null;
          if (step === "held") wait();
        }}
        className={cn(
          "relative rounded-[10px] bg-bg px-7 pt-8 pb-8 text-fg shadow-[0_1px_1px_rgb(24_24_40/.05),0_14px_30px_-14px_rgb(24_24_40/.2)] sm:px-9 dark:shadow-[0_1px_1px_rgb(0_0_0/.3),0_18px_36px_-14px_rgb(0_0_0/.6)]",
          step === "held" ? "cursor-grabbing touch-none" : "touch-pan-y",
        )}
      >
        {/* Under the words: the picked passage, the cut, and the hole. */}
        <svg ref={hole} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <defs>
            <clipPath id={`${id}-hole`}>
              <path data-hole="" d={open ? holeOf(open, 0) : ""} />
            </clipPath>
          </defs>
          {shapes.map((points, i) => (
            <path key={i} d={drawn(points)} strokeLinejoin="round" strokeWidth="4" className={cn("transition-[fill,stroke] duration-150", pick ? "fill-brand/14 stroke-brand/0" : "fill-accent stroke-transparent")} />
          ))}
          {step === "cutting" ? shapes.map((points, i) => <path key={`cut-${i}`} ref={(el) => void (slits.current[i] = el)} d={drawn(points)} pathLength={1} strokeDasharray="1" style={{ strokeDashoffset: 1 }} fill="none" strokeWidth="1.3" className="stroke-fg/45" />) : null}
          <g>
            {open ? (
              <>
                <path data-hole="" d={holeOf(open, 0)} className="fill-[#e9e9ee] dark:fill-[#111113]" />
                {/* The sheet has a thickness: its edge throws a shadow into the hole. */}
                <g clipPath={`url(#${id}-hole)`}>
                  <path data-hole="" data-rim="" d={`M-999-999H9999V9999H-999Z${holeOf(open, 0)}`} fillRule="evenodd" className="fill-[#14142b] [filter:drop-shadow(0_2px_2.5px_rgb(20_20_40/.28))] dark:[filter:drop-shadow(0_2px_3px_rgb(0_0_0/.8))]" />
                </g>
              </>
            ) : null}
          </g>
        </svg>

        {title ? <div className="relative mb-3 max-w-[82%] text-[17px] leading-snug font-semibold tracking-[-0.015em]">{title}</div> : null}
        <div
          ref={text}
          tabIndex={0}
          role="group"
          aria-label="Text you can cut and paste. Use the arrow keys to pick a sentence."
          onKeyDown={onKeyDown}
          onFocus={(e) => e.currentTarget.matches(":focus-visible") && step === "pick" && !pick && e.relatedTarget && choose(sentence(0, 0))}
          className="relative cursor-default outline-none focus-visible:shadow-none"
        >
          {page.map((words, p) => (
            <p key={p} className="m-0 text-[15px] leading-7 [text-wrap:wrap] not-first:mt-3.5">
              {words.map((w, i) => (
                <React.Fragment key={w.id}>
                  {i ? " " : null}
                  <span data-word={w.id} data-p={p} className={cn("inline-block transition-[translate] duration-150 ease-out motion-reduce:transition-none", away.has(w.id) && "invisible")}>
                    {w.text}
                  </span>
                </React.Fragment>
              ))}
            </p>
          ))}
        </div>
      </div>

      {/* Where it will go. */}
      <span
        aria-hidden="true"
        style={mark ? { transform: `translate(${mark.x - 1.25}px, ${mark.y + 3}px)`, height: mark.h - 6 } : undefined}
        className={cn("pointer-events-none absolute top-0 left-0 z-10 w-[2.5px] rounded-full bg-brand transition-opacity duration-100", mark ? "opacity-100" : "opacity-0")}
      />

      {strip ? (
        <motion.div aria-hidden="true" style={{ x, y, rotate, scale, transformOrigin: "26px -10px" }} className="pointer-events-none absolute top-0 left-0 z-20">
          <motion.div ref={paper} style={{ filter, "--up": up } as React.ComponentProps<typeof motion.div>["style"]}>
            {strip.cells.map((c, i) => (
              <span
                key={i}
                ref={(el) => void (bits.current[i] = el)}
                style={{ transform: `translate(${c.x}px, ${c.y}px)`, width: c.w + 0.6, height: c.h + 0.4, paddingLeft: SPACE }}
                className="absolute top-0 left-0 block origin-left bg-[color-mix(in_srgb,var(--bg),#fff_calc(var(--up)*7%))] text-[15px] leading-7 whitespace-nowrap text-fg"
              >
                {c.text}
              </span>
            ))}
          </motion.div>
        </motion.div>
      ) : null}

      <motion.svg
        aria-hidden="true"
        viewBox="-40 -24 80 48"
        style={{ x: sx, y: sy, rotate: turn }}
        className={cn(!boxes.size && "invisible", "pointer-events-none absolute -top-6 -left-[40px] z-30 h-12 w-20 origin-center overflow-visible [filter:drop-shadow(0_1px_1px_rgb(20_20_40/.22))_drop-shadow(0_5px_5px_rgb(20_20_40/.2))]")}
      >
        <defs>
          <linearGradient id={`${id}-steel`} x1="0" y1="-5" x2="0" y2="4" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f7f8fb" />
            <stop offset=".55" stopColor="#c6c9d4" />
            <stop offset="1" stopColor="#8d91a1" />
          </linearGradient>
          <linearGradient id={`${id}-grip`} x1="-20" y1="2" x2="-20" y2="19" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8386f8" />
            <stop offset="1" stopColor="#5054d6" />
          </linearGradient>
        </defs>
        <g ref={(el) => void (blades.current[0] = el)}>
          <Half id={id} />
        </g>
        <g ref={(el) => void (blades.current[1] = el)}>
          <Half id={id} over />
        </g>
        <circle r="2.500" fill="#e9ebf1" />
        <circle r="2.500" fill="none" stroke="#7b7f90" strokeWidth=".6" />
        <path d="M-1.300-1 1.300 1" stroke="#6d7182" strokeWidth=".8" strokeLinecap="round" />
      </motion.svg>

      {pill ? (
        <div
          key={`${pick?.p}-${pick?.a}`}
          style={{ left: clamp(pill.x + pill.w / 2 - 78, 6, Math.max(6, wideRoot - 150)), top: pill.y + pill.h + 9 }}
          className="absolute z-40 flex gap-1 rounded-2xl bg-bg p-1 shadow-[var(--shadow-tactile-raised)] transition-[opacity,translate] duration-200 ease-out starting:-translate-y-1 starting:opacity-0 motion-reduce:transition-none dark:bg-surface"
        >
          <Btn tone="solid" onClick={() => lift(true)}>
            <ScissorsIcon weight="bold" className="size-4" aria-hidden="true" />
            Cut
          </Btn>
          <Btn tone="quiet" onClick={() => lift(false)}>
            <CopyIcon weight="bold" className="size-4" aria-hidden="true" />
            Copy
          </Btn>
        </div>
      ) : null}

      <p role="status" className={hints ? "m-0 mt-5 text-center text-sm text-body" : "sr-only"}>
        <Swap id={step}>{SAY[step]}</Swap>
      </p>
    </div>
  );
}

const inHandIds = (strip: Strip) => strip.cells.filter((c) => c.text).map((c) => c.id);
