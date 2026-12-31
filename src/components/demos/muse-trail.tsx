"use client";

import * as React from "react";

import { MuseTrail, type MuseStop } from "@/components/ui/muse-trail";

const STOPS: MuseStop[] = [
  { id: "hello", label: "Say hello", note: "Tell us your name", doing: "wave" },
  { id: "music", label: "Pick your music", note: "Something without words", doing: "listen" },
  { id: "work", label: "Make something", note: "Ten minutes is enough", doing: "work" },
  { id: "done", label: "Show it to a friend", note: "That was all", doing: "cheer" },
];

export default function Demo() {
  const [at, setAt] = React.useState(0);
  return <MuseTrail peek stops={STOPS} value={at} onValueChange={setAt} label="Getting started" className="max-w-72" />;
}
