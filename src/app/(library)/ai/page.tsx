import { ShelfPage } from "@/components/docs/shelf-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "React components for AI apps",
  description: "React components for AI products: a prompt box with voice, streaming replies, agent steps and approvals.",
  path: "/ai",
});

export default function AiPage() {
  return (
    <ShelfPage kind="ai">
      What an AI product needs around the model: asking, waiting, answering and checking first.
    </ShelfPage>
  );
}
