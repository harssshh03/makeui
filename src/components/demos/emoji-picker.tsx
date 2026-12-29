"use client";

import * as React from "react";

import { EmojiPicker } from "@/components/ui/emoji-picker";

export default function Demo() {
  const [recent, setRecent] = React.useState(["🚂", "🌱", "🙏", "☕"]);
  return <EmojiPicker recent={recent} onPick={(emoji) => setRecent([emoji, ...recent.filter((e) => e !== emoji)].slice(0, 8))} />;
}
