"use client";

import * as React from "react";
import {
  Search,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CommandK, type CommandKGroup } from "@/components/ui/command-k";
import { Folder, type FolderTone } from "@/components/ui/folder";
import { FileUpload } from "@/components/ui/file-upload";
import { FoldingAccordion } from "@/components/ui/folding-accordion";
import { useTheme } from "@/components/theme-toggle";
import { useSound } from "@/components/sound-provider";

const FOLDING_ITEMS = [
  {
    value: "spring",
    title: "How does the 3D paper fold work?",
    subtitle: "Perspective hinge + dynamic crease shadow",
    content:
      "Each panel hinges from its top edge inside a 900px perspective container. As it opens, rotateX springs from -68° to 0° while a top crease gradient fades out to mimic unfolded card stock.",
  },
  {
    value: "a11y",
    title: "Is keyboard navigation built in?",
    subtitle: "Powered by Base UI Accordion primitives",
    content:
      "Use Tab to enter the header group, Arrow Up/Down or Home/End to move between triggers, and Enter or Space to unfold or collapse a panel. Screen readers announce expanded state automatically.",
  },
  {
    value: "motion",
    title: "What happens with prefers-reduced-motion?",
    subtitle: "Automatic instant fallback",
    content:
      "When the user enables reduced motion, the 3D rotation is removed and replaced with a crisp opacity/height transition so nothing spins or swings unexpectedly.",
  },
];

