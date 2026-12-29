import type { Metadata } from "next";

import { ShelfPage } from "@/components/docs/shelf-page";

export const metadata: Metadata = {
  title: "AI",
  description: "React components for AI products: a prompt box with voice, streaming replies, agent steps and approvals.",
};

export default function AiPage() {
  return (
    <ShelfPage kind="ai">
      What an AI product needs around the model: asking, waiting, answering and checking first.
    </ShelfPage>
  );
}
