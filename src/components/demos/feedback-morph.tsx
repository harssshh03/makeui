"use client";

import { FeedbackMorph } from "@/components/ui/feedback-morph";

export default function Demo() {
  return (
    <div className="grid h-56 w-full place-items-center">
      <FeedbackMorph onSend={() => new Promise((resolve) => setTimeout(resolve, 900))} />
    </div>
  );
}
