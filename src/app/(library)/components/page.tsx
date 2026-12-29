import { ShelfPage } from "@/components/docs/shelf-page";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "React components for Tailwind CSS",
  description: "Browse MakeUI components with live demos, source code, props and shadcn install commands.",
  path: "/components",
});

export default function ComponentsPage() {
  return (
    <ShelfPage kind="component">
      Open one to try it, see when it fits, and copy the code. They all work with a keyboard, in dark mode and with reduced motion.
    </ShelfPage>
  );
}
