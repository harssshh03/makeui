"use client";

import * as React from "react";
import Link from "next/link";
import { MagnifyingGlassIcon, ShuffleIcon } from "@phosphor-icons/react";
import { AnimatePresence, motion, useInView, useReducedMotion, type Variants } from "motion/react";

import { ShelfIcon } from "@/components/brand/shelf-icons";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import { LiveStage } from "@/components/site/live-stage";
import { Swap } from "@/components/site/swap";
import { useTheme } from "@/components/theme-toggle";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextMorph } from "@/components/ui/text-morph";
import { TypewriterTerminal } from "@/components/ui/typewriter-terminal";
import { COMPONENTS_CATALOG, getComponentMeta, type ComponentMeta } from "@/lib/components-catalog";
import { REGISTRY_BASE_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const card = "w-full rounded-3xl bg-bg p-3 text-left shadow-[var(--shadow-tactile-raised)]";

/** The letters you typed stand out in the name. */
function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  const find = new RegExp(`(${words.map((w) => w.replace(/[^\w]/g, "\\$&")).join("|")})`, "i");
  return text.split(find).map((part, i) =>
    i % 2 ? (
      <span key={i} className="text-brand-text">
        {part}
      </span>
    ) : (
      part
    ),
  );
}

function search(query: string): ComponentMeta[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const start = words.join(" ");
  // Names that start with what you typed come first.
  const rank = (name: string) => (name.toLowerCase().startsWith(start) ? name.length : 100 + (name.toLowerCase().includes(start) ? 0 : 100));
  return COMPONENTS_CATALOG.filter((p) => words.every((w) => `${p.name} ${p.summary}`.toLowerCase().includes(w))).sort((x, y) => rank(x.name) - rank(y.name));
}

/** What it searches for by itself, until you take over. Then it rests on the last one. */
const WORDS = ["slider", "wallet", "orb", "calendar"];
type Auto = { word: number; phase: "rest" | "clear" | "type" } | null;

/** Searches the real library. The piece you point at stands beside it at once. */
function Find({
  slug,
  query,
  auto,
  onQuery,
  onAuto,
  onLook,
  onPick,
}: {
  slug: string;
  query: string;
  auto: Auto;
  onQuery: (query: string) => void;
  onAuto: (auto: Auto) => void;
  onLook: (slug: string) => void;
  onPick: (slug: string) => void;
}) {
  const reduced = useReducedMotion();
  const box = React.useRef<HTMLDivElement>(null);
  const seen = useInView(box, { once: true, amount: 0.7 });
  const found = search(query);
  const hits = found.slice(0, 5);
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const look = React.useEffectEvent(onLook);
  const setQuery = React.useEffectEvent(onQuery);
  const setAuto = React.useEffectEvent(onAuto);
  const best = hits[0]?.slug;

  // It types a few words, one letter at a time. The first touch stops it for good.
  React.useEffect(() => {
    if (!auto || !seen || reduced) return;
    const word = WORDS[auto.word + (auto.phase === "rest" ? 0 : 1)] ?? "";
    const timer = setTimeout(
      () => {
        if (auto.phase === "rest") return setAuto(auto.word + 1 < WORDS.length ? { ...auto, phase: "clear" } : null);
        if (auto.phase === "clear") return query ? setQuery(query.slice(0, -1)) : setAuto({ ...auto, phase: "type" });
        if (query.length < word.length) return setQuery(word.slice(0, query.length + 1));
        setAuto({ word: auto.word + 1, phase: "rest" });
      },
      auto.phase === "rest" ? 1500 : auto.phase === "clear" ? 28 : query.length ? 95 : 260,
    );
    return () => clearTimeout(timer);
  }, [auto, query, reduced, seen]);
  // The best match is the one you see, once the word stands.
  React.useEffect(() => {
    if (best && query.length > 2) look(best);
  }, [best, query]);

  const step = (by: number) => {
    const at = hits.findIndex((p) => p.slug === slug);
    const next = hits[Math.min(hits.length - 1, Math.max(0, at + by))];
    if (next) onLook(next.slug);
  };

  return (
    <div ref={box} className={cn(card, "h-90 lg:h-104")} onPointerEnter={(e) => e.pointerType === "mouse" && onAuto(null)} onPointerDown={() => onAuto(null)} onFocus={() => onAuto(null)}>
      <label className="flex h-12 items-center gap-3 rounded-2xl bg-accent px-4">
        <MagnifyingGlassIcon weight="bold" aria-hidden="true" className="size-4 shrink-0 text-muted" />
        <span className="sr-only">Search the library</span>
        <input
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          onKeyDown={(e) => {
            const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (by) step(by);
            else if (e.key === "Enter" && hits.length) onPick(hits.some((p) => p.slug === slug) ? slug : hits[0]!.slug);
            else return;
            e.preventDefault();
          }}
          placeholder="calendar"
          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted focus-visible:shadow-none sm:text-[15px]"
        />
        <span aria-hidden="true" className="flex shrink-0 items-center gap-1 text-[13px] text-muted">
          <AnimatedCounter value={found.length} />
          found
        </span>
      </label>
      <ul className="m-0 mt-2 h-60 list-none overflow-hidden p-0 lg:h-80">
        {hits.map((p) => {
          const on = p.slug === slug;
          return (
            <li key={p.slug} className="max-lg:nth-5:hidden">
              <button
                type="button"
                aria-pressed={on}
                onPointerEnter={(e) => e.pointerType === "mouse" && onLook(p.slug)}
                onFocus={() => onLook(p.slug)}
                onClick={() => onPick(p.slug)}
                className="group group/shelf relative isolate flex h-15 w-full cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-3 text-left outline-none transition-[scale] duration-150 active:scale-[0.985] focus-visible:shadow-none motion-reduce:active:scale-100"
              >
                {on ? <motion.span layoutId="find-on" transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.35, bounce: 0 }} style={{ borderRadius: 16 }} className="absolute inset-0 -z-10 bg-accent" /> : null}
                <span className="grid size-9 shrink-0 place-items-center rounded-xl tactile-soft bg-accent text-fg">
                  <ShelfIcon kind={p.kind} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-fg">
                    <Marked text={p.name} words={words} />
                  </span>
                  <span className="block truncate text-[13px] text-muted">{p.summary}</span>
                </span>
                <span aria-hidden="true" className={cn("shrink-0 text-[13px] font-medium text-body transition-[opacity,translate] duration-150 motion-reduce:transition-none", on ? "opacity-100" : "translate-x-1 opacity-0")}>
                  Add
                </span>
              </button>
            </li>
          );
        })}
        {hits.length ? null : <li className="px-3 pt-4 text-sm text-body">Nothing by that name. Try “chart” or “calendar”.</li>}
      </ul>
    </div>
  );
}

