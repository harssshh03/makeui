"use client";

import Link from "next/link";
import { Navbar } from "@/components/ui/navbar";
import { MakeUILogo } from "@/components/brand/logo";
import { SoundToggle } from "@/components/sound-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { PageViews } from "@/components/page-views";
import { DotBand, Rule } from "@/components/frame";
// import { SantaHat } from "@/components/christmas/santa-hat";
import { SantaLights } from "@/components/christmas/santa-lights";
import { GITHUB_URL, SUPPORT_URL } from "@/lib/site-config";

const NAV_LINKS = [
  { label: "Components", href: "/components" },
  { label: "Support", href: SUPPORT_URL, external: true },
];

export function TopDotBand() {
  return (
    <div className="relative mb-2 overflow-visible pb-2">
      <DotBand className="h-14 sm:h-16" />
      <SantaLights />
      <Rule position="bottom" />
    </div>
  );
}

export function SiteHeader() {
  return (
    <Navbar
      brand={
        <div className="relative inline-flex items-center">
          {/* SantaHat anchored to the M mark tile (left edge), sibling to Link */}
          {/* <SantaHat /> */}
          <Link
            href="/"
            className="rounded-md no-underline outline-none focus-visible:ring-2 focus-visible:ring-ring/35"
          >
            <MakeUILogo />
          </Link>
        </div>
      }
      links={NAV_LINKS}
      actions={
        <div className="flex items-center gap-0.5">
          <SoundToggle />
          <ThemeToggle />
        </div>
      }
    />
  );
}

export function SiteFooter() {
  return (
    <>
      <div className="relative">
        <DotBand className="h-10" />
        <Rule position="bottom" />
      </div>
      <footer className="flex flex-col items-start justify-between gap-4 bg-bg px-6 py-8 text-body sm:flex-row sm:items-center">
        <div className="space-y-1.5">
          <Link href="/" className="inline-flex no-underline">
            <MakeUILogo />
          </Link>
          <p className="text-xs text-muted">
            Crisp, tactile React components. Built with Tailwind CSS v4, Motion,
            and Base UI primitives.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <nav className="flex items-center gap-4 text-xs font-medium text-body">
            <Link
              href="/components"
              className="text-body no-underline transition-colors hover:text-fg"
            >
              Components
            </Link>
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-body no-underline transition-colors hover:text-fg"
            >
              Support
            </a>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-body no-underline transition-colors hover:text-fg"
            >
              GitHub
            </a>
            <Link
              href="/r/registry.json"
              className="text-body no-underline transition-colors hover:text-fg"
            >
              Registry
            </Link>
          </nav>
          <PageViews />
          <ThemeToggle />
        </div>
      </footer>
    </>
  );
}