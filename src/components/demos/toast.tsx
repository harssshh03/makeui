"use client";

import { toast } from "@/components/ui/toast";
import { Btn } from "@/components/ui/kit";

/* Put <ToastProvider> around your app once. Then call toast() from anywhere. */
export default function Demo() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <Btn
        tone="solid"
        onClick={() =>
          toast.success("Project archived", {
            description: "Spring catalogue moved to the archive.",
            action: { label: "Undo", onClick: () => toast("It is back") },
          })
        }
      >
        Archive it
      </Btn>
      <Btn
        className="bg-bg"
        onClick={() =>
          void toast.promise(new Promise((resolve) => setTimeout(resolve, 1600)), {
            loading: "Exporting",
            success: "Export ready",
            error: "Export failed",
          })
        }
      >
        Export
      </Btn>
      <Btn className="bg-bg" onClick={() => toast.error("Could not invite Leo", { description: "All 5 seats are taken." })}>
        Invite Leo
      </Btn>
    </div>
  );
}
