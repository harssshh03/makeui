"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Copy, RotateCcw } from "lucide-react";
import { siBun, siNpm, siPnpm, siTailwindcss, siYarn } from "simple-icons";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { REGISTRY_BASE_URL, SUPPORT_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

const STORAGE_KEY = "makeui-pkg-manager";
const PM_EVENT = "makeui-pkg-manager-change";

const PM_ITEMS: {
  id: PackageManager;
  label: string;
  prefix: string;
  path: string;
  colorClass: string;
}[] = [
  {
    id: "pnpm",
    label: "pnpm",
    prefix: "pnpm dlx shadcn@latest add",
    path: siPnpm.path,
    colorClass: "text-[#F69220]",
  },
  {
    id: "npm",
    label: "npm",
    prefix: "npx shadcn@latest add",
    path: siNpm.path,
    colorClass: "text-[#CB3837]",
  },
  {
    id: "yarn",
    label: "yarn",
    prefix: "yarn dlx shadcn@latest add",
    path: siYarn.path,
    colorClass: "text-[#2C8EBB]",
  },
  {
    id: "bun",
    label: "bun",
    prefix: "bunx --bun shadcn@latest add",
    path: siBun.path,
    colorClass: "text-[#1a1a1f] dark:text-[#fbf0df]",
  },
];

function subscribePm(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(PM_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(PM_EVENT, onChange);
  };
}

function getPmSnapshot(): PackageManager {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    if (val === "pnpm" || val === "npm" || val === "yarn" || val === "bun") {
      return val;
    }
  } catch {
    /* ignore */
  }
  return "pnpm";
}

