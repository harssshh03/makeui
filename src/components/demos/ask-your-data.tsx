"use client";

import * as React from "react";

import { AskYourData, type DataAnswer } from "@/components/ui/ask-your-data";

const ANSWERS: Record<string, DataAnswer> = {
  "Which trail is the busiest?": {
    text: "The harbour loop, with a third of all walks.",
    data: [
      { label: "Harbour loop", value: 412 },
      { label: "North ridge", value: 298 },
      { label: "Old lighthouse", value: 251 },
      { label: "Pine steps", value: 164 },
    ],
    query: "select trail, count(*) as walks\nfrom walks\nwhere day >= '2026-12-01'\ngroup by trail\norder by walks desc\nlimit 4;",
  },
  "When do people walk?": {
    text: "Before nine in the morning, most of all.",
    data: [
      { label: "Before 9", value: 530 },
      { label: "9 to 12", value: 310 },
      { label: "12 to 17", value: 178 },
      { label: "After 17", value: 107 },
    ],
    query: "select part_of_day(started_at) as part,\n       count(*) as walks\nfrom walks\ngroup by part;",
  },
};
const IDEAS = Object.keys(ANSWERS);

export default function Demo() {
  const [question, setQuestion] = React.useState(IDEAS[0]!);
  const [busy, setBusy] = React.useState(false);
  const [answer, setAnswer] = React.useState<DataAnswer>(ANSWERS[IDEAS[0]!]!);
  return (
    <AskYourData
      question={question}
      answer={answer}
      busy={busy}
      ideas={IDEAS.filter((i) => i !== question)}
      onAsk={(q) => {
        setQuestion(q);
        setBusy(true);
        setTimeout(() => {
          setAnswer(ANSWERS[q] ?? ANSWERS[IDEAS[1]!]!);
          setBusy(false);
        }, 1100);
      }}
    />
  );
}
