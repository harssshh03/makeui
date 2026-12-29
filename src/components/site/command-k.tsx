"use client";

import * as React from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { AnimatePresence, motion } from "motion/react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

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
  /** Open from the trigger only. */
  disableHotkeys?: boolean;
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

/** 0 means no match. Names beat descriptions, and loose letter matches come last. */
function score(item: CommandKItem, query: string): number {
  const q = query.toLowerCase().trim();
  if (!q) return 1;
  const label = item.label.toLowerCase();
  if (label.startsWith(q)) return 5;
  if (label.includes(q)) return 4;
  const rest = [item.description ?? "", ...(item.keywords ?? [])].join(" ").toLowerCase();
  if (q.split(/\s+/).every((word) => `${label} ${rest}`.includes(word))) return 3;
  let i = 0;
  for (const ch of label) if (ch === q[i]) i += 1;
  return i === q.length ? 2 : 0;
}

export function CommandK({
  open: controlledOpen,
  onOpenChange,
  groups,
  placeholder = "Search commands, components, or actions...",
  emptyText = "No matching commands found.",
  hotkey = "/",
  disableHotkeys = false,
  variant = "default",
  trigger,
  title = "Command palette",
  className,
}: CommandKProps) {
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
    if (disableHotkeys) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // Another palette on the page already handled this key.
      if (event.defaultPrevented) return;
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
  }, [disableHotkeys, hotkey, open, setOpen]);

  const filteredGroups = React.useMemo(
    () =>
      groups
        .map((g) => {
          const ranked = g.items
            .map((item) => ({ item, points: score(item, search) }))
            .filter((r) => r.points > 0)
            .sort((a, b) => b.points - a.points);
          return {
            heading: g.heading,
            items: ranked.map((r) => r.item),
            best: ranked[0]?.points ?? 0,
          };
        })
        .filter((g) => g.items.length > 0)
        .sort((a, b) => b.best - a.best),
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
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.1 }}
                  className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] dark:bg-black/60"
                />
              }
            />

            <BaseDialog.Popup
              initialFocus={inputRef}
              render={
                <motion.div
                  // Opens at once: people call this up many times a day, from the keyboard.
                  initial={false}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.1 }}
                  className={cn(
                    "fixed top-[max(0.75rem,8dvh)] left-1/2 z-50 flex max-h-[calc(100dvh-1.5rem)] w-[calc(100vw-1rem)] max-w-lg -translate-x-1/2 flex-col overflow-hidden rounded-xl bg-bg text-fg shadow-[var(--shadow-tactile-raised)] outline-none sm:w-[calc(100vw-2rem)]",
                    className,
                  )}
                />
              }
            >
              <BaseDialog.Title className="sr-only">{title}</BaseDialog.Title>

              {/* Search row — NO border box or blue outline on the input; caret + dashed divider only */}
              <div className="flex shrink-0 items-center gap-2.5 border-b border-line px-4">
                <MagnifyingGlassIcon weight="bold" className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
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
                    "w-full min-w-0 appearance-none border-0 bg-transparent text-base text-fg placeholder:text-muted-foreground outline-none shadow-none focus:outline-none focus:shadow-none focus-visible:outline-none focus-visible:shadow-none sm:text-sm",
                    isCompact ? "h-11" : "h-12",
                  )}
                />
                <kbd className="hidden shrink-0 items-center rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground sm:inline-flex">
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
                  <p className="py-10 text-center text-sm text-muted-foreground">
                    {emptyText}
                  </p>
                ) : (
                  (() => {
                    let runningIdx = -1;
                    return filteredGroups.map((group) => (
                      <div key={group.heading} className="mb-1.5 last:mb-0">
                        <div className="px-2.5 py-1.5 text-xs font-medium text-muted-foreground">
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
                                  "bg-surface text-fg shadow-[var(--shadow-tactile-surface)]",
                                item.disabled && "pointer-events-none opacity-45",
                              )}
                            >
                              <div className="min-w-0">
                                <div className="truncate font-medium text-fg">
                                  {item.label}
                                </div>
                                {item.description ? (
                                  <div className="truncate text-xs text-muted-foreground">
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
                                      className="inline-flex min-w-5 items-center justify-center rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground"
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

              <div className="flex shrink-0 items-center justify-between border-t border-line bg-surface/60 px-3.5 py-2 text-[11px] text-muted-foreground">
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
