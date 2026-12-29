"use client";

import * as React from "react";

import { ChatThread, type ThreadMessage } from "@/components/ui/chat-thread";

export default function Demo() {
  const [messages, setMessages] = React.useState<ThreadMessage[]>([
    { id: "1", from: "Leo Martin", text: "The ferry leaves at 7:40", time: "9:02" },
    { id: "2", from: "Leo Martin", text: "Who brings the coffee?", time: "9:02", marks: { "❤️": 2 } },
    { id: "3", text: "I do. The big flask.", time: "9:05", answers: "2" },
    { id: "4", from: "Sofia Lind", text: "Then I bring buns", time: "9:06" },
  ]);
  const [typing, setTyping] = React.useState<string[]>([]);
  return (
    <ChatThread
      messages={messages}
      typing={typing}
      onSend={(text, answers) => {
        setMessages((all) => [...all, { id: String(all.length + 1), text, answers, time: "9:10" }]);
        setTimeout(() => setTyping(["Leo"]), 600);
        setTimeout(() => {
          setTyping([]);
          setMessages((all) => [...all, { id: String(all.length + 1), from: "Leo Martin", text: "Perfect. See you on the pier.", time: "9:11" }]);
        }, 2400);
      }}
      onMark={(id, mark) => setMessages((all) => all.map((m) => (m.id === id ? { ...m, marks: { ...m.marks, [mark]: (m.marks?.[mark] ?? 0) + 1 } } : m)))}
    />
  );
}
