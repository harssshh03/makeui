"use client";

import * as React from "react";
import { SpeakerHighIcon, SpeakerLowIcon } from "@phosphor-icons/react";

import { ElasticSlider } from "@/components/ui/elastic-slider";

export default function Demo() {
  const [volume, setVolume] = React.useState(55);
  return (
    <div className="flex w-full max-w-72 flex-col items-center gap-1">
      <ElasticSlider
        label="Volume"
        value={volume}
        onValueChange={setVolume}
        icons={[<SpeakerLowIcon key="low" weight="fill" className="size-5" />, <SpeakerHighIcon key="high" weight="fill" className="size-5" />]}
      />
      <span className="text-sm text-muted-foreground tabular-nums">{volume}</span>
    </div>
  );
}
