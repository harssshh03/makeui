"use client";

import * as React from "react";
import { MicrophoneIcon, WifiHighIcon, WifiSlashIcon } from "@phosphor-icons/react";
import { motion } from "motion/react";

import { HowItWorks } from "@/components/ui/how-it-works";
import { Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

/** The one thing you can follow all the way home. */
function Note({ className, children }: { className?: string; children?: React.ReactNode }) {
  return (
    <motion.div layoutId="note" style={{ borderRadius: 16 }} className={cn("tactile relative z-10 flex items-center justify-between gap-3 bg-key px-4 py-3 text-sm font-medium text-key-fg", className)}>
      <motion.span layout="position">{children ?? "Two herons at the upper gate"}</motion.span>
      <motion.span layout="position" className="text-[13px] font-normal opacity-80 tabular-nums">
        7:40
      </motion.span>
    </motion.div>
  );
}

const WORDS = "Two herons at the upper gate".split(" ");

function Write() {
  const [n, setN] = React.useState(1);
  React.useEffect(() => {
    if (n >= WORDS.length) return;
    const timer = setTimeout(() => setN(n + 1), 260);
    return () => clearTimeout(timer);
  }, [n]);
  return (
    <div className="flex h-[88%] w-60 translate-y-[6%] flex-col self-end rounded-t-[2.4rem] bg-bg px-4 pt-3 shadow-[var(--shadow-tactile-raised)]">
      <span aria-hidden="true" className="mx-auto h-5 w-16 rounded-full bg-accent" />
      <p className="mt-6 mb-3 text-xs text-muted-foreground">New note</p>
      <Note className="min-h-32 items-start text-base leading-snug">
        {WORDS.map((word, i) => (
          <span key={word} className={cn("transition-opacity duration-200", i >= n && "opacity-0")}>
            {word}{" "}
          </span>
        ))}
      </Note>
      <span className="tactile-soft mx-auto mt-7 grid size-14 place-items-center rounded-full bg-accent">
        <MicrophoneIcon weight="fill" className="size-6" />
      </span>
    </div>
  );
}

function Walk() {
  const [back, setBack] = React.useState(false);
  React.useEffect(() => {
    const timer = setTimeout(() => setBack(true), 1900);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div className="grid size-full place-items-center bg-[url(/images/nature/mist-1600.avif)] bg-cover bg-center">
      <div className="w-72">
        <div className="relative">
          <Note />
          {["4 degrees, light rain", "Broken gate"].map((text, i) => (
            <motion.span key={text} initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.1 }} style={{ scale: 0.94 - i * 0.06, top: 12 + i * 11 }} className="absolute inset-x-0 block h-full origin-bottom rounded-2xl bg-white shadow-[0_8px_20px_-8px_rgb(20_20_50/.4)] last:-z-1" />
          ))}
        </div>
        <p className="mx-auto mt-10 mb-0 flex h-9 w-fit items-center gap-2 rounded-full bg-white px-4 text-[13px] font-medium text-[#1b1b1f] shadow-[0_8px_20px_-8px_rgb(20_20_50/.4)]">
          <Swap id={back ? "on" : "off"}>
            {back ? <WifiHighIcon weight="bold" className="size-4 text-[#1d8a5c]" /> : <WifiSlashIcon weight="bold" className="size-4 text-[#7c7c88]" />}
            {back ? "There it is. Sending" : "No signal. Three notes wait"}
          </Swap>
        </p>
      </div>
    </div>
  );
}

function Home() {
  return (
    <div className="w-[min(24rem,88%)] rounded-3xl bg-bg p-3 shadow-[var(--shadow-tactile-raised)]">
      <p className="m-0 flex items-baseline justify-between px-2 pt-1 pb-3 text-sm font-semibold">
        Upper gate <span className="text-[13px] font-normal text-muted-foreground">Today</span>
      </p>
      <Note />
      {[
        ["4 degrees, light rain", "8:15"],
        ["Broken gate, north side", "9:05"],
      ].map(([text, time], i) => (
        <motion.p key={text} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.1 }} className="mt-1.5 mb-0 flex justify-between rounded-2xl bg-accent px-4 py-3 text-sm">
          {text}
          <span className="text-[13px] text-muted-foreground tabular-nums">{time}</span>
        </motion.p>
      ))}
    </div>
  );
}

export default function Demo() {
  return (
    <HowItWorks
      title="From wet boots to a tidy notebook"
      steps={[
        { title: "Write it down", text: "Type, talk or take a picture. One hand is enough.", show: <Write /> },
        { title: "Walk on", text: "Without a signal it waits on your phone. Nothing gets lost on the way.", show: <Walk /> },
        { title: "Find it at home", text: "It is on your computer, sorted by day and by place.", show: <Home /> },
      ]}
    />
  );
}
