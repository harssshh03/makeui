"use client";

import * as React from "react";
import { CheckIcon, PauseIcon, PlayIcon, PlusIcon } from "@phosphor-icons/react";

import { ActionSwap, type SwapAction } from "@/components/ui/action-swap";

const FOLLOW: SwapAction[] = [
  { id: "follow", label: "Follow", icon: <PlusIcon weight="bold" className="size-4" /> },
  { id: "following", label: "Following", icon: <CheckIcon weight="bold" className="size-4" />, tone: "quiet" },
];
const PLAY: SwapAction[] = [
  { id: "play", label: "Play all", icon: <PlayIcon weight="fill" className="size-4" /> },
  { id: "pause", label: "Pause", icon: <PauseIcon weight="fill" className="size-4" />, tone: "quiet" },
];

export default function Demo() {
  const [follow, setFollow] = React.useState("follow");
  const [play, setPlay] = React.useState("pause");
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <ActionSwap actions={FOLLOW} value={follow} onPress={(a) => setFollow(a.id === "follow" ? "following" : "follow")} />
      <ActionSwap actions={PLAY} value={play} onPress={(a) => setPlay(a.id === "play" ? "pause" : "play")} />
    </div>
  );
}
