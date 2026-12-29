"use client";

import * as React from "react";

import { NowPlaying } from "@/components/ui/now-playing";

const SONGS = [
  { title: "Still Water", by: "Asha Rao", cover: "/images/nature/lake-640.avif", length: 214 },
  { title: "Low Cloud", by: "Alder and the Pines", cover: "/images/nature/mist-640.avif", length: 187 },
  { title: "Two Weeks in June", by: "Mina Okafor", cover: "/images/nature/lavender-640.avif", length: 241 },
];

export default function Demo() {
  const [n, setN] = React.useState(0);
  const [at, setAt] = React.useState(78);
  const [playing, setPlaying] = React.useState(true);
  const song = SONGS[n]!;
  const go = (by: number) => {
    setN((n + by + SONGS.length) % SONGS.length);
    setAt(0);
  };
  React.useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => setAt((s) => (s + 0.25 >= song.length ? 0 : s + 0.25)), 250);
    return () => clearInterval(timer);
  }, [playing, song.length]);
  return <NowPlaying {...song} at={at} onAtChange={setAt} playing={playing} onPlayingChange={setPlaying} onBefore={() => go(-1)} onNext={() => go(1)} />;
}
