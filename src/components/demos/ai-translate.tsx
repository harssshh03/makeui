"use client";

import * as React from "react";

import { AiTranslate, type TranslatedPair } from "@/components/ui/ai-translate";

/* The same message, phrase by phrase. A real model can return pairs like these. */
const PHRASES: Record<string, Record<"friendly" | "formal", string[]>> = {
  English: {
    friendly: ["Thanks for your note. ", "The parcel ", "arrives ", "on Thursday, ", "so you don’t need to ", "do anything."],
    formal: ["Thank you for your message. ", "The parcel ", "will arrive ", "on Thursday, ", "so there is no need to ", "do anything."],
  },
  Spanish: {
    friendly: ["Gracias por tu nota. ", "El paquete ", "llega ", "el jueves, ", "así que no tienes que ", "hacer nada."],
    formal: ["Gracias por su mensaje. ", "El paquete ", "llegará ", "el jueves, ", "por lo que no es necesario ", "hacer nada."],
  },
  German: {
    friendly: ["Danke für deine Nachricht. ", "Das Paket ", "kommt ", "am Donnerstag, ", "du musst also ", "nichts tun."],
    formal: ["Vielen Dank für Ihre Nachricht. ", "Das Paket ", "trifft ", "am Donnerstag ein, ", "Sie müssen daher ", "nichts unternehmen."],
  },
  French: {
    friendly: ["Merci pour ton message. ", "Le colis ", "arrive ", "jeudi, ", "donc tu n’as ", "rien à faire."],
    formal: ["Merci pour votre message. ", "Le colis ", "arrivera ", "jeudi, ", "vous n’avez donc ", "rien à faire."],
  },
};

export default function Demo() {
  const [[from, to], setLanguages] = React.useState(["English", "Spanish"] as const as readonly [string, string]);
  const [tone, setTone] = React.useState<"friendly" | "formal">("friendly");
  const [text, setText] = React.useState(PHRASES.English!.friendly.join(""));

  const source = Object.values(PHRASES[from]!).find((p) => p.join("") === text);
  const result: TranslatedPair[] = source
    ? source.map((phrase, i) => [phrase, PHRASES[to]![tone][i]!])
    : [[text, text ? "This demo knows one message. Bring your own model for the rest." : ""]];

  return (
    <AiTranslate
      languages={Object.keys(PHRASES)}
      from={from}
      to={to}
      onLanguagesChange={(nextFrom, nextTo) => {
        setLanguages([nextFrom, nextTo]);
        if (source) setText(PHRASES[nextFrom]!.friendly.join(""));
      }}
      text={text}
      onTextChange={setText}
      result={result}
      tone={tone}
      onToneChange={setTone}
    />
  );
}
