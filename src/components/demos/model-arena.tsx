"use client";

import * as React from "react";

import { ModelArena, type ArenaAnswer } from "@/components/ui/model-arena";

const ROUNDS: { question: string; answers: [ArenaAnswer, ArenaAnswer] }[] = [
  {
    question: "Tell a child why the sea is salty",
    answers: [
      { model: "Wren", text: "Rivers carry tiny bits of salt from the rocks into the sea. The water leaves as clouds, the salt stays." },
      { model: "Heron", text: "Rain washes a little salt out of the hills every day. The sea has been collecting it for a very long time." },
    ],
  },
  {
    question: "One line for a closed trail",
    answers: [
      { model: "Osprey", text: "This path is resting. Take the pine steps instead, they are lovely today." },
      { model: "Wren", text: "Trail closed until March. Please use the pine steps." },
    ],
  },
];

export default function Demo() {
  const [n, setN] = React.useState(0);
  const [vote, setVote] = React.useState<0 | 1 | "same" | null>(null);
  const [scores, setScores] = React.useState([
    { model: "Heron", score: 1208 },
    { model: "Wren", score: 1201 },
    { model: "Osprey", score: 1174 },
  ]);
  const round = ROUNDS[n % ROUNDS.length]!;
  return (
    <ModelArena
      {...round}
      scores={scores}
      vote={vote}
      onVote={(v) => {
        setVote(v);
        if (v === "same") return;
        const [win, lose] = [round.answers[v].model, round.answers[v ? 0 : 1].model];
        setScores((all) => all.map((s) => ({ ...s, score: s.score + (s.model === win ? 9 : s.model === lose ? -9 : 0) })));
      }}
      onNext={() => {
        setN(n + 1);
        setVote(null);
      }}
    />
  );
}
