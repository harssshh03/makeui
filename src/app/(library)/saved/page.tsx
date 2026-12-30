import type { Metadata } from "next";

import { SavedList } from "@/components/docs/saved-list";

export const metadata: Metadata = {
  title: "Saved",
  description: "The MakeUI pieces you kept.",
  robots: { index: false },
};

export default function SavedPage() {
  return (
    <main id="content">
      <h1 className="display text-4xl text-fg">Saved</h1>
      <p className="mt-3 mb-8 max-w-xl text-base text-body">
        Pieces you want to come back to. The list is kept in this browser only.
      </p>
      <SavedList />
    </main>
  );
}
