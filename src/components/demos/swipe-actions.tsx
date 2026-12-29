"use client";

import * as React from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArchiveIcon, ClockIcon } from "@phosphor-icons/react";

import { Btn, Face, useSettle } from "@/components/ui/kit";
import { SwipeActions } from "@/components/ui/swipe-actions";

const START = [
  { id: 1, who: "Asha Rao", text: "The samples are here, and the green one is lovely" },
  { id: 2, who: "Leo Martin", text: "Can you look at the invoice before Friday?" },
  { id: 3, who: "Mina Okafor", text: "Train is late, start without me" },
];

export default function Demo() {
  const [rows, setRows] = React.useState(START);
  const spring = useSettle();
  return (
    <div className="flex min-h-56 w-full max-w-sm flex-col gap-3 text-left">
      <div className="overflow-hidden rounded-3xl bg-bg shadow-[var(--shadow-tactile-surface)]">
        <AnimatePresence initial={false}>
          {rows.map((r) => (
            <motion.div key={r.id} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
              <SwipeActions
                onAction={(id) => id === "archive" && setRows((now) => now.filter((x) => x.id !== r.id))}
                actions={[
                  { id: "later", label: "Later", icon: <ClockIcon weight="fill" />, color: "#e8720c" },
                  { id: "archive", label: "Archive", icon: <ArchiveIcon weight="fill" />, color: "#6c70f1" },
                ]}
              >
                <div className="flex items-center gap-3 px-5 py-3.5 select-none">
                  <Face name={r.who} />
                  <span className="min-w-0 text-sm">
                    <span className="block font-medium text-fg">{r.who}</span>
                    <span className="block truncate text-body">{r.text}</span>
                  </span>
                </div>
              </SwipeActions>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {rows.length < 3 ? (
        <Btn tone="quiet" className="self-center" onClick={() => setRows(START)}>Bring them back</Btn>
      ) : (
        <p className="m-0 text-center text-[13px] text-muted">Pull a row to the left</p>
      )}
    </div>
  );
}
