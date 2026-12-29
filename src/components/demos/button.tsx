"use client";

import * as React from "react";
import { FloppyDiskIcon, PlusIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

export default function Demo() {
  const [state, setState] = React.useState<"idle" | "loading" | "success">("idle");

  React.useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState(state === "loading" ? "success" : "idle"), 1500);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button
          loading={state === "loading"}
          loadingText="Saving"
          success={state === "success"}
          successText="Saved"
          onClick={() => setState("loading")}
        >
          <FloppyDiskIcon weight="bold" aria-hidden="true" />
          Save changes
        </Button>
        <Button variant="outline">Preview</Button>
        <Button variant="ghost">Cancel</Button>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <Button variant="muted" size="sm">Small</Button>
        <Button variant="muted" size="icon" aria-label="Add">
          <PlusIcon weight="bold" aria-hidden="true" />
        </Button>
        <Button variant="muted" disabled>Not now</Button>
      </div>
    </div>
  );
}
