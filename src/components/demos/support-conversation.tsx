"use client";

import * as React from "react";

import { SupportConversation, type SupportMessage } from "@/components/ui/support-conversation";

const START: SupportMessage[] = [
  { id: "1", from: "them", text: "Hi! My notes from Sunday are on my phone but not on the computer.", time: "9:12" },
  { id: "2", from: "them", text: "There are 34 of them and I need them for a report at noon.", time: "9:12" },
  { id: "3", from: "note", text: "She was in the north valley on Sunday, no signal there at all.", time: "9:14" },
  { id: "4", from: "us", text: "Morning Sofia. They are safe, they are only waiting. Can you open the notebook and pull the list down once?", time: "9:15" },
];

export default function Demo() {
  const [messages, setMessages] = React.useState(START);
  const [typing, setTyping] = React.useState(false);
  const say = (from: SupportMessage["from"], text: string) => setMessages((all) => [...all, { id: String(all.length + 1), from, text, time: "9:16" }]);
  return (
    <SupportConversation
      subject="34 notes are missing"
      messages={messages}
      typing={typing}
      onSend={({ from, text }) => {
        say(from, text);
        if (from === "note") return;
        setTimeout(() => setTyping(true), 700);
        setTimeout(() => {
          setTyping(false);
          say("them", "Oh! The number is going down. Thank you, that saved my morning.");
        }, 2800);
      }}
      ready={[
        { name: "Say hello", text: "Hi {name}, thanks for writing. " },
        { name: "Wake up sending", text: "Pull the list down once, {name}. That wakes it up." },
        { name: "Ask for a picture", text: "Could you send me a picture of what you see?" },
      ]}
      customer={{
        name: "Sofia Lind",
        plan: "Crew plan, since 2023",
        facts: [
          { label: "Where she is", value: "Bergen, 9:16 in the morning" },
          { label: "Phone", value: "Two years old, up to date" },
          { label: "Last wrote to us", value: "In March, about gloves" },
        ],
        orders: [
          { what: "Red gloves, large", when: "12 March", state: "Arrived" },
          { what: "Crew plan, one year", when: "2 January", state: "Paid" },
        ],
      }}
    />
  );
}
