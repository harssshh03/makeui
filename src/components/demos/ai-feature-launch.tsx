"use client";

import * as React from "react";
import { motion } from "motion/react";

import { AiFeatureLaunch } from "@/components/ui/ai-feature-launch";
import { useTyped } from "@/components/ui/kit";

const REPLIES: Record<string, string> = {
  "Say yes": "Friday works. I will bring the samples and the old price list.",
  "Say no": "I cannot make Friday, sorry. Go ahead without me and send me the notes?",
  "Ask when": "Happy to. What time on Friday, and do you want me there for all of it?",
};

export default function Demo() {
  const [open, setOpen] = React.useState(true);
  const [pick, setPick] = React.useState<string | null>(null);
  const typed = useTyped(pick ? REPLIES[pick]! : "", { every: 40 });

  return (
    <div className="grid min-h-[31rem] w-full place-items-center">
      <AiFeatureLaunch
        open={open}
        onOpenChange={setOpen}
        image="/images/nature/lake-640.avif"
        title="Replies that start themselves"
        text="Pick what you want to say and we write the first draft. You can change every word."
        action="Turn it on"
        onAction={() => setOpen(false)}
        short="Quick replies"
      >
        <div className="flex flex-col gap-2">
          <p className="m-0 max-w-[85%] rounded-[18px] rounded-bl-md bg-white px-4 py-2.5 text-black shadow-sm">
            Can you join us on Friday?
          </p>
          {pick ? (
            <motion.button
              type="button"
              aria-label="Choose another reply"
              onClick={() => setPick(null)}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="ml-auto min-h-10 max-w-[85%] cursor-pointer rounded-[18px] rounded-br-md border-0 tactile bg-key text-key-fg px-4 py-2.5 text-left"
            >
              {typed.text || "…"}
            </motion.button>
          ) : (
            <div className="flex justify-end gap-1.5 pt-1">
              {Object.keys(REPLIES).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setPick(r)}
                  className="h-9 cursor-pointer rounded-full border-0 bg-white/90 px-3.5 text-[13px] font-medium text-black transition-[background-color,scale] hover:bg-white active:scale-[0.96]"
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>
      </AiFeatureLaunch>
    </div>
  );
}
