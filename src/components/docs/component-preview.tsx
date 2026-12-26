"use client";

import * as React from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bell,
  Bold,
  Check,
  Home,
  Inbox,
  Italic,
  Layers,
  Lock,
  Plus,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Underline,
  UserPlus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { CommandK } from "@/components/ui/command-k";
import { Folder, type FolderTone } from "@/components/ui/folder";
import { FileUpload } from "@/components/ui/file-upload";
import { FoldingAccordion } from "@/components/ui/folding-accordion";
import { SideNav } from "@/components/ui/side-nav";
import { Navbar } from "@/components/ui/navbar";
import { DEFAULT_BRAND_DOCK_ITEMS, Dock } from "@/components/ui/dock";
import { PullCordThemeToggle } from "@/components/ui/pull-cord-theme-toggle";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { MorphDialog } from "@/components/ui/dialog";
import {
  GlidingTooltip,
  SharedTooltipProvider,
} from "@/components/ui/tooltip";
import { PromptBox } from "@/components/ui/prompt-box";
import { SkeletonCard, SkeletonList } from "@/components/ui/skeleton";
import { OtpInput } from "@/components/ui/otp-input";
import { PasswordInput } from "@/components/ui/password-input";
import { EmojiReaction } from "@/components/ui/emoji-reaction";
import { ProgressBar } from "@/components/ui/progress-bar";
import { DocumentExtract } from "@/components/ui/document-extract";
import { ContributionGraph } from "@/components/ui/contribution-graph";
import { CommitGraph } from "@/components/ui/commit-graph";
import { ExpandableCard } from "@/components/ui/expandable-card";
import { ShoppingCartGrid } from "@/components/ui/shopping-cart-grid";
import { DataPipeline } from "@/components/ui/data-pipeline";
import { LiveVisitorMap } from "@/components/ui/live-visitor-map";
import type { Contribution } from "@/lib/github";
import { MakeUILogo } from "@/components/brand/logo";

const SAMPLE_CONTRIBUTIONS: Contribution[] = (() => {
  const out: Contribution[] = [];
  const start = new Date("2025-12-21T00:00:00Z");
  for (let i = 0; i < 365; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    const seed = (i * 37 + 13) % 19;
    const count = seed < 5 ? 0 : seed < 10 ? (seed % 3) + 1 : seed < 15 ? (seed % 6) + 4 : (seed % 8) + 9;
    const level = (count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4) as 0 | 1 | 2 | 3 | 4;
    out.push({ date: d.toISOString().slice(0, 10), count, level });
  }
  return out;
})();

