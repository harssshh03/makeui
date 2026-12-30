import { Frame } from "@/components/site/frame";
import { Landing } from "@/components/landing/landing-page";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/site-chrome";
import { homeData, JsonLd, pageMeta, SITE_TEXT, SITE_TITLE } from "@/lib/seo";

export const dynamic = "force-static";

export const metadata = { ...pageMeta({ title: SITE_TITLE, description: SITE_TEXT, path: "/", plain: "/llms.txt" }), title: { absolute: SITE_TITLE } };

export default function HomePage() {
  return (
    <Frame>
      <JsonLd data={homeData()} />
      <SiteHeader />
      <main id="content">
        <Landing />
      </main>
      <SiteFooter />
    </Frame>
  );
}