/** What this piece brings along, read from its install file. */
function useParts(slug: string) {
  const [parts, setParts] = React.useState<{ slug: string; files: string[]; packages: string[] } | null>(null);
  React.useEffect(() => {
    let wanted = true;
    fetch(`/r/${slug}.json`)
      .then((r) => r.json())
      .then((item: { registryDependencies?: string[]; dependencies?: string[] }) => {
        const more = (item.registryDependencies ?? []).filter((d) => d.startsWith("http")).map((d) => d.split("/").pop()!.replace(".json", ""));
        if (wanted) setParts({ slug, files: [slug, ...more.filter((f) => f !== "theme")], packages: item.dependencies ?? [] });
      })
      .catch(() => wanted && setParts({ slug, files: [slug], packages: [] }));
    return () => {
      wanted = false;
    };
  }, [slug]);
  return parts?.slug === slug ? parts : null;
}

/** The real command and the real files, for the piece you found. */
function Run({ slug, onDone }: { slug: string; onDone: () => void }) {
  const parts = useParts(slug);
  if (!parts) return <div className={cn(card, "h-90 lg:h-104")} />;
  const files = parts.files.slice(0, 3);
  return (
    <TypewriterTerminal
      key={slug}
      className="h-90 rounded-3xl lg:h-104"
      where="Your project"
      rows={8}
      onDone={onDone}
      steps={[
        {
          run: `npx shadcn@latest add ${REGISTRY_BASE_URL}/${slug}.json`,
          out: [
            "✓ Checking registry.",
            "✓ Installing dependencies.",
            `✓ Created ${parts.files.length} ${parts.files.length === 1 ? "file" : "files"}:`,
            ...files.map((f) => `  - src/components/ui/${f}.tsx`),
          ],
        },
      ]}
    />
  );
}

/** The tray comes in two: for light and for dark. */
const PAINTS = [
  { name: "Violet", key: "", ink: "", brand: "", tray: ["", ""] },
  { name: "Coral", key: "#cf4a2f", ink: "#ffffff", brand: "#cf4a2f", tray: ["#fbeae4", "#2a1c18"] },
  { name: "Butter", key: "#ffd36b", ink: "#2b1d00", brand: "#c47a00", tray: ["#fdf3dc", "#272114"] },
  { name: "Green", key: "#12805c", ink: "#ffffff", brand: "#12805c", tray: ["#e4f3ec", "#14231d"] },
  { name: "Rose", key: "#cf2f6b", ink: "#ffffff", brand: "#cf2f6b", tray: ["#fcebf1", "#29181f"] },
] as const;
/** Until you choose, light or dark is what the site is. */
type Look = { paint: number; dark?: boolean };