export function ComponentPreview({ slug }: { slug: string }) {
  const [btnState, setBtnState] = React.useState<"idle" | "loading" | "success">("idle");
  const [lastCmd, setLastCmd] = React.useState("Press / or click the search bar");
  const [folderTone, setFolderTone] = React.useState<FolderTone>("blue");
  const [simulateError, setSimulateError] = React.useState(false);
  const [accordionVariant, setAccordionVariant] = React.useState<"paper" | "bordered" | "flat">("paper");
  const [navId, setNavId] = React.useState("overview");
  const [scrolledPreview, setScrolledPreview] = React.useState(false);
  const [dockActive, setDockActive] = React.useState("home");
  const [inviteEmail, setInviteEmail] = React.useState("alex@makeui.dev");
  const [projectName, setProjectName] = React.useState("makeui-web");
  const [otp, setOtp] = React.useState("");
  const [otpStatus, setOtpStatus] = React.useState<"idle" | "error" | "ok">("idle");
  const [shakeKey, setShakeKey] = React.useState(0);
  const [progress, setProgress] = React.useState(64);
  const [generating, setGenerating] = React.useState(false);
  const [messages, setMessages] = React.useState<{ role: string; text: string }[]>([
    { role: "system", text: "Try typing a message, attaching a file, or switching models." },
  ]);
  const [skeletonLoaded, setSkeletonLoaded] = React.useState(false);
  const [contribMode, setContribMode] = React.useState<"data" | "loading" | "empty">("data");

  switch (slug) {
    case "button":
      return (
        <div className="w-full max-w-lg rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)] space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-dashed border-line pb-4">
            <div>
              <h3 className="text-sm font-semibold text-fg">Release v2.4.0</h3>
              <p className="mt-0.5 text-xs text-muted">Ready to publish to production edge nodes.</p>
            </div>
            <span className="rounded-sm bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
              ready
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              loading={btnState === "loading"}
              success={btnState === "success"}
              loadingText="Deploying..."
              successText="Deployed"
              onClick={() => {
                if (btnState !== "idle") return;
                setBtnState("loading");
                setTimeout(() => {
                  setBtnState("success");
                  setTimeout(() => setBtnState("idle"), 1400);
                }, 900);
              }}
            >
              Deploy release
            </Button>
            <Button variant="muted">Preview</Button>
            <Button variant="outline">Copy URL</Button>
            <Button variant="ghost" size="sm">Logs</Button>
            <Button variant="outline" size="icon" aria-label="Add tag">
              <Plus className="size-4" />
            </Button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-line pt-4">
            <span className="text-xs text-muted">Sizes: sm / default / icon</span>
            <div className="flex items-center gap-2">
              <Button size="sm">Small</Button>
              <Button size="sm" variant="muted" disabled>Disabled</Button>
            </div>
          </div>
        </div>
      );

    case "command-k":
      return (
        <div className="w-full max-w-lg rounded-2xl border border-line bg-bg p-5 shadow-[var(--shadow-tactile-surface)] space-y-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-fg">Editor quick bar</span>
            <span className="font-mono text-[11px] text-muted">{lastCmd}</span>
          </div>
          <CommandK
            groups={[
              {
                heading: "Navigation",
                items: [
                  { id: "a1", label: "New component", description: "Scaffold file + docs entry", shortcut: ["N"], onSelect: () => setLastCmd("Created component") },
                  { id: "a2", label: "Search docs", description: "Jump to any prop table", shortcut: ["⌘", "K"], onSelect: () => setLastCmd("Opened docs search") },
                  { id: "a3", label: "Open registry", description: "Inspect public/r/*.json", shortcut: ["G", "R"], onSelect: () => setLastCmd("Opened registry") },
                ],
              },
              {
                heading: "Actions",
                items: [
                  { id: "a4", label: "Share workspace", shortcut: ["S"], onSelect: () => setLastCmd("Copied share link") },
                  { id: "a5", label: "Delete draft", shortcut: ["⌫"], onSelect: () => setLastCmd("Moved draft to trash") },
                ],
              },
            ]}
            trigger={
              <button
                type="button"
                className="flex h-11 w-full cursor-pointer items-center justify-between rounded-xl border border-line bg-surface/70 px-3.5 text-sm text-muted shadow-[var(--shadow-tactile-surface)] transition-colors hover:bg-surface hover:text-fg"
              >
                <span className="inline-flex items-center gap-2">
                  <Search className="size-4" aria-hidden="true" />
                  Search commands, files, or actions...
                </span>
                <kbd className="rounded-sm bg-bg px-1.5 py-0.5 font-mono text-[10px] font-medium text-muted ring-1 ring-line">
                  /
                </kbd>
              </button>
            }
          />
        </div>
      );

    case "folder":
      return (
        <div className="w-full max-w-xl space-y-6">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {(["blue", "graphite", "amber", "emerald"] as const).map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => setFolderTone(tone)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium capitalize ring-1 transition-colors ${
                  folderTone === tone
                    ? "bg-fg text-bg ring-fg"
                    : "bg-bg text-body ring-line hover:text-fg"
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end justify-around gap-8 rounded-2xl border border-dashed border-line bg-bg px-6 pt-12 pb-8 shadow-[var(--shadow-tactile-surface)]">
            <Folder size="sm" tone={folderTone} label="Drafts" count={4} papers={[{ id: "d1", label: "notes.md" }, { id: "d2", label: "todo.txt" }, { id: "d3", label: "spec.md" }]} />
            <Folder size="default" tone={folderTone} label="Components" count={25} />
            <Folder size="lg" tone="graphite" label="Brand Kit" count={9} papers={[{ id: "b1", label: "logo.svg" }, { id: "b2", label: "og.png" }, { id: "b3", label: "icons.tsx" }]} />
          </div>
        </div>
      );

    case "file-upload":
      return (
        <div className="w-full max-w-lg rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-fg">Upload assets</h3>
              <p className="text-xs text-muted">Drag images or docs to preview progress and retries.</p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-body select-none">
              <input
                type="checkbox"
                checked={simulateError}
                onChange={(e) => setSimulateError(e.target.checked)}
                className="size-3.5 accent-blue-600"
              />
              Simulate error
            </label>
          </div>
          <FileUpload
            maxFiles={4}
            maxSizeBytes={2 * 1024 * 1024}
            onUpload={async (_file, onProgress) => {
              let pct = 0;
              while (pct < 100) {
                await new Promise((r) => setTimeout(r, 90));
                pct = Math.min(100, pct + 22);
                onProgress(pct);
                if (simulateError && pct >= 44) {
                  throw new Error("Network interrupted. Click retry.");
                }
              }
            }}
          />
        </div>
      );

    case "folding-accordion":
      return (
        <div className="w-full max-w-xl space-y-4">
          <div className="flex justify-center gap-1.5">
            {(["paper", "bordered", "flat"] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setAccordionVariant(v)}
                className={`cursor-pointer rounded-md px-3 py-1 text-xs font-medium capitalize ring-1 transition-colors ${
                  accordionVariant === v
                    ? "bg-fg text-bg ring-fg"
                    : "bg-bg text-body ring-line hover:text-fg"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
          <FoldingAccordion
            variant={accordionVariant}
            defaultValue="fold-1"
            items={[
              {
                value: "fold-1",
                title: "Tactile 3D paper hinge",
                subtitle: "rotateX + crease gradient",
                content:
                  "Panels unfold from their top crease using a damped spring so the motion feels crisp and physical.",
              },
              {
                value: "fold-2",
                title: "Keyboard accessible",
                subtitle: "Base UI Accordion primitives",
                content:
                  "Arrow Up/Down, Home/End, Enter, and Space all work cleanly with zero extra wiring.",
              },
              {
                value: "fold-3",
                title: "Reduced motion safe",
                subtitle: "Respects prefers-reduced-motion",
                content:
                  "Automatically switches to a clean opacity and height transition when the OS requests reduced motion.",
              },
            ]}
          />
        </div>
      );

    case "side-nav":
      return (
        <div className="flex w-full max-w-xl flex-col gap-4 rounded-2xl border border-line bg-surface/50 p-4 sm:flex-row">
          <SideNav
            activeId={navId}
            onSelect={setNavId}
            items={[
              { id: "overview", label: "Overview", icon: <Home className="size-4" /> },
              { id: "inbox", label: "Inbox", icon: <Inbox className="size-4" />, badge: 4 },
              { id: "layers", label: "Components", icon: <Layers className="size-4" />, badge: 25 },
              { id: "settings", label: "Settings", icon: <Settings className="size-4" /> },
            ]}
          />
          <div className="flex flex-1 flex-col justify-between rounded-xl border border-line bg-bg p-5 shadow-[var(--shadow-tactile-surface)]">
            <div>
              <span className="font-mono text-[10px] tracking-wider text-muted uppercase">
                Active view
              </span>
              <h3 className="mt-1 text-base font-semibold capitalize text-fg">
                {navId}
              </h3>
              <p className="mt-1.5 text-xs text-body">
                Notice the active pill sliding smoothly between rows with a shared Motion layout transition. Try collapsing the sidebar too.
              </p>
            </div>
            <div className="mt-4 h-12 rounded-lg border border-dashed border-line bg-surface/50" />
          </div>
        </div>
      );

    case "navbar":
      return (
        <div className="w-full max-w-2xl space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Toggle between top and scrolled floating states</span>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setScrolledPreview((v) => !v)}
            >
              {scrolledPreview ? "Top bar" : "Float pill"}
            </Button>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-surface/60 shadow-[var(--shadow-tactile-surface)]">
            <div className="p-3">
              <Navbar
                sticky={false}
                forceScrolled={scrolledPreview}
                brand={<MakeUILogo />}
                links={[
                  { label: "Components", href: "/components" },
                  { label: "Support", href: "https://buymeacoffee.com/harssh", external: true },
                ]}
                actions={<Button size="sm">Get Pro</Button>}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 p-4 pt-2">
              <div className="h-16 rounded-lg border border-dashed border-line bg-bg/80" />
              <div className="h-16 rounded-lg border border-dashed border-line bg-bg/80" />
              <div className="h-16 rounded-lg border border-dashed border-line bg-bg/80" />
            </div>
          </div>
        </div>
      );

    case "dock":
      return (
        <div className="flex w-full max-w-lg flex-col items-center gap-4 rounded-2xl border border-line bg-bg px-6 py-10 shadow-[var(--shadow-tactile-surface)]">
          <span className="rounded-full bg-surface px-3 py-1 font-mono text-[11px] text-muted ring-1 ring-line">
            Last clicked: <strong className="text-fg capitalize">{dockActive}</strong>
          </span>
          <Dock
            items={DEFAULT_BRAND_DOCK_ITEMS.map((item) => ({
              ...item,
              active: dockActive === item.id,
              onClick: () => setDockActive(item.id),
            }))}
          />
          <span className="text-xs text-muted">
            Hover over the dock
          </span>
        </div>
      );

    case "drawer":
      return (
        <div className="w-full max-w-md rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)] space-y-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-fg ring-1 ring-line">
              <UserPlus className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-fg">Share MakeUI Design Kit</h3>
              <p className="mt-0.5 text-xs text-muted">
                Invite collaborators with editable tokens and registry access.
              </p>
            </div>
          </div>

          <Drawer>
            <DrawerTrigger render={<Button className="w-full" />}>
              <Share2 className="size-4" aria-hidden="true" />
              Open share drawer
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Invite team members</DrawerTitle>
                <DrawerDescription>
                  Drag the handle down or tap outside to dismiss this drawer.
                </DrawerDescription>
              </DrawerHeader>
              <div className="space-y-4 px-6 pb-8">
                <div className="space-y-1.5">
                  <label htmlFor="drawer-email" className="text-xs font-medium text-fg">
                    Email address
                  </label>
                  <input
                    id="drawer-email"
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
                  />
                </div>
                <div className="rounded-xl border border-dashed border-line bg-surface/60 p-3 text-xs text-body">
                  Link access: Anyone in your workspace can preview and copy components.
                </div>
                <div className="flex items-center justify-end gap-2">
                  <DrawerClose render={<Button variant="outline" />}>Cancel</DrawerClose>
                  <DrawerClose render={<Button />}>Send invite</DrawerClose>
                </div>
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      );

    case "dialog":
      return (
        <div className="w-full max-w-md rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)] space-y-4">
          <div className="flex items-center justify-between border-b border-dashed border-line pb-3">
            <div>
              <span className="font-mono text-[10px] text-muted uppercase">Project</span>
              <h3 className="text-sm font-semibold text-fg">{projectName}</h3>
            </div>
            <span className="rounded-sm bg-surface px-2 py-0.5 font-mono text-[10px] text-muted ring-1 ring-line">
              Next.js 16
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            <MorphDialog
              trigger={<Button>Rename project</Button>}
              title="Rename project"
              description="The dialog springs outward from the trigger button's position."
              footer={<Button size="sm">Save name</Button>}
            >
              <div className="space-y-1.5">
                <label htmlFor="morph-project" className="text-xs font-medium text-fg">
                  Project slug
                </label>
                <input
                  id="morph-project"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="h-9 w-full rounded-lg border border-line bg-surface px-3 font-mono text-sm text-fg outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
                />
              </div>
            </MorphDialog>
            <MorphDialog
              trigger={<Button variant="outline">Security info</Button>}
              title="Security headers active"
              description="CSP, HSTS, and frame-ancestors are enabled."
            >
              <p className="text-xs leading-relaxed text-body">
                Checkout requests are Zod-validated and rate-limited. Dodo webhook events are cryptographically verified on the server.
              </p>
            </MorphDialog>
          </div>
        </div>
      );

    case "tooltip":
      return (
        <SharedTooltipProvider>
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)]">
            <span className="text-xs text-muted">Move across the toolbar buttons — one tooltip glides between them</span>
            <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface/60 p-1.5">
              {[
                { label: "Bold (⌘B)", icon: <Bold className="size-4" /> },
                { label: "Italic (⌘I)", icon: <Italic className="size-4" /> },
                { label: "Underline (⌘U)", icon: <Underline className="size-4" /> },
                { label: "Align left", icon: <AlignLeft className="size-4" /> },
                { label: "Align center", icon: <AlignCenter className="size-4" /> },
                { label: "Align right", icon: <AlignRight className="size-4" /> },
                { label: "Notifications", icon: <Bell className="size-4" /> },
                { label: "Settings", icon: <Settings className="size-4" /> },
              ].map((item) => (
                <GlidingTooltip key={item.label} label={item.label}>
                  <Button size="icon" variant="ghost" aria-label={item.label}>
                    {item.icon}
                  </Button>
                </GlidingTooltip>
              ))}
            </div>
          </div>
        </SharedTooltipProvider>
      );

    case "prompt-box":
      return (
        <div className="w-full max-w-lg rounded-2xl border border-line bg-surface/40 p-4 space-y-3">
          <div className="max-h-36 space-y-2 overflow-y-auto px-1">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 text-xs ${
                  m.role === "user"
                    ? "ml-auto max-w-[85%] bg-fg text-bg"
                    : "max-w-[85%] border border-line bg-bg text-body"
                }`}
              >
                {m.text}
              </div>
            ))}
          </div>
          <PromptBox
            generating={generating}
            onSend={({ text, model, files }) => {
              const attach = files.length > 0 ? ` (${files.length} file${files.length > 1 ? "s" : ""})` : "";
              setMessages((prev) => [
                ...prev,
                { role: "user", text: `${text || "Sent attachment"}${attach} · ${model}` },
              ]);
              setGenerating(true);
              setTimeout(() => setGenerating(false), 1400);
            }}
            onStop={() => setGenerating(false)}
          />
        </div>
      );

    case "skeleton":
      return (
        <div className="w-full max-w-xl space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="outline"
              onClick={() => setSkeletonLoaded((v) => !v)}
            >
              {skeletonLoaded ? "Show skeleton" : "Simulate loaded"}
            </Button>
          </div>
          {skeletonLoaded ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-line bg-bg p-4 shadow-[var(--shadow-tactile-surface)] space-y-3">
                <div className="flex items-center gap-3">
                  <span className="inline-flex size-10 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">MU</span>
                  <div>
                    <p className="text-sm font-semibold text-fg">MakeUI Core</p>
                    <p className="text-xs text-muted">Updated 2m ago</p>
                  </div>
                </div>
                <p className="text-xs text-body">All 25 components loaded cleanly with zero layout shift.</p>
                <Button size="sm">Open</Button>
              </div>
              <div className="divide-y divide-dashed divide-line rounded-xl border border-line bg-bg shadow-[var(--shadow-tactile-surface)]">
                {["Button tokens", "Motion springs", "ARIA audit"].map((item) => (
                  <div key={item} className="flex items-center justify-between p-3.5 text-xs">
                    <span className="font-medium text-fg">{item}</span>
                    <Check className="size-4 text-emerald-500" />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              <SkeletonCard />
              <SkeletonList rows={3} />
            </div>
          )}
        </div>
      );

    case "otp-input":
      return (
        <div className="flex w-full max-w-sm flex-col items-center gap-4 rounded-2xl border border-line bg-bg p-6 text-center shadow-[var(--shadow-tactile-surface)]">
          <span className="inline-flex size-10 items-center justify-center rounded-xl bg-surface text-fg ring-1 ring-line">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-fg">Two-factor verification</h3>
            <p className="mt-1 text-xs text-muted">Enter the 6-digit code (<code className="font-mono text-fg">123456</code> passes).</p>
          </div>
          <OtpInput
            value={otp}
            onChange={(val) => {
              setOtp(val);
              if (otpStatus !== "idle") setOtpStatus("idle");
            }}
            error={otpStatus === "error"}
            errorMessage="Wrong code. Try 123456."
            shakeKey={shakeKey}
            onComplete={(val) => {
              if (val === "123456") {
                setOtpStatus("ok");
              } else {
                setOtpStatus("error");
                setShakeKey((k) => k + 1);
              }
            }}
          />
          {otpStatus === "ok" ? (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Verified successfully
            </p>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setOtpStatus("error");
                setShakeKey((k) => k + 1);
              }}
            >
              Test error shake
            </Button>
          )}
        </div>
      );

    case "password-input":
      return (
        <div className="w-full max-w-sm rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)] space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-9 items-center justify-center rounded-lg bg-surface text-fg ring-1 ring-line">
              <Lock className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-fg">Set new password</h3>
              <p className="text-xs text-muted">Live strength meter &amp; checklist</p>
            </div>
          </div>
          <PasswordInput />
        </div>
      );

    case "emoji-reaction":
      return (
        <div className="w-full max-w-md rounded-2xl border border-line bg-bg p-5 shadow-[var(--shadow-tactile-surface)] space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-fg">Changelog · v0.2</span>
            <span className="font-mono text-[11px] text-muted">Just now</span>
          </div>
          <p className="text-xs leading-relaxed text-body">
            Removed global CSS collisions, polished every component demo, and added crisp spring choreography across overlays and controls.
          </p>
          <div className="border-t border-dashed border-line pt-3">
            <EmojiReaction />
          </div>
        </div>
      );

    case "progress-bar":
      return (
        <div className="w-full max-w-md rounded-2xl border border-line bg-bg p-6 shadow-[var(--shadow-tactile-surface)] space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-fg">Deployment pipeline</h3>
            <span className="font-mono text-[11px] text-muted">{progress}%</span>
          </div>
          <ProgressBar value={progress} variant="linear" label="Bundle optimization" />
          <ProgressBar value={progress} variant="segmented" label="Edge rollout" tone="emerald" />
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-line pt-4">
            <ProgressBar value={progress} variant="circular" label="Total" tone="blue" />
            <div className="flex items-center gap-2">
              <Button size="sm" variant="outline" onClick={() => setProgress((p) => Math.max(0, p - 15))}>
                -15%
              </Button>
              <Button size="sm" onClick={() => setProgress((p) => Math.min(100, p + 15))}>
                +15%
              </Button>
            </div>
          </div>
        </div>
      );

    case "pull-cord-theme-toggle":
      return (
        <div className="flex w-full max-w-sm flex-col items-center justify-center rounded-2xl border border-line bg-bg px-6 pt-0 pb-8 shadow-[var(--shadow-tactile-surface)]">
          <PullCordThemeToggle cordLength={136} />
        </div>
      );

    case "document-extract":
      return (
        <div className="w-full max-w-5xl">
          <DocumentExtract />
        </div>
      );

    case "contribution-graph":
      return (
        <div className="w-full max-w-2xl min-w-0 space-y-4 rounded-2xl border border-line bg-bg p-4 shadow-[var(--shadow-tactile-surface)] sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-fg">Contribution activity</h3>
              <p className="text-xs text-muted">Sample data · scrolls inside the card on small screens</p>
            </div>
            <div className="inline-flex rounded-lg bg-surface p-0.5 ring-1 ring-line">
              {(["data", "loading", "empty"] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setContribMode(mode)}
                  className={`min-h-[44px] cursor-pointer rounded-md px-2.5 text-xs font-medium capitalize transition-colors sm:min-h-[28px] ${
                    contribMode === mode
                      ? "bg-bg text-fg shadow-sm ring-1 ring-line"
                      : "text-muted hover:text-fg"
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <ContributionGraph
            data={contribMode === "empty" ? [] : SAMPLE_CONTRIBUTIONS}
            loading={contribMode === "loading"}
          />
        </div>
      );

    case "commit-graph":
      return <CommitGraph />;

    case "expandable-card":
      return <ExpandableCard />;

    case "shopping-cart-grid":
      return <ShoppingCartGrid />;

    case "data-pipeline":
      return <DataPipeline />;

    case "live-visitor-map":
      return <LiveVisitorMap />;

    default:
      return null;
  }
}
