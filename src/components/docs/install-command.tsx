"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

const STORAGE_KEY = "makeui-pkg-manager";
const PM_EVENT = "makeui-pkg-manager-change";

const MANAGERS: { id: PackageManager; label: string; prefix: string }[] = [
  { id: "pnpm", label: "pnpm", prefix: "pnpm dlx shadcn@latest add" },
  { id: "npm", label: "npm", prefix: "npx shadcn@latest add" },
  { id: "yarn", label: "yarn", prefix: "yarn dlx shadcn@latest add" },
  { id: "bun", label: "bun", prefix: "bunx --bun shadcn@latest add" },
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

export function InstallCommand({
  url,
  className,
}: {
  url: string;
  className?: string;
}) {
  const prefersReducedMotion = useReducedMotion();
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

  const current = MANAGERS.find((m) => m.id === pm) ?? MANAGERS[0]!;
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
        "max-w-full overflow-hidden rounded-xl border border-line bg-bg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      {/* Tabs bar — clean underline active indicator, no hover effect on tabs */}
      <div className="flex items-center gap-1 border-b border-line px-3">
        <div role="tablist" aria-label="Package manager" className="flex items-center gap-1">
          {MANAGERS.map((m) => {
            const active = m.id === pm;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectPm(m.id)}
                className={cn(
                  "relative min-h-[44px] cursor-pointer border-0 bg-transparent px-2.5 text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring/35 sm:min-h-[38px]",
                  active ? "text-fg" : "text-muted",
                )}
              >
                <span className="relative z-10">{m.label}</span>
                {active ? (
                  <motion.span
                    layoutId="makeui-pm-underline"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.08 }
                        : { type: "spring", stiffness: 460, damping: 36 }
                    }
                    className="absolute inset-x-1 bottom-0 h-[2px] rounded-full bg-blue-600 dark:bg-blue-500"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Command row */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-3">
        <pre className="min-w-0 flex-1 overflow-x-auto bg-transparent p-0 font-mono text-xs leading-relaxed text-fg">
          <code className="bg-transparent p-0 whitespace-pre font-mono text-fg">
            {command}
          </code>
        </pre>

        <button
          type="button"
          onClick={() => void copy()}
          aria-label={copied ? "Copied install command" : "Copy install command"}
          className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted outline-none hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 sm:size-8"
        >
          {copied ? (
            <Check className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          ) : (
            <Copy className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
