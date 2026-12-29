"use client";

import * as React from "react";
import { motion } from "motion/react";

import { settle } from "@/components/ui/kit";
import { StretchRefresh } from "@/components/ui/stretch-refresh";

const POST = ["The ferry is on time again", "Two seals at the harbor wall", "Market moves to Sunday", "Lost: one red mitten", "New bread at Mill Lane", "Choir looks for low voices", "Library open until nine"];

export default function Demo() {
  const [first, setFirst] = React.useState(2);
  return (
    <StretchRefresh
      onRefresh={async () => {
        await new Promise((resolve) => setTimeout(resolve, 1300));
        setFirst((n) => (n + POST.length - 1) % POST.length);
      }}
      className="h-76 w-full max-w-72 rounded-[28px] bg-accent shadow-[var(--shadow-tactile-surface)]"
    >
      <ul className="m-0 list-none p-2">
        {POST.map((_, i) => {
          const at = (first + i) % POST.length;
          return (
            <motion.li key={at} layout="position" transition={settle} className="flex h-15 flex-col justify-center rounded-2xl px-3.5 text-sm">
              <span className="font-medium text-fg">{POST[at]}</span>
              <span className="text-[13px] text-muted-foreground">{i === 0 ? "Just now" : `${i * 2} hours ago`}</span>
            </motion.li>
          );
        })}
      </ul>
    </StretchRefresh>
  );
}
