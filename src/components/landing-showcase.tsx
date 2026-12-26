"use client";

import * as React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { siBun, siNpm, siPnpm, siYarn } from "simple-icons";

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