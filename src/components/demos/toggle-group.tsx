"use client";

import * as React from "react";
import { TextAlignCenterIcon, TextAlignLeftIcon, TextAlignRightIcon, TextBIcon, TextItalicIcon, TextUnderlineIcon } from "@phosphor-icons/react";

import { ToggleGroup } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

export default function Demo() {
  const [style, setStyle] = React.useState(["bold", "italic"]);
  const [side, setSide] = React.useState(["left"]);
  const text = side[0] === "right" ? "text-right" : side[0] === "center" ? "text-center" : "text-left";
  return (
    <div className="flex w-full max-w-88 flex-col items-center gap-5">
      <p className={cn("m-0 w-full text-xl text-fg", text, style.includes("bold") && "font-semibold", style.includes("italic") && "italic", style.includes("under") && "underline underline-offset-4")}>
        The tide comes in around four.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <ToggleGroup
          multiple
          label="Style"
          value={style}
          onValueChange={setStyle}
          options={[
            { value: "bold", label: "Bold", icon: <TextBIcon weight="bold" className="size-4.5" /> },
            { value: "italic", label: "Italic", icon: <TextItalicIcon weight="bold" className="size-4.5" /> },
            { value: "under", label: "Underline", icon: <TextUnderlineIcon weight="bold" className="size-4.5" /> },
          ]}
        />
        <ToggleGroup
          label="Side"
          value={side}
          onValueChange={setSide}
          options={[
            { value: "left", label: "Left", icon: <TextAlignLeftIcon weight="bold" className="size-4.5" /> },
            { value: "center", label: "Middle", icon: <TextAlignCenterIcon weight="bold" className="size-4.5" /> },
            { value: "right", label: "Right", icon: <TextAlignRightIcon weight="bold" className="size-4.5" /> },
          ]}
        />
      </div>
    </div>
  );
}
