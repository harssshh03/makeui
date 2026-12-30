"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";
import { CopyButton } from "@/components/site/copy-button";
import { Swap } from "@/components/site/swap";
import { cn } from "@/lib/utils";

type PackageManager = "pnpm" | "npm" | "yarn" | "bun";

const STORAGE_KEY = "makeui-pkg-manager";
const PM_EVENT = "makeui-pkg-manager-change";

export const MANAGERS: { id: PackageManager; label: string; prefix: string }[] = [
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

/** The package manager you picked last, on any page, and a way to pick another. */
export function usePackageManager() {
  const pm = React.useSyncExternalStore(subscribePm, getPmSnapshot, () => "pnpm" as const);
  const pick = (next: PackageManager) => {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
    window.dispatchEvent(new Event(PM_EVENT));
  };
  return [MANAGERS.find((m) => m.id === pm) ?? MANAGERS[0]!, pick] as const;
}

export function InstallCommand({
  url,
  className,
}: {
  url: string;
  className?: string;
}) {
  const id = React.useId();
  const prefersReducedMotion = useReducedMotion();
  const [current, selectPm] = usePackageManager();
  const command = `${current.prefix} ${url}`;

  return (
    <div
      className={cn(
        "max-w-full overflow-hidden rounded-2xl bg-tray",
        className,
      )}
    >
      <div className="flex items-center gap-1 px-2 pt-1">
        <div role="tablist" aria-label="Package manager" className="flex items-center gap-1">
          {MANAGERS.map((m) => {
            const active = m.id === current.id;
            return (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectPm(m.id)}
                className={cn(
                  "relative min-h-[44px] cursor-pointer border-0 bg-transparent px-3 text-xs font-medium outline-none focus-visible:shadow-[var(--focus-ring)] sm:min-h-[38px]",
                  active ? "text-fg" : "text-muted transition-colors hover:text-fg",
                )}
              >
                <span className="relative z-10">{m.label}</span>
                {active ? (
                  <motion.span
                    layoutId={`${id}-underline`}
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.08 }
                        : { type: "spring", stiffness: 460, damping: 36 }
                    }
                    className="absolute inset-x-0 inset-y-1.5 rounded-lg bg-bg shadow-[var(--shadow-tactile-surface)]"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Command row */}
      <div className="flex items-center justify-between gap-2 py-2 pr-2 pl-4">
        <pre className="min-w-0 flex-1 overflow-x-auto bg-transparent p-0 font-mono text-[13px] leading-relaxed text-fg">
          <code className="relative bg-transparent p-0 whitespace-pre font-mono text-fg">
            <Swap id={current.id}>{current.prefix}</Swap> {url}
          </code>
        </pre>

        <CopyButton text={command} label="Copy install command" className="max-sm:size-11" />
      </div>
    </div>
  );
}
