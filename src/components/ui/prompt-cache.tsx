"use client";

import { Reorder, useDragControls } from "motion/react";
import { DotsSixVerticalIcon } from "@phosphor-icons/react";

import { Panel, Swap, useSettle } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PromptBlock {
  id: string;
  label: string;
  tokens: number;
  /** Different every time it is sent. */
  changes?: boolean;
}

export interface PromptCacheProps {
  /** In the order they are sent. */
  blocks: PromptBlock[];
  /** Called with the new order. */
  onBlocksChange: (blocks: PromptBlock[]) => void;
  /** What a cached token costs, as a part of the full price. */
  cachedPrice?: number;
  className?: string;
}

const short = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n < 10000 ? 1 : 0)}k` : String(n));

function Block({ block, cached, first, onMove }: { block: PromptBlock; cached: boolean; first: boolean; onMove: (by: number) => void }) {
  const spring = useSettle();
  const drag = useDragControls();
  return (
    <Reorder.Item
      value={block}
      dragListener={false}
      dragControls={drag}
      transition={spring}
      style={{ minHeight: Math.min(92, 44 + block.tokens / 260) }}
      whileDrag={{ scale: 1.02, zIndex: 10 }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        drag.start(e);
      }}
      className={cn("relative flex cursor-grab touch-none items-center gap-3 rounded-2xl px-3.5 transition-colors duration-200 select-none active:cursor-grabbing", cached ? "bg-[color-mix(in_srgb,var(--brand)_18%,var(--bg))]" : "bg-[color-mix(in_srgb,var(--fg)_6%,var(--bg))]")}
    >
      <span className="min-w-0 flex-1 leading-snug">
        <span className="block truncate font-medium">{block.label}</span>
        <span className="block text-[13px] text-body">{cached ? "Kept from last time" : block.changes ? "New every time" : first ? "Read again" : "Read again, because of the block above"}</span>
      </span>
      <span className="text-[13px] text-body tabular-nums">{short(block.tokens)}</span>
      <button
        type="button"
        aria-label={`Move ${block.label} with the arrow keys`}
        onPointerDown={(e) => drag.start(e)}
        onKeyDown={(e) => {
          const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
          if (!by) return;
          e.preventDefault();
          onMove(by);
        }}
        className="-mr-1.5 grid size-8 cursor-grab touch-none place-items-center rounded-lg border-0 bg-transparent p-0 text-muted-foreground outline-none focus-visible:bg-brand/20 focus-visible:text-fg"
      >
        <DotsSixVerticalIcon weight="bold" className="size-4" />
      </button>
    </Reorder.Item>
  );
}

/** Only the start of a prompt can be kept. Everything after the first thing that changes is paid for again. */
export function PromptCache({ blocks, onBlocksChange, cachedPrice = 0.1, className }: PromptCacheProps) {
  const turn = blocks.findIndex((b) => b.changes);
  const kept = turn < 0 ? blocks.length : turn;
  const total = blocks.reduce((sum, b) => sum + b.tokens, 0) || 1;
  const paid = blocks.reduce((sum, b, i) => sum + b.tokens * (i < kept ? cachedPrice : 1), 0);
  const share = Math.round((paid / total) * 100);
  return (
    <Panel data-slot="prompt-cache" className={cn("max-w-sm p-2.5", className)}>
      <div className="px-2.5 pt-1.5 pb-3">
        <h3 role="status" className="m-0 text-2xl leading-tight font-semibold tracking-[-0.03em] tabular-nums">
          You pay for <Swap id={share}>{share}%</Swap>
        </h3>
        <p className="m-0 mt-0.5 text-[13px] text-muted-foreground">{share > 60 ? "Move what changes to the bottom" : "What never changes is on top. Good"}</p>
      </div>
      <Reorder.Group axis="y" values={blocks} onReorder={onBlocksChange} className="m-0 flex list-none flex-col gap-1.5 p-0">
        {blocks.map((b, i) => (
          <Block
            key={b.id}
            block={b}
            cached={i < kept}
            first={i === 0}
            onMove={(by) => {
              const to = i + by;
              if (to < 0 || to >= blocks.length) return;
              const next = [...blocks];
              next.splice(to, 0, ...next.splice(i, 1));
              onBlocksChange(next);
            }}
          />
        ))}
      </Reorder.Group>
    </Panel>
  );
}
