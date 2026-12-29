"use client";

import { AiChat, type ChatMessage } from "@/components/ui/ai-chat";

const REPLIES: [test: RegExp, reply: string][] = [
  [/pack|bring/i, "For three days on that path, keep it light:\n\n- Rain jacket and one warm layer\n- Shoes you have already walked in\n- Two litres of water, there is no tap until noon\n- Cash, the hut takes nothing else\n\nLeave the tent. Every stop has beds."],
  [/rain|weather/i, "Then swap day two for the lower path. It stays under the trees and ends at the same hut, about an hour later."],
];

/* Stands in for your model. Yields a word at a time, like a real stream. */
async function* answer(question: string, _history: ChatMessage[], signal: AbortSignal) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  const reply = REPLIES.find(([test]) => test.test(question))?.[1] ?? "This is a demo, so I only know about walking. Ask what to pack, or what to do if it rains.";
  for (const word of reply.split(/(?<=\s)/)) {
    if (signal.aborted) return;
    yield word;
    await new Promise((resolve) => setTimeout(resolve, 45));
  }
}

export default function Demo() {
  return (
    <AiChat
      onAsk={answer}
      greeting="Where are we walking?"
      suggestions={["What should I bring?", "What if it rains on day two?"]}
      defaultMessages={[
        { id: "1", from: "you", text: "Three days, not too steep, with a lake?" },
        {
          id: "2",
          from: "ai",
          text: "The round walk from Alder to Fern Lake fits. Four to five hours a day, one real climb on the first morning, and you sleep by the water both nights.\n\nWant me to look at beds for a date?",
        },
      ]}
    />
  );
}