export function Batch1Demo() {
  const { dark, set: setDark } = useTheme();
  const { enabled: soundEnabled, toggle: toggleSound } = useSound();
  const [lastCommand, setLastCommand] = React.useState<string>(
    "Press ⌘K / Ctrl+K or click Open",
  );
  const [folderTone, setFolderTone] = React.useState<FolderTone>("blue");
  const [accordionVariant, setAccordionVariant] = React.useState<
    "paper" | "bordered" | "flat"
  >("paper");
  const [simulateError, setSimulateError] = React.useState(false);

  const commandGroups: CommandKGroup[] = React.useMemo(
    () => [
      {
        heading: "Components",
        items: [
          {
            id: "cmd-button",
            label: "Button",
            description: "Layered shadows with loading & success states",
            
            shortcut: ["G", "B"],
            onSelect: () => setLastCommand("Jumped to Button"),
          },
          {
            id: "cmd-folder",
            label: "Folder",
            description: "3D hinged flap with fanning paper stack",
            
            shortcut: ["G", "F"],
            onSelect: () => {
              setLastCommand("Jumped to Folder");
              document
                .getElementById("demo-folder")
                ?.scrollIntoView({ behavior: "smooth" });
            },
          },
          {
            id: "cmd-upload",
            label: "File upload",
            description: "Drag & drop queue with previews and retries",
            
            shortcut: ["G", "U"],
            onSelect: () => {
              setLastCommand("Jumped to File upload");
              document
                .getElementById("demo-upload")
                ?.scrollIntoView({ behavior: "smooth" });
            },
          },
          {
            id: "cmd-accordion",
            label: "Folding accordion",
            description: "3D paper-fold panels with crease shading",
            
            shortcut: ["G", "A"],
            onSelect: () => {
              setLastCommand("Jumped to Folding accordion");
              document
                .getElementById("demo-accordion")
                ?.scrollIntoView({ behavior: "smooth" });
            },
          },
        ],
      },
      {
        heading: "Preferences",
        items: [
          {
            id: "cmd-theme",
            label: dark ? "Switch to light mode" : "Switch to dark mode",
            description: "Toggle the .dark class on <html>",
            
            shortcut: ["T"],
            onSelect: () => {
              setDark(!dark);
              setLastCommand(`Switched to ${dark ? "light" : "dark"} mode`);
            },
          },
          {
            id: "cmd-sound",
            label: soundEnabled ? "Mute UI sounds" : "Enable UI sounds",
            description: "Control cuelume synthesized feedback",
            
            shortcut: ["M"],
            onSelect: () => {
              toggleSound();
              setLastCommand(
                soundEnabled ? "Muted UI sounds" : "Enabled UI sounds",
              );
            },
          },
          {
            id: "cmd-copy",
            label: "Copy registry URL",
            description: "shadcn-compatible source install path",
            
            shortcut: ["⌘", "C"],
            onSelect: () => setLastCommand("Copied registry placeholder URL"),
          },
        ],
      },
    ],
    [dark, setDark, soundEnabled, toggleSound],
  );

  const handleUpload = React.useCallback(
    async (_file: File, onProgress: (pct: number) => void) => {
      let pct = 0;
      while (pct < 100) {
        await new Promise((r) => setTimeout(r, 90));
        pct = Math.min(100, pct + 22);
        onProgress(pct);
        if (simulateError && pct >= 44) {
          throw new Error("Simulated network interruption. Click retry.");
        }
      }
    },
    [simulateError],
  );

  return (
    <div className="divide-y divide-dashed divide-line">
      {/* 1. Command K */}
      <div id="demo-command-k" className="px-6 py-10">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-fg">
              1 · Command K
            </h2>
            <p className="mt-1 text-xs text-muted">
              Fuzzy search, grouped actions, keyboard shortcuts, and spring
              modal choreography.
            </p>
          </div>
          <span className="font-mono text-xs text-muted">{lastCommand}</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <CommandK
            groups={commandGroups}
            trigger={
              <Button variant="outline" data-cuelume-tap="">
                <Search className="size-3.5 text-muted" aria-hidden="true" />
                Open Command K
                <kbd className="ml-1.5 rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted ring-1 ring-line">
                  ⌘K
                </kbd>
              </Button>
            }
          />
          <span className="text-xs text-muted">
            Try typing <code className="font-mono text-fg">dark</code>,{" "}
            <code className="font-mono text-fg">fold</code>, or{" "}
            <code className="font-mono text-fg">sound</code>.
          </span>
        </div>
      </div>

      {/* 2. Folder */}
      <div id="demo-folder" className="px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-fg">
              2 · Folder
            </h2>
            <p className="mt-1 text-xs text-muted">
              Hover or click/press Enter to tilt the front flap and fan out the
              paper stack.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {(["blue", "graphite", "amber", "emerald"] as const).map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => setFolderTone(tone)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ring-1 ${
                  folderTone === tone
                    ? "bg-fg text-bg ring-fg"
                    : "bg-surface text-body ring-line hover:text-fg"
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-end justify-around gap-8 rounded-xl border border-dashed border-line bg-surface/40 px-6 pt-12 pb-8">
          <Folder
            size="sm"
            tone={folderTone}
            label="Drafts"
            count={4}
            papers={[
              { id: "d1", label: "notes.md" },
              { id: "d2", label: "idea.txt" },
              { id: "d3", label: "todo.md" },
            ]}
          />
          <Folder
            size="default"
            tone={folderTone}
            label="Design System"
            count={17}
            papers={[
              { id: "s1", label: "tokens.css" },
              { id: "s2", label: "button.tsx" },
              { id: "s3", label: "frame.tsx" },
            ]}
          />
          <Folder
            size="lg"
            tone="graphite"
            label="Brand Kit"
            count={9}
            papers={[
              { id: "b1", label: "mark.svg" },
              { id: "b2", label: "og.png" },
              { id: "b3", label: "icons.tsx" },
            ]}
          />
        </div>
      </div>

      {/* 3. File Upload */}
      <div id="demo-upload" className="px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-fg">
              3 · File upload
            </h2>
            <p className="mt-1 text-xs text-muted">
              Drag &amp; drop, image previews, live progress bars, validation
              shake, and retry. UI-only via <code className="font-mono">onUpload</code>.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-body select-none">
            <input
              type="checkbox"
              checked={simulateError}
              onChange={(e) => setSimulateError(e.target.checked)}
              className="size-3.5 accent-blue-600"
            />
            Simulate upload error
          </label>
        </div>

        <FileUpload
          onUpload={handleUpload}
          maxSizeBytes={2 * 1024 * 1024}
          maxFiles={4}
        />
      </div>

      {/* 4. Folding Accordion */}
      <div id="demo-accordion" className="px-6 py-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold tracking-tight text-fg">
              4 · Folding accordion
            </h2>
            <p className="mt-1 text-xs text-muted">
              3D paper-fold hinge with dynamic crease shading and Base UI keyboard
              support.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {(["paper", "bordered", "flat"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAccordionVariant(v)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors ring-1 ${
                  accordionVariant === v
                    ? "bg-fg text-bg ring-fg"
                    : "bg-surface text-body ring-line hover:text-fg"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <FoldingAccordion
          items={FOLDING_ITEMS}
          variant={accordionVariant}
          defaultValue="spring"
        />
      </div>
    </div>
  );
}
