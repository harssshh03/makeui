import type { Metadata } from "next";

import { Frame, FrameSection } from "@/components/frame";
import { SiteFooter, SiteHeader, TopDotBand } from "@/components/site-chrome";
import { ComponentGrid } from "@/components/docs/component-grid";
import { COMPONENTS_CATALOG } from "@/lib/components-catalog";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Browse all 20 tactile, animated React components in MakeUI with live demos, Shiki source code, props tables, and shadcn registry install commands.",
};

export default function ComponentsIndexPage() {
  return (
    <Frame>
      <TopDotBand />
      <SiteHeader />

      <main>
        <FrameSection className="px-6 py-12">
          <p className="font-mono text-xs tracking-wide text-muted uppercase">
            Registry · {COMPONENTS_CATALOG.length} Components
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-fg">
            Component library
          </h1>
          <p className="mt-2 max-w-xl text-sm text-body">
            Copy the source directly or install via the shadcn-compatible
            registry. Every component supports light/dark mode, keyboard
            navigation, ARIA semantics, spring motion, and reduced motion.
          </p>
        </FrameSection>

        <FrameSection className="px-6 py-10">
          <ComponentGrid
            items={COMPONENTS_CATALOG}
            showCta
            layoutId="components-grid-hover"
          />
        </FrameSection>
      </main>

      <SiteFooter />
    </Frame>
  );
}
