"use client";

import * as React from "react";
import { ArrowRight, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle, ThemeSwitch } from "@/components/theme-toggle";
import { SoundToggle } from "@/components/sound-provider";

type DemoState = "idle" | "loading" | "success";

export function ButtonShowcase() {
  const [state, setState] = React.useState<DemoState>("idle");
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerAction = () => {
    if (state !== "idle") return;
    setState("loading");
    timerRef.current = setTimeout(() => {
      setState("success");
      timerRef.current = setTimeout(() => {
        setState("idle");
      }, 1500);
    }, 1100);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <Button data-cuelume-tap="">Primary</Button>
        <Button variant="muted" data-cuelume-tap="">
          Muted
        </Button>
        <Button variant="outline" data-cuelume-tap="">
          Outline
        </Button>
        <Button variant="ghost" data-cuelume-tap="">
          Ghost
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm" data-cuelume-tap="">
          Small
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Button>
        <Button size="default" variant="muted" data-cuelume-tap="">
          <Sparkles aria-hidden="true" />
          Default
        </Button>
        <Button
          size="icon"
          variant="outline"
          aria-label="Add item"
          data-cuelume-tap=""
        >
          <Plus aria-hidden="true" />
        </Button>
        <Button disabled>Disabled</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          loading={state === "loading"}
          success={state === "success"}
          loadingText="Saving..."
          successText="Saved"
          onClick={triggerAction}
          data-cuelume-tap=""
        >
          Try async action
        </Button>
        <Button
          variant="muted"
          loading={state === "loading"}
          success={state === "success"}
          loadingText="Working..."
          successText="Done"
          onClick={triggerAction}
          data-cuelume-tap=""
        >
          Muted state
        </Button>
        <Button
          variant="outline"
          loading={state === "loading"}
          success={state === "success"}
          loadingText="Checking..."
          successText="Verified"
          onClick={triggerAction}
          data-cuelume-tap=""
        >
          Outline state
        </Button>
      </div>
    </div>
  );
}

export function TopControls() {
  return (
    <div className="flex items-center gap-1">
      <SoundToggle />
      <ThemeToggle />
    </div>
  );
}

export function FooterThemeSwitch() {
  return <ThemeSwitch />;
}
