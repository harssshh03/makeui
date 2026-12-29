"use client";

import * as React from "react";

import { KeycapKeyboard } from "@/components/ui/keycap-keyboard";

export default function Demo() {
  const [text, setText] = React.useState("");
  return (
    <div className="flex w-full max-w-lg flex-col items-center gap-5">
      <p role="status" className="m-0 flex h-9 max-w-full items-center overflow-hidden text-2xl font-medium tracking-[-0.03em] whitespace-pre text-fg">
        {text || <span className="text-muted-foreground">Type something</span>}
        <span aria-hidden="true" className="ml-0.5 h-7 w-0.5 rounded-full bg-brand" />
      </p>
      <KeycapKeyboard
        onPress={(key) =>
          setText((t) => {
            if (key === "⌫") return t.slice(0, -1);
            if (key === "enter") return "";
            const letter = key === "space" ? " " : key.length === 1 && key !== "⌘" ? key.toLowerCase() : "";
            return (t + letter).slice(-22);
          })
        }
      />
    </div>
  );
}