/** Local landing-page install block with real pnpm/npm/yarn/bun logos. */
export function LandingInstallCommand({
  url = `${REGISTRY_BASE_URL}/button.json`,
  className,
}: {
  url?: string;
  className?: string;
}) {
  const rm = useReducedMotion();
  const pm = React.useSyncExternalStore(subscribePm, getPmSnapshot, () => "pnpm");
  const [copied, setCopied] = React.useState(false);

  const selectPm = (next: PackageManager) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(PM_EVENT));
  };

  const current = PM_ITEMS.find((m) => m.id === pm) ?? PM_ITEMS[0]!;
  const command = `${current.prefix} ${url}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        "w-full max-w-full overflow-hidden rounded-xl border border-line bg-bg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-line px-3 py-1.5">
        <div role="tablist" aria-label="Package manager" className="flex flex-wrap items-center gap-1">
          {PM_ITEMS.map((m) => {
            const active = m.id === pm;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectPm(m.id)}
                className={cn(
                  "relative inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-2.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/35 sm:min-h-[34px]",
                  active ? "text-fg opacity-100" : "text-muted opacity-60",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="landing-pm-indicator"
                    transition={
                      rm ? { duration: 0.08 } : { type: "spring", stiffness: 460, damping: 36 }
                    }
                    className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-blue-600 dark:bg-blue-500"
                  />
                ) : null}
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                  className={cn("size-4 shrink-0", m.colorClass)}
                >
                  <path d={m.path} />
                </svg>
                <span>{m.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => void copy()}
          aria-label={copied ? "Copied install command" : "Copy install command"}
          className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-fg outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/35 sm:min-h-[30px]"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5 text-muted" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>

      <pre className="w-full overflow-x-auto bg-surface/50 px-4 py-3 font-mono text-xs leading-relaxed text-fg">
        <code className="bg-transparent p-0 whitespace-pre font-mono text-fg">
          {command}
        </code>
      </pre>
    </div>
  );
}

// Lazy-loaded heavy demos with reserved heights to avoid layout shift
const PullCordStage = dynamic(
  () => import("@/components/ui/pull-cord-theme-toggle").then((m) => m.PullCordThemeToggle),
  {
    ssr: false,
    loading: () => <div className="h-[224px] w-[128px] rounded-xl bg-surface/60" />,
  },
);

const PromptBoxDemo = dynamic(
  () =>
    import("@/components/ui/prompt-box").then((m) => {
      const C = () => {
        const [generating, setGenerating] = useState(false);
        const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

        const stop = () => {
          if (timer.current) clearTimeout(timer.current);
          setGenerating(false);
        };

        // clear the fake reply timer if the demo unmounts
        useEffect(
          () => () => {
            if (timer.current) clearTimeout(timer.current);
          },
          [],
        );

        return (
          <div className="flex w-full max-w-md flex-col items-center gap-4">
            <m.PromptBox
              generating={generating}
              onSend={() => {
                setGenerating(true);
                timer.current = setTimeout(() => setGenerating(false), 2500);
              }}
              onStop={stop}
            />
            <p className="text-xs text-muted">
              Type a prompt, attach a file or try voice typing
            </p>
          </div>
        );
      };
      return C;
    }),
  {
    ssr: false,
    loading: () => <div className="h-36 w-full max-w-md rounded-2xl bg-surface/70" />,
  },
);

const FolderDemo = dynamic(
  () =>
    import("@/components/ui/folder").then((m) => {
      const C = () => (
        <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)]">
          <p className="text-xs text-muted">Hover a folder or click to keep it open</p>
          <div className="flex flex-wrap items-end justify-center gap-8 pt-8">
            <m.Folder size="sm" label="Drafts" count={4} />
            <m.Folder label="Components" count={20} tone="amber" />
            <m.Folder size="lg" label="Brand Kit" count={9} tone="graphite" />
          </div>
        </div>
      );
      return C;
    }),
  {
    ssr: false,
    loading: () => <div className="h-56 w-full max-w-lg rounded-2xl bg-surface/70" />,
  },
);

const DocExtractDemo = dynamic(
  () =>
    import("@/components/ui/document-extract").then((m) => {
      const C = () => (
        <div className="w-full max-w-5xl">
          <m.DocumentExtract />
        </div>
      );
      return C;
    }),
  {
    ssr: false,
    loading: () => <div className="h-[460px] w-full rounded-2xl bg-surface/70" />,
  },
);

export function HeroSection({ componentCount }: { componentCount: number }) {
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_180px] lg:items-start lg:gap-12">
      {/* Left: badge, headline, line, CTA, install command */}
      <div className="min-w-0 space-y-5 text-left">
        <Link
          href="/components"
          className="group inline-flex max-w-full items-center gap-2 whitespace-nowrap rounded-full border border-line bg-bg px-1.5 py-1 pr-2.5 text-[11px] font-medium text-body no-underline shadow-[inset_0_1px_0_0_rgb(255_255_255/0.8),0_1px_3px_0_rgb(0_0_0/0.08)] transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.08),0_1px_3px_0_rgb(0_0_0/0.35)]"
        >
          <span className="inline-flex items-center rounded-full bg-surface px-2 py-0.5 font-mono text-[10px] font-semibold text-fg ring-1 ring-line shadow-[inset_0_1px_0_0_rgb(255_255_255/0.6)] dark:shadow-none">
            {componentCount}
          </span>
          <span className="inline-flex items-center gap-1 text-fg">
            <svg
              viewBox="0 0 24 24"
              fill="#06B6D4"
              aria-hidden="true"
              className="hidden size-3.5 shrink-0 min-[380px]:inline-block"
            >
              <path d={siTailwindcss.path} />
            </svg>
            Tailwind v4
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
          <span className="inline-flex items-center gap-1 text-fg">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
              className="hidden size-3.5 shrink-0 text-[#111113] dark:text-[#fff42b] min-[380px]:inline-block"
            >
              <path d="M4 18 L9.5 6 H13 L7.5 18 Z M10.5 18 L16 6 H20 L14.5 18 Z" />
            </svg>
            Motion
          </span>
          <ArrowRight
            className="size-3 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-fg"
            aria-hidden="true"
          />
        </Link>

        <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-fg sm:text-[56px] sm:leading-[1.04]">
          Components you can feel.
        </h1>

        <p className="max-w-lg text-sm leading-relaxed text-body sm:text-base">
          Tactile React components with real weight, spring physics, and clean
          source files you copy straight into your project.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Button render={<Link href="/components" className="no-underline" />}>
            Browse components
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="max-w-xl pt-2">
          <LandingInstallCommand />
        </div>
      </div>

      {/* Right: pull cord hanging flush from the top dashed rule */}
      <div className="flex flex-col items-center justify-start border-t border-dashed border-line pt-0 lg:-mt-20 lg:border-t-0">
        <PullCordStage cordLength={160} />
      </div>
    </div>
  );
}

type StageTab = "prompt-box" | "folder" | "document-extract";

const STAGE_TABS: { id: StageTab; label: string }[] = [
  { id: "document-extract", label: "Document Extract" },
  { id: "prompt-box", label: "Prompt Box" },
  { id: "folder", label: "Folder Pack" },
];

export function PlayableStage() {
  const rm = useReducedMotion();
  const [tab, setTab] = React.useState<StageTab>("prompt-box");

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">
            Play with it
          </h2>
          <p className="mt-1 text-sm text-body">
            Switch between three components and try them live.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Featured component"
          className="inline-flex max-w-full flex-wrap items-center gap-1 rounded-xl border border-line bg-surface p-1"
        >
          {STAGE_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className={cn(
                  "relative min-h-[44px] cursor-pointer rounded-lg border-0 bg-transparent px-3.5 text-xs font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/35 sm:min-h-[34px]",
                  active ? "text-fg" : "text-muted hover:text-fg",
                )}
              >
                {active ? (
                  <motion.span
                    layoutId="landing-stage-tab"
                    transition={
                      rm ? { duration: 0.08 } : { type: "spring", stiffness: 460, damping: 34 }
                    }
                    className="absolute inset-0 rounded-lg bg-bg ring-1 ring-line shadow-[var(--shadow-tactile-surface)]"
                  />
                ) : null}
                <span className="relative z-10 whitespace-nowrap">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Reserved minimum height so tab switches & lazy loads stay steady */}
      <div className="flex min-h-[360px] w-full items-center justify-center overflow-visible rounded-2xl border border-dashed border-line bg-surface/30 px-4 py-8 sm:min-h-[420px] sm:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            initial={rm ? { opacity: 0 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={rm ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: rm ? 0.08 : 0.18 }}
            className="flex w-full justify-center overflow-visible"
          >
            {tab === "prompt-box" ? <PromptBoxDemo /> : null}
            {tab === "folder" ? <FolderDemo /> : null}
            {tab === "document-extract" ? <DocExtractDemo /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

const FEEL_PRESETS = {
  soft: { label: "Soft", stiffness: 180, damping: 24, radius: 22, shadow: 1 },
  snappy: { label: "Snappy", stiffness: 420, damping: 30, radius: 12, shadow: 2 },
  bouncy: { label: "Bouncy", stiffness: 520, damping: 14, radius: 16, shadow: 3 },
} as const;

const DEFAULT_FEEL = FEEL_PRESETS.snappy;

const SHADOW_LEVELS = [
  "none",
  "0 4px 12px -4px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.45)",
  "0 10px 24px -8px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.5)",
  "0 18px 36px -10px rgba(0,0,0,0.32), inset 0 1px 0 rgba(255,255,255,0.55)",
];

export function InTheDetails() {
  const rm = useReducedMotion();
  const [stiffness, setStiffness] = React.useState<number>(DEFAULT_FEEL.stiffness);
  const [damping, setDamping] = React.useState<number>(DEFAULT_FEEL.damping);
  const [radius, setRadius] = React.useState<number>(DEFAULT_FEEL.radius);
  const [shadow, setShadow] = React.useState<number>(DEFAULT_FEEL.shadow);
  const [copied, setCopied] = React.useState(false);

  const snippet = `<motion.div
  drag
  dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
  transition={{ type: "spring", stiffness: ${stiffness}, damping: ${damping} }}
  style={{ borderRadius: ${radius} }}
  className="shadow-level-${shadow}"
