import type { Metadata } from "next";

import { ShelfPage } from "@/components/docs/shelf-page";

export const metadata: Metadata = {
  title: "Screens",
  description: "Whole React screens: sign in, chat and an overview page, with the source to copy.",
};

export default function ScreensPage() {
  return (
    <ShelfPage kind="screen">
      Whole pages, already wired up. Open one in full view to see it at its real size.
    </ShelfPage>
  );
}
