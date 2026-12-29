"use client";

import * as React from "react";

import { AiAnswer, type AiAnswerProps } from "@/components/ui/ai-answer";

const ANSWERS: Record<string, Pick<AiAnswerProps, "text" | "sources" | "followUps">> = {
  "Why is the sky red in the evening?": {
    text: "Low sunlight takes a longer way through the air.[1] On that way the blue part is scattered to the sides, so mostly red and orange reach you.[1][2]\n\nDust makes it stronger. After big volcanic eruptions people have seen deep red evenings for months.[3]",
    sources: [
      { title: "Light in the air", site: "sky.example", quote: "Near the horizon, sunlight crosses about 38 times more air than at noon." },
      { title: "Why blue goes first", site: "optics.example", quote: "Short waves scatter far more than long ones." },
      { title: "Skies after eruptions", site: "volcano.example", quote: "Vivid sunsets were reported around the world for more than a year." },
    ],
    followUps: ["Why is it blue at noon?", "Can you see it on Mars?"],
  },
  "Why is it blue at noon?": {
    text: "At noon the light comes almost straight down.[1] Blue is scattered all over the sky, so you see it wherever you look.[2]",
    sources: [
      { title: "Light in the air", site: "sky.example", quote: "Overhead, the way through the air is at its shortest." },
      { title: "Why blue goes first", site: "optics.example", quote: "Short waves scatter far more than long ones." },
    ],
    followUps: ["Why is the sky red in the evening?"],
  },
  "Can you see it on Mars?": {
    text: "It is the other way round there. The day is dusty and pale, and the light around the setting sun turns blue.[1]",
    sources: [{ title: "Evening on Mars", site: "rovers.example", quote: "Fine dust lets blue light through best, close to the sun." }],
    followUps: ["Why is the sky red in the evening?"],
  },
};

export default function Demo() {
  const [question, setQuestion] = React.useState("Why is the sky red in the evening?");
  return (
    <div className="flex min-h-[31rem] w-full items-center justify-center">
      <AiAnswer key={question} question={question} streaming onAsk={setQuestion} {...ANSWERS[question]!} />
    </div>
  );
}