/>`;

  const applyPreset = (key: keyof typeof FEEL_PRESETS) => {
    const p = FEEL_PRESETS[key];
    setStiffness(p.stiffness);
    setDamping(p.damping);
    setRadius(p.radius);
    setShadow(p.shadow);
  };

  const reset = () => applyPreset("snappy");

  const copySnippet = async () => {
    try {
      await navigator.clipboard.writeText(snippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  const currentShadow = SHADOW_LEVELS[shadow] ?? SHADOW_LEVELS[2]!;

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">
            Tune the feel
          </h2>
          <p className="mt-1 text-sm text-body">
            Adjust spring physics, corner radius, and shadow depth live.
          </p>
        </div>

        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-bg px-3 text-xs font-medium text-body shadow-[var(--shadow-tactile-surface)] transition-colors hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 sm:min-h-[34px]"
        >
          <RotateCcw className="size-3.5" aria-hidden="true" />
          Reset
        </button>
      </div>

      {/* Preview + Controls (stacks preview -> controls -> code on phones) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Large live preview */}
        <div className="flex min-h-[260px] flex-wrap items-center justify-center gap-8 rounded-2xl border border-dashed border-line bg-surface/35 p-8">
          <motion.div
            whileTap={rm ? undefined : { scale: 0.94, y: 1 }}
            transition={{ type: "spring", stiffness, damping }}
          >
            <Button
              style={{
                borderRadius: radius,
                boxShadow: currentShadow,
              }}
            >
              Press me
            </Button>
          </motion.div>

          <motion.button
            type="button"
            drag={!rm}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            dragElastic={0.48}
            dragTransition={{ bounceStiffness: stiffness, bounceDamping: damping }}
            whileDrag={{ scale: 1.06 }}
            aria-label="Drag and release to feel the current spring"
            style={{
              borderRadius: radius,
              boxShadow: currentShadow,
            }}
            className="inline-flex size-16 cursor-grab touch-none items-center justify-center border border-line bg-bg text-xs font-semibold text-fg outline-none focus-visible:ring-2 focus-visible:ring-ring/35 active:cursor-grabbing"
          >
            Drag
          </motion.button>
        </div>

        {/* Compact control panel */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-line bg-bg p-5 shadow-[var(--shadow-tactile-surface)]">
          {/* Presets */}
          <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-surface p-1 ring-1 ring-line">
            {(Object.keys(FEEL_PRESETS) as (keyof typeof FEEL_PRESETS)[]).map((key) => {
              const p = FEEL_PRESETS[key];
              const active =
                stiffness === p.stiffness &&
                damping === p.damping &&
                radius === p.radius &&
                shadow === p.shadow;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => applyPreset(key)}
                  className={cn(
                    "min-h-[40px] cursor-pointer rounded-md border-0 text-xs font-medium transition-colors sm:min-h-[30px]",
                    active
                      ? "bg-bg text-fg shadow-[var(--shadow-tactile-surface)] ring-1 ring-line"
                      : "bg-transparent text-muted hover:text-fg",
                  )}
                >
                  {p.label}
                </button>
              );
            })}
          </div>

          <div className="space-y-3.5 text-xs">
            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-fg">Stiffness</span>
                <span className="font-mono text-muted">{stiffness}</span>
              </div>
              <input
                type="range"
                min={120}
                max={700}
                step={10}
                value={stiffness}
                onChange={(e) => setStiffness(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-blue-600"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-fg">Damping</span>
                <span className="font-mono text-muted">{damping}</span>
              </div>
              <input
                type="range"
                min={8}
                max={48}
                step={1}
                value={damping}
                onChange={(e) => setDamping(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-blue-600"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-fg">Corner radius</span>
                <span className="font-mono text-muted">{radius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={28}
                step={2}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-blue-600"
              />
            </label>

            <label className="block space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-medium text-fg">Shadow depth</span>
                <span className="font-mono text-muted">{shadow} / 3</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={shadow}
                onChange={(e) => setShadow(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface accent-blue-600"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Live code snippet below */}
      <div className="max-w-full overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-tactile-surface)]">
        <div className="flex items-center justify-between gap-2 border-b border-dashed border-line bg-bg px-4 py-2">
          <span className="font-mono text-[11px] text-muted">Current spring values</span>
          <button
            type="button"
            onClick={() => void copySnippet()}
            aria-label={copied ? "Copied snippet" : "Copy snippet"}
            className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-fg outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/35 sm:min-h-[28px]"
          >
            {copied ? (
              <>
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="size-3.5 text-muted" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>
        <pre className="w-full overflow-x-auto bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
          <code className="bg-transparent p-0 font-mono text-fg">{snippet}</code>
        </pre>
      </div>
    </div>
  );
}

const CODE_SNIPPET = `import { Button } from "@/components/ui/button";

