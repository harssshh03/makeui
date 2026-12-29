"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

export interface KeycapKeyboardProps {
  /** Called with the name of the key, from the real keyboard or a click. */
  onPress?: (key: string) => void;
  /** Also listens to the real keyboard. Keys typed into a text field are left alone. */
  listen?: boolean;
  className?: string;
}

/* [code, label, width]. A plain key is 1 wide and every row adds up to 15. */
const ROWS: [code: string, label: string, width?: number][][] = [
  [["Backquote", "`"], ["Digit1", "1"], ["Digit2", "2"], ["Digit3", "3"], ["Digit4", "4"], ["Digit5", "5"], ["Digit6", "6"], ["Digit7", "7"], ["Digit8", "8"], ["Digit9", "9"], ["Digit0", "0"], ["Minus", "-"], ["Equal", "="], ["Backspace", "⌫", 2]],
  [["Tab", "tab", 1.5], ["KeyQ", "Q"], ["KeyW", "W"], ["KeyE", "E"], ["KeyR", "R"], ["KeyT", "T"], ["KeyY", "Y"], ["KeyU", "U"], ["KeyI", "I"], ["KeyO", "O"], ["KeyP", "P"], ["BracketLeft", "["], ["BracketRight", "]"], ["Backslash", "\\", 1.5]],
  [["CapsLock", "caps", 1.75], ["KeyA", "A"], ["KeyS", "S"], ["KeyD", "D"], ["KeyF", "F"], ["KeyG", "G"], ["KeyH", "H"], ["KeyJ", "J"], ["KeyK", "K"], ["KeyL", "L"], ["Semicolon", ";"], ["Quote", "'"], ["Enter", "enter", 2.25]],
  [["ShiftLeft", "shift", 2.25], ["KeyZ", "Z"], ["KeyX", "X"], ["KeyC", "C"], ["KeyV", "V"], ["KeyB", "B"], ["KeyN", "N"], ["KeyM", "M"], ["Comma", ","], ["Period", "."], ["Slash", "/"], ["ShiftRight", "shift", 2.75]],
  [["ControlLeft", "ctrl", 1.5], ["AltLeft", "alt", 1.25], ["MetaLeft", "⌘", 1.5], ["Space", "", 6.5], ["MetaRight", "⌘", 1.5], ["AltRight", "alt", 1.25], ["ControlRight", "ctrl", 1.5]],
];
const LABELS = new Map(ROWS.flat().map(([code, label]) => [code, code === "Space" ? "space" : label]));

/** Press a key on your desk and the same one goes down here. Clicking works too. */
export function KeycapKeyboard({ onPress, listen = true, className }: KeycapKeyboardProps) {
  const [down, setDown] = React.useState<ReadonlySet<string>>(new Set());
  const press = (code: string) => {
    setDown((all) => new Set(all).add(code));
    onPress?.(LABELS.get(code)!);
  };
  const lift = (code: string) =>
    setDown((all) => {
      const next = new Set(all);
      next.delete(code);
      return next;
    });
  const heard = React.useEffectEvent((e: KeyboardEvent) => {
    if (!LABELS.has(e.code)) return;
    if (e.type === "keyup") return lift(e.code);
    if (e.repeat || (e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
    press(e.code);
  });
  React.useEffect(() => {
    if (!listen) return;
    const on = (e: KeyboardEvent) => heard(e);
    const clear = () => setDown(new Set()); // Keys let go in another window are never heard.
    window.addEventListener("keydown", on);
    window.addEventListener("keyup", on);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", on);
      window.removeEventListener("keyup", on);
      window.removeEventListener("blur", clear);
    };
  }, [listen]);
  return (
    <div data-slot="keycap-keyboard" role="group" aria-label="Keyboard" className={cn("@container w-full max-w-lg rounded-[20px] bg-[color-mix(in_srgb,var(--fg)_9%,var(--bg))] p-2 select-none @md:p-2.5", className)}>
      <div className="flex flex-col gap-1 @md:gap-1.5">
        {ROWS.map((row, r) => (
          <div key={r} className="flex gap-1 @md:gap-1.5">
            {row.map(([code, label, width = 1]) => {
              const on = down.has(code);
              return (
                <button
                  key={code}
                  type="button"
                  tabIndex={-1}
                  aria-label={LABELS.get(code)}
                  onPointerDown={() => press(code)}
                  onPointerUp={() => lift(code)}
                  onPointerLeave={() => on && lift(code)}
                  onPointerCancel={() => lift(code)}
                  style={{ flex: `${width} 1 0` }}
                  className={cn(
                    "h-7 min-w-0 cursor-pointer touch-manipulation overflow-hidden rounded-md border-0 p-0 text-[10px] font-medium outline-none transition-[translate,box-shadow,background-color,color] ease-out @md:h-9 @md:rounded-lg @md:text-xs",
                    width > 1 && label.length > 1 && "text-[8px] @md:text-[11px]",
                    on
                      ? "translate-y-[3px] bg-brand text-white shadow-[0_0_0_0_transparent] duration-40"
                      : "bg-bg text-body shadow-[0_3px_0_0_color-mix(in_srgb,var(--fg)_20%,var(--bg))] duration-200",
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
