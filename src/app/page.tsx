import registry from "../../public/r/registry.json";
import { Frame } from "@/components/frame";
import { SiteFooter, SiteHeader, TopDotBand } from "@/components/site-chrome";
import { Landing } from "@/components/landing-page";

export default function HomePage() {
  return (
    <Frame>
      <TopDotBand />
      <SiteHeader />
      <main>
        <Landing count={registry.items.length} />
      </main>
      <SiteFooter />
    </Frame>
  );
}