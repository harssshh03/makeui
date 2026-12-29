"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { CaretUpDownIcon, CheckIcon, PlusIcon } from "@phosphor-icons/react";

import { popup, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface Team {
  id: string;
  name: string;
  /** Plan or number of people. */
  note?: string;
}

export interface TeamSwitcherProps {
  teams: Team[];
  value: string;
  onValueChange: (id: string) => void;
  onCreate?: () => void;
  className?: string;
}

const HUES = ["bg-[#6c70f1]", "bg-[#0d9b7a]", "bg-[#d9622b]", "bg-[#c2477f]"];

function Badge({ name, className }: { name: string; className?: string }) {
  const seed = [...name].reduce((n, c) => n + c.charCodeAt(0), 0);
  return (
    <span aria-hidden="true" className={cn("grid size-8 shrink-0 place-items-center rounded-[10px] text-[13px] font-semibold text-white", HUES[seed % HUES.length], className)}>
      {name[0]}
    </span>
  );
}

/** Hold Alt and press a number to jump straight to a team. */
export function TeamSwitcher({ teams, value, onValueChange, onCreate, className }: TeamSwitcherProps) {
  const team = teams.find((t) => t.id === value) ?? teams[0];
  React.useEffect(() => {
    const jump = (e: KeyboardEvent) => {
      const next = e.altKey && !e.ctrlKey && /^Digit[1-9]$/.test(e.code) ? teams[Number(e.code.slice(5)) - 1] : undefined;
      if (!next) return;
      e.preventDefault();
      onValueChange(next.id);
    };
    window.addEventListener("keydown", jump);
    return () => window.removeEventListener("keydown", jump);
  }, [onValueChange, teams]);

  return (
    <BaseMenu.Root>
      <BaseMenu.Trigger
        data-slot="team-switcher"
        aria-label={`Team: ${team?.name}`}
        className={cn(
          "flex h-14 w-full max-w-64 cursor-pointer items-center gap-3 rounded-2xl border-0 bg-bg px-3 text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)] outline-none transition-[scale] duration-150 focus-visible:shadow-[var(--focus-ring)] active:scale-[0.985] motion-reduce:active:scale-100",
          className,
        )}
      >
        <Swap id={team?.id ?? ""}>
          <Badge name={team?.name ?? "?"} />
        </Swap>
        <span className="flex min-w-0 flex-1 flex-col leading-tight">
          <span className="truncate font-medium">{team?.name}</span>
          <span className="truncate text-xs text-muted-foreground">{team?.note}</span>
        </span>
        <CaretUpDownIcon weight="bold" className="size-4 text-muted-foreground" />
      </BaseMenu.Trigger>
      <BaseMenu.Portal>
        <BaseMenu.Positioner sideOffset={8} align="start" className="z-50 outline-none">
          <BaseMenu.Popup className={cn(popup, "w-[max(var(--anchor-width),15rem)]")}>
            <BaseMenu.RadioGroup value={value} onValueChange={(id) => onValueChange(String(id))}>
              {teams.map((t, i) => (
                <BaseMenu.RadioItem key={t.id} value={t.id} closeOnClick className="flex h-11 cursor-pointer items-center gap-3 rounded-xl px-2 outline-none select-none data-highlighted:bg-accent">
                  <Badge name={t.name} className="size-7 rounded-lg text-xs" />
                  <span className="flex-1 truncate font-medium">{t.name}</span>
                  {t.id === value ? <CheckIcon weight="bold" className="size-4 text-brand" /> : <kbd className="font-sans text-xs text-muted-foreground">Alt {i + 1}</kbd>}
                </BaseMenu.RadioItem>
              ))}
            </BaseMenu.RadioGroup>
            {onCreate ? (
              <>
                <BaseMenu.Separator className="mx-2 my-1.5 h-px bg-line" />
                <BaseMenu.Item onClick={onCreate} className="flex h-10 cursor-pointer items-center gap-3 rounded-xl px-2 outline-none select-none data-highlighted:bg-accent">
                  <span className="grid size-7 place-items-center rounded-lg bg-accent">
                    <PlusIcon weight="bold" className="size-3.5" />
                  </span>
                  New team
                </BaseMenu.Item>
              </>
            ) : null}
          </BaseMenu.Popup>
        </BaseMenu.Positioner>
      </BaseMenu.Portal>
    </BaseMenu.Root>
  );
}
