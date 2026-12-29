import type { Metadata } from "next";

import { Frame } from "@/components/frame";
import { LostPage } from "@/components/lost-page";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";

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
