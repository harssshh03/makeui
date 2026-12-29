"use client";

import { Faqs } from "@/components/ui/faqs";

export default function Demo() {
  return (
    <Faqs
      title="Asked around the fire"
      note={
        <>
          Something else? Write to <a href="#hello" className="font-medium text-fg underline decoration-line-strong underline-offset-4">Mina</a>. She answers before lunch.
        </>
      }
      faqs={[
        { question: "Does it really work with no signal?", answer: "Yes. Everything is saved on your phone first. When you are back in range it sends the rest by itself, and you will see a small tick." },
        { question: "Can I write with gloves on?", answer: "The buttons are big on purpose. If your gloves are thick, hold the side key and talk instead." },
        { question: "What if I drop my phone in a river?", answer: "Everything up to your last signal is safe. The river keeps the rest." },
        { question: "Can I take my notes somewhere else?", answer: "Any time, as plain text and pictures. No forms, no goodbye mail." },
      ]}
    />
  );
}
