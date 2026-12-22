"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, Heart, Search } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CommandK } from "@/components/ui/command-k";
import { DEFAULT_BRAND_DOCK_ITEMS, Dock } from "@/components/ui/dock";
import { EmojiReaction } from "@/components/ui/emoji-reaction";
import { OtpInput } from "@/components/ui/otp-input";
import {
  BoltSnapIcon,
  DialTurnIcon,
  LayersLiftIcon,
  PackagePopIcon,
  ShieldPulseIcon,
} from "@/components/brand/animated-icons";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";
import { SUPPORT_URL } from "@/lib/site-config";

const HERO_SPRING = { type: "spring", stiffness: 360, damping: 30 } as const;

export function PlayableHero() {
  const router = useRouter();
  const rm = useReducedMotion();
  const [otp, setOtp] = React.useState("");
  const [otpError, setOtpError] = React.useState(false);
  const [shakeKey, setShakeKey] = React.useState(0);
  const count = COMPONENTS_CATALOG.length;

  return (
    <div className="space-y-10">
      <motion.div
        initial={rm ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={HERO_SPRING}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/components"
            className="group inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full bg-bg px-2 py-1 pr-2.5 text-[11px] font-medium text-body no-underline ring-1 ring-line shadow-[var(--shadow-tactile-surface)] transition-colors hover:text-fg focus-visible:ring-2 focus-visible:ring-ring/35"
          >
            <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white shadow-[inset_0_1px_0_0_rgb(255_255_255/0.35)]">
              New
            </span>
            <span className="whitespace-nowrap font-medium text-fg">
              {count} components
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
            <span className="whitespace-nowrap">Tailwind v4</span>
            <span aria-hidden="true" className="h-3 w-px bg-line-strong" />
            <span className="whitespace-nowrap">Motion</span>
            <ArrowRight
              className="size-3.5 shrink-0 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-fg"
              aria-hidden="true"
            />
          </Link>
        </div>

        <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-fg sm:text-5xl">
          React components with real weight and spring physics.
        </h1>

        <p className="max-w-xl text-sm leading-relaxed text-body sm:text-base">
          Layered inset shadows, crisp 1px rings, accessible primitives, and
          interruptible 60fps motion. Copy the source straight into your app
          through a shadcn-compatible registry.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button render={<Link href="/components" className="no-underline" />}>
            Browse components
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="outline"
            render={
              <a
                href={SUPPORT_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="no-underline"
              />
            }
          >
            <Heart className="size-3.5 text-rose-500" aria-hidden="true" />
            Buy me a coffee
          </Button>
          <CommandK
            groups={[
              {
                heading: "Quick jump",
                items: [
                  { id: "j1", label: "Button", shortcut: ["G", "B"], onSelect: () => router.push("/components/button") },
                  { id: "j2", label: "Emoji reaction", shortcut: ["G", "E"], onSelect: () => router.push("/components/emoji-reaction") },
                  { id: "j3", label: "Pull cord toggle", shortcut: ["G", "T"], onSelect: () => router.push("/components/pull-cord-theme-toggle") },
                ],
              },
            ]}
            trigger={
              <Button variant="ghost" size="sm">
                <Search className="size-3.5 text-muted" aria-hidden="true" />
                Quick search
                <kbd className="ml-1 rounded-sm bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted ring-1 ring-line">
                  /
                </kbd>
              </Button>
            }
          />
        </div>
      </motion.div>

      {/* Equal-height Playable Bento Showcase: Emoji Reactions, OTP Input, and Brand Dock */}
      <div className="grid items-stretch gap-4 lg:grid-cols-3">
        <motion.div
          initial={rm ? false : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...HERO_SPRING, delay: 0.06 }}
          className="flex min-h-[180px] min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface/40 p-5 shadow-[var(--shadow-tactile-surface)]"
        >
          <EmojiReaction />
          <span className="text-[11px] text-muted">
            Tap + to search emoji &amp; skin tones
          </span>
        </motion.div>

        <motion.div
          initial={rm ? false : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...HERO_SPRING, delay: 0.12 }}
          className="flex min-h-[180px] min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-bg p-5 shadow-[var(--shadow-tactile-surface)]"
        >
          <OtpInput
            value={otp}
            onChange={(val) => {
              setOtp(val);
              if (otpError) setOtpError(false);
            }}
            error={otpError}
            shakeKey={shakeKey}
            onComplete={(val) => {
              if (val !== "123456") {
                setOtpError(true);
                setShakeKey((k) => k + 1);
              }
            }}
          />
          <span className="text-[11px] text-muted">
            Try <code className="font-mono text-fg">123456</code> or any wrong code
          </span>
        </motion.div>

        <motion.div
          initial={rm ? false : { opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...HERO_SPRING, delay: 0.18 }}
          className="flex min-h-[180px] min-w-0 flex-col items-center justify-center gap-3 rounded-2xl border border-line bg-surface/40 p-5 shadow-[var(--shadow-tactile-surface)]"
        >
          <Dock
            slotSize={44}
            magnification={1.35}
            distance={110}
            items={DEFAULT_BRAND_DOCK_ITEMS}
          />
          <span className="text-[11px] text-muted">
            Hover or tap the brand dock
          </span>
        </motion.div>
      </div>
    </div>
  );
}

export function AnimatedIconsShowcase() {
  const rm = useReducedMotion();
  const icons = [
    { name: "LayersLift", Icon: LayersLiftIcon },
    { name: "BoltSnap", Icon: BoltSnapIcon },
    { name: "ShieldPulse", Icon: ShieldPulseIcon },
    { name: "DialTurn", Icon: DialTurnIcon },
    { name: "PackagePop", Icon: PackagePopIcon },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
      {icons.map(({ name, Icon }, idx) => (
        <motion.div
          key={name}
          initial={rm ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          whileHover={rm ? undefined : { y: -2 }}
          transition={{ ...HERO_SPRING, delay: idx * 0.04 }}
          className="flex flex-col items-center justify-center gap-2 rounded-xl border border-line bg-bg py-5 text-fg shadow-[var(--shadow-tactile-surface)]"
        >
          <Icon size={24} className="cursor-pointer text-fg" />
          <span className="font-mono text-[10px] text-muted">{name}</span>
        </motion.div>
      ))}
    </div>
  );
}
