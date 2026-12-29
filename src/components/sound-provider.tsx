"use client";

import * as React from "react";
import { bind, setEnabled, unlock } from "cuelume";
import { SpeakerHighIcon, SpeakerSlashIcon } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

const SOUND_KEY = "makeui-sound";
const SOUND_EVENT = "makeui-sound-change";

function subscribeSound(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(SOUND_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(SOUND_EVENT, onChange);
  };
}

function getSoundSnapshot(): boolean {
  try {
    return localStorage.getItem(SOUND_KEY) === "on";
  } catch {
    return false;
  }
}

export function useSound() {
  const enabled = React.useSyncExternalStore(
    subscribeSound,
    getSoundSnapshot,
    () => false,
  );

  const toggle = React.useCallback(() => {
    const next = !getSoundSnapshot();
    setEnabled(next);
    if (next) {
      void unlock();
    }
    try {
      localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      /* storage unavailable */
    }
    window.dispatchEvent(new Event(SOUND_EVENT));
  }, []);

  return { enabled, toggle };
}

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const enabled = React.useSyncExternalStore(
    subscribeSound,
    getSoundSnapshot,
    () => false,
  );

  React.useEffect(() => {
    setEnabled(enabled);
  }, [enabled]);

  React.useEffect(() => {
    const unbind = bind();
    return () => {
      if (typeof unbind === "function") unbind();
    };
  }, []);

  return <>{children}</>;
}

export function SoundToggle({ className }: { className?: string }) {
  const { enabled, toggle } = useSound();
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={enabled}
      aria-label={enabled ? "Turn sounds off" : "Turn sounds on"}
      title={enabled ? "Turn sounds off" : "Turn sounds on"}
      className={cn(
        "inline-flex size-9 cursor-pointer items-center justify-center rounded-lg text-body transition-colors hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:shadow-[var(--focus-ring)]",
        className,
      )}
    >
      {enabled ? (
        <SpeakerHighIcon weight="bold" className="size-4" aria-hidden="true" />
      ) : (
        <SpeakerSlashIcon weight="bold" className="size-4" aria-hidden="true" />
      )}
    </button>
  );
}
