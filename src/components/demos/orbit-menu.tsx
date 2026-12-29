"use client";

import * as React from "react";
import { EraserIcon, EyedropperIcon, PaintBrushIcon, PaintBucketIcon, ScissorsIcon, TextTIcon } from "@phosphor-icons/react";

import { OrbitMenu, type OrbitMenuItem } from "@/components/ui/orbit-menu";

const TOOLS: OrbitMenuItem[] = [
  { label: "Brush", icon: <PaintBrushIcon className="size-6" /> },
  { label: "Fill", icon: <PaintBucketIcon className="size-6" /> },
  { label: "Rub out", icon: <EraserIcon className="size-6" /> },
  { label: "Cut", icon: <ScissorsIcon className="size-6" /> },
  { label: "Text", icon: <TextTIcon className="size-6" /> },
  { label: "Pick", icon: <EyedropperIcon className="size-6" /> },
];

export default function Demo() {
  const [at, setAt] = React.useState(0);
  const [used, setUsed] = React.useState("Turn the ring, press the middle");
  return (
    <div className="flex flex-col items-center gap-4">
      <OrbitMenu label="Tools" items={TOOLS} index={at} onIndexChange={setAt} onSelect={(t) => setUsed(`${t.label} is ready`)} />
      <p role="status" className="m-0 text-sm text-muted-foreground">
        {used}
      </p>
    </div>
  );
}
