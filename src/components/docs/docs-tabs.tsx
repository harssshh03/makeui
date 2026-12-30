"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import {
  ArrowCounterClockwiseIcon,
  ArrowsInSimpleIcon,
  ArrowsOutSimpleIcon,
} from "@phosphor-icons/react";

import { CodeBlock } from "@/components/docs/code-block";
import { ComponentPreview } from "@/components/docs/component-preview";
import { ThemeToggle } from "@/components/theme-toggle";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { cn } from "@/lib/utils";

const toolClass =
  "group/tool inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-transparent px-2.5 text-[13px] font-medium text-body outline-none transition-[background-color,color,scale] hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)] active:scale-95 motion-reduce:active:scale-100";

export function DocsTabs({
  slug,
  name,
  screen = false,
  source,
  highlightedHtml,
  filename,
}: {
  slug: string;
  name: string;
  /** Screens fill the whole view, with no margin around them. */
  screen?: boolean;
  source: string;
  highlightedHtml?: string;
  filename: string;
}) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  const [full, setFull] = React.useState(false);
  const [run, setRun] = React.useState(0);
  const [spin, setSpin] = React.useState(0);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key.toLowerCase() !== "f" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
      if (el.isContentEditable || el.closest("input, textarea, select")) return;
      if (!full && el.closest("[role=dialog]")) return;
      setFull(!full);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const restart = (
    <button
      type="button"
      onClick={() => {
        setRun((n) => n + 1);
        setSpin((n) => n - 360);
      }}
      aria-label="Restart the demo"
      title="Restart the demo"
      className={cn(toolClass, "px-0")}
    >
      <ArrowCounterClockwiseIcon weight="bold"
        className="size-4 transition-[transform,rotate] duration-500 group-hover/tool:-rotate-30 motion-reduce:transition-none"
        style={{ transform: `rotate(${spin}deg)` }}
        aria-hidden="true"
      />
    </button>
  );

  return (
    <Dialog.Root open={full} onOpenChange={setFull}>
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <SegmentedControl
            label="Show"
            value={tab}
            onValueChange={setTab}
            options={[
              { value: "preview", label: "Preview" },
              { value: "code", label: "Code" },
            ]}
          />
          {tab === "preview" ? (
            <div className="flex items-center">
              {restart}
              <Dialog.Trigger className={toolClass} title="Full view (F)">
                <ArrowsOutSimpleIcon weight="bold" className="size-4 transition-transform duration-200 ease-out group-hover/tool:scale-120 motion-reduce:transition-none" aria-hidden="true" />
                <span className="hidden sm:inline">Full view</span>
              </Dialog.Trigger>
            </div>
          ) : null}
        </div>
        {tab === "preview" ? (
          <div
            id="preview-stage"
            className={cn(
              "flex min-h-[26rem] w-full items-center justify-center rounded-3xl bg-tray",
              screen ? "p-2 sm:p-3" : "p-2.5 sm:p-10",
            )}
          >
            {/* Only one copy runs at a time, so shortcuts and shared animations never clash. */}
            {full ? null : screen ? (
              <div className="h-[44rem] w-full overflow-hidden rounded-[18px] bg-ground shadow-[var(--shadow-tactile-surface)]">
                <ComponentPreview key={run} slug={slug} />
              </div>
            ) : (
              <ComponentPreview key={run} slug={slug} />
            )}
          </div>
        ) : (
          <CodeBlock code={source} filename={filename} highlightedHtml={highlightedHtml} />
        )}
      </div>

      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 z-50 flex flex-col bg-tray text-fg outline-none transition-[opacity,scale] duration-250 ease-[cubic-bezier(.23,1,.32,1)] focus-visible:shadow-none data-[ending-style]:scale-[0.985] data-[ending-style]:opacity-0 data-[starting-style]:scale-[0.97] data-[starting-style]:opacity-0 motion-reduce:transition-none">
          <div className="flex h-14 shrink-0 items-center justify-between gap-4 bg-ground px-3 sm:px-5">
            <Dialog.Title className="m-0 truncate text-sm font-medium">{name}</Dialog.Title>
            <div className="flex items-center">
              {restart}
              <ThemeToggle />
              <Dialog.Close className={toolClass}>
                <ArrowsInSimpleIcon weight="bold" className="size-4 transition-transform duration-200 ease-out group-hover/tool:scale-85 motion-reduce:transition-none" aria-hidden="true" />
                Close
                <kbd className="hidden rounded-sm bg-accent px-1.5 py-0.5 font-mono text-[11px] text-muted sm:inline">
                  Esc
                </kbd>
              </Dialog.Close>
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-auto">
            <div
              className={cn(
                "flex min-h-full items-center justify-center",
                screen ? "items-stretch" : "p-2.5 sm:p-12",
              )}
            >
              {screen ? (
                <div className="h-[calc(100dvh-3.5rem)] w-full bg-ground">
                  <ComponentPreview key={run} slug={slug} />
                </div>
              ) : (
                <ComponentPreview key={run} slug={slug} />
              )}
            </div>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
