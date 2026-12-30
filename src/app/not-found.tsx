import type { Metadata } from "next";

import { Frame } from "@/components/site/frame";
import { LostPage } from "@/components/site/lost-page";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/site-chrome";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The link may be old, or it may have a typo.",
};

export default function NotFound() {
  return (
    <Frame>
      <SiteHeader />
      <LostPage />
      <SiteFooter />
    </Frame>
  );
}