/** A few lines of your own CSS, and the piece follows. */
function Change({ look, dark, onChange }: { look: Look; dark: boolean; onChange: (look: Look) => void }) {
  const paint = PAINTS[look.paint]!;
  const lines = [
    ["--key", paint.key || "#5c60e4"],
    ["--key-fg", paint.ink || "#ffffff"],
    ["--brand", paint.brand || (dark ? "#7c80f5" : "#6c70f1")],
    ["--tray", paint.tray[dark ? 1 : 0] || (dark ? "#161619" : "#f4f4f6")],
  ];
  return (
    <div className={cn(card, "flex h-90 flex-col justify-between p-5 lg:h-104")}>
      <pre className="m-0 overflow-hidden bg-transparent p-0 font-mono text-[13px] leading-7 text-body">
        <span className="text-muted">{"/* your globals.css */\n"}</span>
        {dark ? ".dark" : ":root"}
        {" {\n"}
        {lines.map(([name, value]) => (
          <React.Fragment key={name}>
            {`  ${name}: `}
            <span className="text-brand-text">
              <TextMorph>{value!}</TextMorph>
            </span>
            {";\n"}
          </React.Fragment>
        ))}
        {"}"}
      </pre>
      <div className="flex flex-col gap-4">
        <div role="group" aria-label="Colour" className="flex gap-2.5">
          {PAINTS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              aria-label={p.name}
              aria-pressed={i === look.paint}
              onClick={() => onChange({ ...look, paint: i })}
              style={{ backgroundColor: p.key || "var(--key)" }}
              className={cn(
                "tactile size-9 cursor-pointer rounded-full border-0 p-0 outline-none transition-[scale] duration-200 ease-[cubic-bezier(.2,0,0,1)] hover:scale-108 focus-visible:brightness-85 motion-reduce:transition-none",
                i === look.paint ? "scale-116 hover:scale-116" : "scale-90",
              )}
            />
          ))}
        </div>
        <SegmentedControl
          label="Theme"
          stretch
          value={dark ? "dark" : "light"}
          onValueChange={(v) => onChange({ ...look, dark: v === "dark" })}
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
      </div>
    </div>
  );
}

const STEPS = [
  { title: "Find a piece", text: "Search by name, or by what it does." },
  { title: "Run one line", text: "It adds the piece, and the few parts it needs." },
  { title: "Change anything", text: "It is plain React and Tailwind. Edit it like code you wrote." },
];

/** What the shuffle button deals. */
const DEAL = ["calendar", "elastic-slider", "activity-rings", "quantity-morph", "date-reel", "control-center", "multi-select", "metric-card", "wallet-stack"];

/** On to the next step it moves left, back to the one before it moves right. */
const TURN: Variants = {
  in: (way: number) => ({ opacity: 0, x: 40 * way, scale: 0.98 }),
  on: { opacity: 1, x: 0, scale: 1, transition: { type: "spring", duration: 0.45, bounce: 0 } },
  out: (way: number) => ({ opacity: 0, x: -24 * way, scale: 0.98, transition: { duration: 0.15, ease: "easeOut" } }),
};

