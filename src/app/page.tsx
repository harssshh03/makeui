import registry from "../../public/r/registry.json";
import { Frame, FrameSection } from "@/components/frame";
import { SiteFooter, SiteHeader, TopDotBand } from "@/components/site-chrome";
import {
  ClosingSection,
  CopyOwnSection,
  HeroSection,
  InTheDetails,
  PlayableStage,
} from "@/components/landing-showcase";

export default function HomePage() {
  const count = registry.items.length;

  return (
    <Frame>
      <TopDotBand />
      <SiteHeader />

      <main>
        {/* 1. Hero */}
        <FrameSection className="px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
          <HeroSection componentCount={count} />
        </FrameSection>

        {/* 2. Playable stage */}
        <FrameSection className="px-5 py-12 sm:px-8 sm:py-16">
          <PlayableStage />
        </FrameSection>

        {/* 3. In the details */}
        <FrameSection className="px-5 py-12 sm:px-8 sm:py-16">
          <InTheDetails />
        </FrameSection>

        {/* 4. Copy it. Own it. */}
        <FrameSection className="px-5 py-12 sm:px-8 sm:py-16">
          <CopyOwnSection />
        </FrameSection>

        {/* 5. Closing */}
        <FrameSection className="px-5 py-14 sm:px-8 sm:py-20">
          <ClosingSection componentCount={count} />
        </FrameSection>
      </main>

      <SiteFooter />
    </Frame>
  );
}
