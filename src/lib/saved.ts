"use client";

import * as React from "react";

/* Saved pieces live in this browser only. Newest first. */
const KEY = "makeui-saved";
const EVENT = "makeui-saved-change";
const EMPTY: string[] = [];

let raw: string | null = null;
let parsed: string[] = EMPTY;

function read(): string[] {
  let next: string | null = null;
  try {
    next = localStorage.getItem(KEY);
  } catch {
    /* storage blocked */
  }
  if (next === raw) return parsed;
  raw = next;
  try {
    const list: unknown = next ? JSON.parse(next) : EMPTY;
    parsed = Array.isArray(list) ? list.filter((s): s is string => typeof s === "string") : EMPTY;
  } catch {
    parsed = EMPTY;
  }
  return parsed;
}

function write(next: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useSaved() {
  const saved = React.useSyncExternalStore(subscribe, read, () => EMPTY);
  const setSaved = React.useCallback((slug: string, on: boolean) => {
    const rest = read().filter((s) => s !== slug);
    write(on ? [slug, ...rest] : rest);
  }, []);
  return { saved, setSaved, restore: write };
}
