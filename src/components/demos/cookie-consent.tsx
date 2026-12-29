"use client";

import * as React from "react";

import { CookieConsent } from "@/components/ui/cookie-consent";
import { Btn } from "@/components/ui/kit";

const KINDS = [
  { id: "visits", name: "Counting visits", note: "Pages and how long, without names" },
  { id: "taste", name: "Remembering your taste", note: "Shows walks like the ones you liked" },
];

export default function Demo() {
  const [answer, setAnswer] = React.useState<string[] | null>(null);
  return answer === null ? (
    <CookieConsent kinds={KINDS} onChoose={setAnswer} />
  ) : (
    <div className="flex flex-col items-center gap-3 text-sm text-body">
      {answer.length ? `Thank you. ${answer.length} allowed.` : "Fine. We will not count you."}
      <Btn onClick={() => setAnswer(null)}>Ask again</Btn>
    </div>
  );
}
