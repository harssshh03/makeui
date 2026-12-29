import type { Metadata } from "next";

import { ShelfPage } from "@/components/docs/shelf-page";

export const metadata: Metadata = {
  title: "Blocks",
  description: "Finished sections for React: a cart, a live data pipeline, pricing, an inbox and more.",
};

export default function BlocksPage() {
  return (
    <ShelfPage kind="block">
      Finished sections made of several parts, with sample data you swap for your own.
    </ShelfPage>
  );
}
