import { ShelfPage } from "@/components/docs/shelf-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "React screens and app templates",
  description: "Whole React screens, wired up: crypto trading, calendars, a kanban board, an inbox, contacts and invoices. Copy the source with a shadcn command.",
  path: "/screens",
});

export default function ScreensPage() {
  return (
    <ShelfPage kind="screen">
      Whole pages, already wired up. Open one in full view to see it at its real size.
    </ShelfPage>
  );
}
