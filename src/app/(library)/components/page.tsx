import type { Metadata } from "next";

import { ShelfPage } from "@/components/docs/shelf-page";

export const metadata: Metadata = {
  title: "Components",
  description: "Browse MakeUI components with live demos, source code, props and shadcn install commands.",
};

export default function ComponentsPage() {
  return (
    <ShelfPage kind="component">
      Open one to try it, see when it fits, and copy the code. They all work with a keyboard, in dark mode and with reduced motion.
    </ShelfPage>
  );
}