export function PublishAction() {
  return (
    <Button onClick={() => console.log("Published")}>
      Publish
    </Button>
  );
}`;

export function CopyOwnSection() {
  return (
    <div className="grid grid-cols-1 gap-6 text-left lg:grid-cols-2 lg:items-start">
      <div className="min-w-0 space-y-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-fg">
            Copy it. Own it.
          </h2>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-body">
            Install any component through the shadcn CLI. The files land right
            inside your repo with zero locked runtime.
          </p>
        </div>

        <LandingInstallCommand />
      </div>

      <div className="min-w-0 max-w-full overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-tactile-surface)]">
        <div className="border-b border-dashed border-line bg-bg px-4 py-2 font-mono text-[11px] text-muted">
          components/publish-action.tsx
        </div>
        <pre className="w-full overflow-x-auto bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
          <code className="bg-transparent p-0 font-mono text-fg">{CODE_SNIPPET}</code>
        </pre>
      </div>
    </div>
  );
}

export function ClosingSection({ componentCount }: { componentCount: number }) {
  return (
    <div className="space-y-4 text-left">
      <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">
        Ready to explore?
      </h2>
      <p className="max-w-md text-sm text-body">
        Browse every component with interactive previews, highlighted code,
        props tables, and install commands.
      </p>
      <div className="flex flex-wrap items-center gap-4 pt-1">
        <Button render={<Link href="/components" className="no-underline" />}>
          See all {componentCount} components
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
        <a
          href={SUPPORT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] items-center text-sm font-medium text-body no-underline transition-colors hover:text-fg sm:min-h-0"
        >
          Support
        </a>
      </div>
    </div>
  );
}
