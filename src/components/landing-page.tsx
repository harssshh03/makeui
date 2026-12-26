"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";

import { FrameSection } from "@/components/frame";

import { EmojiReaction } from "@/components/ui/emoji-reaction";
import { OtpInput } from "@/components/ui/otp-input";
import { REGISTRY_BASE_URL } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function pick(mod: object, name: string): React.ComponentType {
  const all = mod as Record<string, React.ComponentType>;
  return all[name] ?? all.default ?? Object.entries(all).find(([k]) => /^[A-Z][a-z]/.test(k))?.[1] ?? (() => null);
}

const Loading = () => <div className="h-32 w-full animate-pulse rounded-xl bg-surface" />;

const VisitorMap = dynamic(() => import("@/components/ui/live-visitor-map").then((m) => pick(m, "LiveVisitorMap")), { ssr: false, loading: Loading });
const CommitGraph = dynamic(() => import("@/components/ui/commit-graph").then((m) => pick(m, "CommitGraph")), { ssr: false, loading: Loading });
const Pipeline = dynamic(() => import("@/components/ui/data-pipeline").then((m) => pick(m, "DataPipeline")), { ssr: false, loading: Loading });
const Cart = dynamic(() => import("@/components/ui/shopping-cart-grid").then((m) => pick(m, "ShoppingCartGrid")), { ssr: false, loading: Loading });
const Expandable = dynamic(() => import("@/components/ui/expandable-card").then((m) => pick(m, "ExpandableCard")), { ssr: false, loading: Loading });
const Folder = dynamic(() => import("@/components/ui/folder").then((m) => m.Folder), { ssr: false, loading: Loading });
const PromptBox = dynamic(() => import("@/components/ui/prompt-box").then((m) => m.PromptBox), { ssr: false, loading: Loading });
const PullCord = dynamic(() => import("@/components/ui/pull-cord-theme-toggle").then((m) => m.PullCordThemeToggle), { ssr: false, loading: Loading });

class Safe extends React.Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p className="text-xs text-muted">Preview unavailable</p> : this.props.children;
  }
}

const primary = "inline-flex min-h-[44px] items-center rounded-full bg-fg px-5 text-sm font-medium text-bg no-underline hover:opacity-85";
const secondary = "inline-flex min-h-[44px] items-center rounded-full border border-line bg-bg px-5 text-sm font-medium text-fg no-underline hover:bg-surface";

function CopyLine() {
  const [copied, setCopied] = React.useState(false);
  const command = `npx shadcn@latest add ${REGISTRY_BASE_URL}/button.json`;

  const copy = () =>
    navigator.clipboard.writeText(command).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => setCopied(false),
    );

  return (
    <div className="flex w-full max-w-xl items-center gap-2 rounded-xl border border-line bg-surface p-1.5 pl-4 text-left">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap bg-transparent p-0 font-mono text-xs text-fg">
        {command}
      </code>
      <button
        type="button"
        onClick={() => void copy()}
        className="min-h-[36px] w-20 shrink-0 cursor-pointer rounded-lg border border-line bg-bg text-xs font-medium text-fg hover:bg-surface"
      >
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}

function OtpDemo() {
  const [value, setValue] = React.useState("");
  return (
    <div className="p-2">
      <OtpInput value={value} onChange={setValue} />
    </div>
  );
}

function PromptDemo() {
  const [busy, setBusy] = React.useState(false);
  return (
    <div className="w-full max-w-md">
      <PromptBox generating={busy} onSend={() => setBusy(true)} onStop={() => setBusy(false)} />
    </div>
  );
}

const XRay = React.createContext(false);

/** One component inside a scene. In "parts" mode it gets a name tag. */
function Part({ name, slug, className, scroll, children }: { name: string; slug: string; className?: string; scroll?: boolean; children: React.ReactNode }) {
  const show = React.useContext(XRay);
  return (
    <div className={cn("relative flex min-h-[180px] min-w-0 items-center justify-center rounded-xl border bg-bg p-4 pt-9", show ? "border-dashed border-fg" : "border-line", className)}>
      {show ? (
        <Link href={`/components/${slug}`} className="absolute left-2 top-2 z-10 rounded-md bg-fg px-2 py-1 text-xs font-medium text-bg no-underline">
          {name}
        </Link>
      ) : null}
      <div className={cn("flex w-full min-w-0 justify-center", scroll && "overflow-x-auto py-6")}>
        <Safe>{children}</Safe>
      </div>
    </div>
  );
}

function Scene({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return (
    <FrameSection className="px-3 py-12 sm:px-8 sm:py-16">
      <h2 className="text-2xl font-semibold tracking-tight text-fg sm:text-3xl">{title}</h2>
      <p className="mt-1 text-sm text-body">{text}</p>
      <div className="mt-6 grid gap-3 rounded-3xl border border-line bg-surface p-3 md:grid-cols-6">{children}</div>
    </FrameSection>
  );
}

export function Landing({ count }: { count: number }) {
  const [show, setShow] = React.useState(false);

  return (
    <XRay.Provider value={show}>
      <FrameSection className="px-5 py-14 sm:px-8 sm:py-20">
        <div className="space-y-5">
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.035em] text-fg sm:text-6xl">
            Small parts. Whole products.
          </h1>
          <p className="max-w-lg text-base text-body">
            Everything below is built with {count} copy-and-paste React components. Use it, then look inside.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/components" className={primary}>Explore components</Link>
            <button type="button" aria-pressed={show} onClick={() => setShow((v) => !v)} className={cn(secondary, "cursor-pointer")}>
              {show ? "Hide the parts" : "Show the parts"}
            </button>
          </div>
        </div>
      </FrameSection>

      <Scene title="A dashboard" text="See who is visiting and what shipped.">
        <Part name="Live visitor map" slug="live-visitor-map" scroll className="md:col-span-6"><VisitorMap /></Part>
        <Part name="Commit graph" slug="commit-graph" scroll className="md:col-span-6"><CommitGraph /></Part>
        <Part name="Data pipeline" slug="data-pipeline" scroll className="md:col-span-6"><Pipeline /></Part>
      </Scene>

      <Scene title="A shop" text="Pick something, then verify it’s you.">
        <Part name="Shopping cart" slug="shopping-cart-grid" scroll className="md:col-span-6"><Cart /></Part>
        <Part name="Expandable card" slug="expandable-card" className="md:col-span-3"><Expandable /></Part>
        <Part name="OTP input" slug="otp-input" className="md:col-span-3"><OtpDemo /></Part>
      </Scene>

      <Scene title="An assistant" text="Ask, file it away and react.">
        <Part name="Prompt box" slug="prompt-box" className="md:col-span-6"><PromptDemo /></Part>
        <Part name="Folder" slug="folder" className="md:col-span-3"><Folder label="Saved chats" count={4} tone="graphite" /></Part>
        <Part name="Emoji reaction" slug="emoji-reaction" className="md:col-span-3"><EmojiReaction /></Part>
      </Scene>

      <FrameSection className="px-5 py-16 text-center sm:px-8 sm:py-24">
        <div className="flex flex-col items-center gap-5">
          <h2 className="text-3xl font-semibold tracking-tight text-fg sm:text-5xl">Now build yours</h2>
          <PullCord cordLength={90} />
          <CopyLine />
          <Link href="/components" className={primary}>Explore components</Link>
        </div>
      </FrameSection>
    </XRay.Provider>
  );
}