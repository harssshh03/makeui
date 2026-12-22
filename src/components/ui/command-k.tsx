"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";

const PALETTE_SPRING = {
  type: "spring",
  stiffness: 460,
  damping: 32,
  mass: 0.9,
} as const;

export interface CommandKItem {
  id: string;
  label: string;
  description?: string;
  shortcut?: string[];
  keywords?: string[];
  disabled?: boolean;
  onSelect?: () => void;
}

export interface CommandKGroup {
  heading: string;
  items: CommandKItem[];
}

export interface CommandKProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  groups: CommandKGroup[];
  placeholder?: string;
  emptyText?: string;
  hotkey?: string;
  variant?: "default" | "compact";
  trigger?: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
  title?: string;
  className?: string;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable
  );
}

function matchesQuery(item: CommandKItem, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase().trim();
  const hay = [
    item.label,
    item.description ?? "",
    ...(item.keywords ?? []),
  ]
    .join(" ")
    .toLowerCase();
  // Subsequence-friendly fuzzy check
  if (hay.includes(q)) return true;
  let i = 0;
  for (const ch of hay) {
    if (ch === q[i]) i += 1;
    if (i === q.length) return true;
  }
  return false;
}

export function CommandK({
  open: controlledOpen,
  onOpenChange,
  groups,
  placeholder = "Search commands, components, or actions...",
  emptyText = "No matching commands found.",
  hotkey = "/",
  variant = "default",
  trigger,
  title = "Command palette",
  className,
}: CommandKProps) {
  const prefersReducedMotion = useReducedMotion();
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const [selectedIndex, setSelectedIndex] = React.useState(0);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
      if (!next) {
        setSearch("");
        setSelectedIndex(0);
      }
    },
    [isControlled, onOpenChange],
  );

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === hotkey &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditableTarget(event.target)
      ) {
        event.preventDefault();
        setOpen(!open);
        return;
      }
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [hotkey, open, setOpen]);

  const filteredGroups = React.useMemo(
    () =>
      groups
        .map((g) => ({
          heading: g.heading,
          items: g.items.filter((item) => matchesQuery(item, search)),
        }))
        .filter((g) => g.items.length > 0),
    [groups, search],
  );

  const flatItems = React.useMemo(
    () => filteredGroups.flatMap((g) => g.items.filter((i) => !i.disabled)),
    [filteredGroups],
  );

  const safeSelectedIndex =
    flatItems.length === 0
      ? -1
      : Math.max(0, Math.min(selectedIndex, flatItems.length - 1));

  const runItem = (item: CommandKItem) => {
    if (item.disabled) return;
    item.onSelect?.();
    setOpen(false);
  };

  const isCompact = variant === "compact";

  return (
    <BaseDialog.Root open={open} onOpenChange={(next) => setOpen(next)}>
      {trigger ? <BaseDialog.Trigger render={trigger} /> : null}

      <AnimatePresence>
        {open ? (
          <BaseDialog.Portal keepMounted>
            <BaseDialog.Backdrop
              render={
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReducedMotion ? 0.08 : 0.16 }}
                  className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] dark:bg-black/60"
                />
              }
            />

            <BaseDialog.Popup
              initialFocus={inputRef}
              render={
                <motion.div
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.94, y: -14 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1, y: 0 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.96, y: -8 }
                  }
                  transition={
                    prefersReducedMotion ? { duration: 0.1 } : PALETTE_SPRING
                  }
                  className={cn(
                    "fixed top-[max(0.75rem,8dvh)] left-1/2 z-50 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1rem)] max-w-lg -translate-x-1/2 flex-col overflow-hidden rounded-xl border border-line bg-bg text-fg shadow-[var(--shadow-tactile-raised)] outline-none sm:w-[calc(100vw-2rem)]",
                    className,
                  )}
                />
              }
            >
              <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>

              {/* Search row — NO border box or blue outline on the input; caret + dashed divider only */}
              <div className="flex shrink-0 items-center gap-2.5 border-b border-dashed border-line px-4">
                <Search className="size-4 shrink-0 text-muted" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="makeui-command-list"
                  aria-autocomplete="list"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setSelectedIndex(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setSelectedIndex((prev) =>
                        flatItems.length === 0 ? 0 : (prev + 1) % flatItems.length,
                      );
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setSelectedIndex((prev) =>
                        flatItems.length === 0
                          ? 0
                          : (prev - 1 + flatItems.length) % flatItems.length,
                      );
                    } else if (e.key === "Enter" && safeSelectedIndex >= 0) {
                      const target = flatItems[safeSelectedIndex];
                      if (target) {
                        e.preventDefault();
                        runItem(target);
                      }
                    }
                  }}
                  placeholder={placeholder}
                  className={cn(
                    "w-full min-w-0 appearance-none border-0 bg-transparent text-base text-fg placeholder:text-muted outline-none shadow-none focus:outline-none focus:shadow-none focus-visible:outline-none focus-visible:shadow-none sm:text-sm",
                    isCompact ? "h-11" : "h-12",
                  )}
                />
                <kbd className="hidden shrink-0 items-center rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted ring-1 ring-line sm:inline-flex">
                  ESC
                </kbd>
              </div>

              {/* Item list — text and key hints only (no icon boxes) */}
              <div
                id="makeui-command-list"
                role="listbox"
                aria-label={title}
                className={cn(
                  "min-h-0 flex-1 overflow-y-auto overscroll-contain p-2",
                  isCompact ? "max-h-64" : "max-h-[min(20rem,55dvh)]",
                )}
              >
                {filteredGroups.length === 0 ? (
                  <p className="py-10 text-center text-sm text-muted">
                    {emptyText}
                  </p>
                ) : (
                  (() => {
                    let runningIdx = -1;
                    return filteredGroups.map((group) => (
                      <div key={group.heading} className="mb-1.5 last:mb-0">
                        <div className="px-2.5 py-1.5 font-mono text-[10px] font-medium tracking-wider text-muted uppercase">
                          {group.heading}
                        </div>
                        {group.items.map((item) => {
                          const myIdx = item.disabled ? -1 : ++runningIdx;
                          const active = myIdx === safeSelectedIndex;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              role="option"
                              aria-selected={active}
                              disabled={item.disabled}
                              onMouseMove={() => {
                                if (!item.disabled && myIdx !== safeSelectedIndex) {
                                  setSelectedIndex(myIdx);
                                }
                              }}
                              onClick={() => runItem(item)}
                              className={cn(
                                "flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-3 text-left text-sm text-body outline-none transition-colors sm:min-h-0",
                                isCompact ? "py-1.5" : "py-2",
                                active &&
                                  "bg-surface text-fg ring-1 ring-line shadow-[var(--shadow-tactile-surface)]",
                                item.disabled && "pointer-events-none opacity-45",
                              )}
                            >
                              <div className="min-w-0">
                                <div className="truncate font-medium text-fg">
                                  {item.label}
                                </div>
                                {item.description ? (
                                  <div className="truncate text-xs text-muted">
                                    {item.description}
                                  </div>
                                ) : null}
                              </div>

                              {item.shortcut && item.shortcut.length > 0 ? (
                                <span
                                  aria-hidden="true"
                                  className="hidden shrink-0 items-center gap-1 sm:flex"
                                >
                                  {item.shortcut.map((key) => (
                                    <kbd
                                      key={key}
                                      className="inline-flex min-w-5 items-center justify-center rounded-sm bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted ring-1 ring-line"
                                    >
                                      {key}
                                    </kbd>
                                  ))}
                                </span>
                              ) : null}
                            </button>
                          );
                        })}
                      </div>
                    ));
                  })()
                )}
              </div>

              <div className="flex shrink-0 items-center justify-between border-t border-dashed border-line bg-surface/60 px-3.5 py-2 text-[11px] text-muted">
                <span className="flex items-center gap-2">
                  <span>Navigate ↑↓</span>
                  <span>Select ↵</span>
                </span>
                <span className="font-mono">Press {hotkey} to open</span>
              </div>
            </BaseDialog.Popup>
          </BaseDialog.Portal>
        ) : null}
      </AnimatePresence>
    </BaseDialog.Root>
  );
}