/** One piece goes through three steps: you find it, you add it, you make it yours. */
export function HowItWorks() {
  const reduced = useReducedMotion();
  const [{ at, way }, setStep] = React.useState({ at: 0, way: 1 });
  const [slug, setSlug] = React.useState("calendar");
  const [query, setQuery] = React.useState("calendar");
  const [auto, setAuto] = React.useState<Auto>({ word: -1, phase: "rest" });
  const [added, setAdded] = React.useState<string | null>(null);
  const [look, setLook] = React.useState<Look>({ paint: 0 });
  const site = useTheme();
  const dark = look.dark ?? site.dark;
  const go = (i: number) => setStep({ at: i, way: i < at ? -1 : 1 });
  const { name } = getComponentMeta(slug)!;
  const paint = PAINTS[at === 2 ? look.paint : 0]!;
  const deal = () => {
    const next = DEAL[(DEAL.indexOf(slug) + 1) % DEAL.length]!;
    setAuto(null);
    setAdded(null);
    setSlug(next);
    // The search box keeps up, so both sides always show the same piece.
    setQuery(getComponentMeta(next)!.name.toLowerCase());
  };
  // While the command runs the piece is on its way.
  const coming = at === 1 && added !== slug && !reduced;

  return (
    <div>
      <div className="arrive relative grid grid-cols-[minmax(0,1fr)] items-center gap-3 overflow-hidden rounded-[28px] bg-tray p-3 sm:p-6 lg:h-120 lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-6 lg:p-8">
        <div className="relative flex min-h-80 min-w-0 items-center">
          <AnimatePresence mode="popLayout" initial={false} custom={way}>
            <motion.div key={at} custom={way} variants={TURN} initial="in" animate="on" exit="out" className="w-full">
              {at === 0 ? (
                <Find
                  slug={slug}
                  query={query}
                  auto={auto}
                  onQuery={setQuery}
                  onAuto={setAuto}
                  onLook={setSlug}
                  onPick={(next) => {
                    setSlug(next);
                    setAdded(null);
                    go(1);
                  }}
                />
              ) : at === 1 ? (
                <Run slug={slug} onDone={() => setAdded(slug)} />
              ) : (
                <Change look={look} dark={dark} onChange={setLook} />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div 
          style={paint.key ? ({ "--key": paint.key, "--key-fg": paint.ink, "--brand": paint.brand, "--chart-1": paint.brand, "--tray": paint.tray[dark ? 1 : 0] } as React.CSSProperties) : undefined}
          className={cn("flex min-w-0 flex-col self-stretch rounded-3xl bg-tray transition-colors duration-300", at === 2 && (dark ? "dark" : "light"))}
        >
          <div className="flex h-14 shrink-0 items-center justify-between gap-3 pr-2 pl-5">
            <p className="relative m-0 min-w-0 truncate text-[15px] font-medium text-fg">
              <Swap id={slug} way={1}>
                {name}
              </Swap>
            </p>
            <span className="flex items-center gap-1">
              <button
                type="button"
                onClick={deal}
                className="group inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border-0 bg-transparent px-3 text-sm font-medium text-body outline-none transition-[background-color,color,scale] duration-150 hover:bg-accent hover:text-fg focus-visible:bg-accent focus-visible:shadow-none active:scale-[0.96] motion-reduce:active:scale-100"
              >
                <ShuffleIcon weight="bold" aria-hidden="true" className="size-4 transition-transform duration-300 ease-[cubic-bezier(.2,0,0,1)] group-hover:rotate-180 motion-reduce:transition-none" />
                Another
              </button>
              <Link
                href={`/components/${slug}`}
                aria-label={`Open ${name}`}
                className="group inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm font-medium text-body no-underline outline-none transition-colors duration-150 hover:bg-accent hover:text-fg focus-visible:bg-accent focus-visible:shadow-none"
              >
                Open
                <ArrowRoll />
              </Link>
            </span>
          </div>
          <motion.div
            initial={false}
            animate={coming ? { scale: 0.9, y: 18, opacity: 0.35, filter: "blur(7px) saturate(0.2)" } : { scale: 1, y: 0, opacity: 1, filter: "blur(0px) saturate(1)" }}
            transition={reduced ? { duration: 0 } : coming ? { duration: 0.2 } : { type: "spring", duration: 0.6, bounce: 0.28 }}
            className="min-h-0 flex-1 max-lg:h-72 max-lg:flex-none"
          >
            <LiveStage slug={slug} wait={at === 0 ? 70 : 0} inset={16} className="h-full" />
          </motion.div>
        </div>
      </div>

      <ol className="m-0 mt-3 grid list-none gap-1 p-0 md:grid-cols-3 md:gap-3">
        {STEPS.map(({ title, text }, i) => (
          <li key={title}>
            <button
              type="button"
              aria-pressed={i === at}
              onClick={() => {
                if (i === 1) setAdded(null);
                go(i);
              }}
              className={cn(
                "group relative isolate flex h-full w-full cursor-pointer gap-4 rounded-[20px] border-0 bg-transparent p-4 text-left text-[15px] outline-none transition-[background-color,scale] duration-150 active:scale-[0.985] focus-visible:shadow-[var(--focus-ring)] motion-reduce:active:scale-100 sm:p-5",
                i !== at && "hover:bg-accent/60",
              )}
            >
              {i === at ? (
                <motion.span layoutId="how-step" transition={reduced ? { duration: 0 } : { type: "spring", duration: 0.45, bounce: 0 }} style={{ borderRadius: 20 }} className="absolute inset-0 -z-10 bg-tray" />
              ) : null}
              <span aria-hidden="true" className={cn("tabular-nums transition-colors duration-150", i === at ? "text-brand-text" : "text-muted group-hover:text-fg")}>
                {i + 1}
              </span>
              <span>
                <span className="block font-medium text-fg">{title}</span>
                <span className="mt-1 block leading-relaxed text-body">{text}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}
