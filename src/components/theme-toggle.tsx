"use client";

import { useCallback, useSyncExternalStore } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/* The theme is the "dark" class on <html>. Every toggle reads it from there, so the navbar button,
   pull cord, and footer switch can never disagree. */
function subscribe(onChange: () => void) {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => watch.disconnect();
}

const isDark = () => document.documentElement.classList.contains("dark");

export function useTheme() {
  const dark = useSyncExternalStore(subscribe, isDark, () => false);

  const set = useCallback((next: boolean) => {
    const root = document.documentElement;
    if (root.classList.contains("dark") === next) return;

    const hush = document.createElement("style");
    hush.textContent =
      "*:not([data-theme-switch]):not([data-theme-switch] *){transition:none!important}";
    document.head.appendChild(hush);
    root.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* storage blocked */
    }
    void getComputedStyle(root).color;
    requestAnimationFrame(() => requestAnimationFrame(() => hush.remove()));
  }, []);

  return { dark, set };
}

/** Icon toggle for the navbar. Built with Base UI Toggle, keeping the half-moon look. */
export function ThemeToggle({ className }: { className?: string }) {
  const { dark, set } = useTheme();
  return (
    <Toggle
      pressed={dark}
      onPressedChange={set}
      aria-label="Dark mode"
      data-cuelume-toggle=""
      className={cn(
        "inline-flex size-9 min-w-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-[17px] text-body transition-colors hover:bg-surface hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 data-[pressed]:bg-transparent data-[pressed]:text-body",
        className,
      )}
    >
      <svg
        width="1em"
        height="1em"
        viewBox="0 0 32 32"
        aria-hidden="true"
        fill="currentColor"
      >
        <path
          d="M16 .5C7.4.5.5 7.4.5 16S7.4 31.5 16 31.5 31.5 24.6 31.5 16 24.6.5 16 .5zm0 28.1V3.4C23 3.4 28.6 9 28.6 16S23 28.6 16 28.6z"
          className={cn(
            "origin-center motion-safe:transition-transform motion-safe:duration-500",
            dark && "rotate-180",
          )}
        />
      </svg>
    </Toggle>
  );
}

/** Light | Dark switch for the footer. Built with Base UI ToggleGroup + Motion layoutId gliding thumb. */
export function ThemeSwitch({ className }: { className?: string }) {
  const { dark, set } = useTheme();
  const value = dark ? "dark" : "light";

  return (
    <ToggleGroup
      aria-label="Theme"
      data-theme-switch=""
      value={[value]}
      onValueChange={(next) => {
        const picked = next[next.length - 1];
        if (picked === "light" || picked === "dark") {
          set(picked === "dark");
        }
      }}
      className={cn(
        "relative isolate inline-grid w-fit grid-cols-2 gap-0 rounded-md bg-surface p-[3px] ring-1 ring-inset ring-line",
        className,
      )}
    >
      {[
        { label: "Light", v: "light" as const },
        { label: "Dark", v: "dark" as const },
      ].map((o) => {
        const active = value === o.v;
        return (
          <Toggle
            key={o.v}
            value={o.v}
            data-cuelume-toggle=""
            className="relative flex h-7 min-w-[5rem] cursor-pointer items-center justify-center rounded-[5px] border-0 bg-transparent px-3 text-[13px] font-medium text-muted outline-none transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35 data-[pressed]:text-fg"
          >
            {active ? (
              <motion.span
                layoutId="makeui-theme-switch-thumb"
                data-theme-switch=""
                transition={{ type: "spring", stiffness: 460, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-[5px] bg-bg shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_var(--line)]"
              />
            ) : null}
            <span className="relative z-10">{o.label}</span>
          </Toggle>
        );
      })}
    </ToggleGroup>
  );
}
