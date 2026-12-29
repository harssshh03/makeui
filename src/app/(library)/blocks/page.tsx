import { ShelfPage } from "@/components/docs/shelf-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "React blocks for Tailwind CSS",
  description: "Finished sections for React and Tailwind CSS: headers, heroes, features, pricing, questions, contact and footers. Copy one with a shadcn command.",
  path: "/blocks",
});

export default function BlocksPage() {
  return (
    <ShelfPage kind="block">
      Finished sections made of several parts, with sample data you swap for your own.
    </ShelfPage>
  );
}
