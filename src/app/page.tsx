import { Frame } from "@/components/frame";
import { Landing } from "@/components/landing-page";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

export const dynamic = "force-static";

export default function HomePage() {
  return (
    <Frame>
      <SiteHeader />
      <main>
        <Landing />
      </main>
      <SiteFooter />
    </Frame>
  );
}
