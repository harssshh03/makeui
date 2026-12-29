"use client";

import { AlarmIcon, CalendarDotsIcon, EnvelopeSimpleIcon } from "@phosphor-icons/react";

import { AiCommand, type Understood } from "@/components/ui/ai-command";

const DAY = /\b(today|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i;
const TIME = /\b(\d{1,2}(:\d{2})?\s?(am|pm)?)\b/i;
const NAME = /\b(asha|leo|mina|dev|sofia|tom|ruth)\b/i;
const upper = (s: string) => s[0]!.toUpperCase() + s.slice(1);

/* A small stand-in for your model. */
function understand(text: string): Understood | null {
  const day = text.match(DAY)?.[0];
  const time = text.match(TIME)?.[0];
  const who = text.match(NAME)?.[0];
  const when = [
    ...(day ? [{ label: "Day", value: upper(day), from: day }] : []),
    ...(time ? [{ label: "Time", value: time, from: time }] : []),
  ];
  if (/^(move|shift|push)\b/i.test(text)) {
    const thing = text.match(/^\w+\s+(?:the\s+)?(.+?)(?:\s+(?:to|on|until)\b|$)/i)?.[1];
    return {
      action: "Move an event",
      icon: <CalendarDotsIcon weight="duotone" />,
      parts: [...(thing ? [{ label: "Event", value: upper(thing), from: thing }] : []), ...when],
      missing: when.length ? undefined : "To when?",
    };
  }
  if (/^remind\b/i.test(text)) {
    const thing = text.match(/\bto\s+(.+?)(?:\s+(?:at|on|today|tomorrow)\b|$)/i)?.[1];
    return {
      action: "Set a reminder",
      icon: <AlarmIcon weight="duotone" />,
      parts: [...(thing ? [{ label: "To", value: thing, from: thing }] : []), ...when],
      missing: thing ? (when.length ? undefined : "When?") : "To do what?",
    };
  }
  if (/^(write|email|tell|send)\b/i.test(text)) {
    const about = text.match(/\b(?:about|that)\s+(.+)$/i)?.[1];
    return {
      action: "Draft an email",
      icon: <EnvelopeSimpleIcon weight="duotone" />,
      parts: [
        ...(who ? [{ label: "To", value: upper(who), from: who }] : []),
        ...(about ? [{ label: "About", value: about, from: about }] : []),
      ],
      missing: who ? undefined : "To whom?",
    };
  }
  return null;
}

export default function Demo() {
  return (
    <div className="flex min-h-56 w-full items-start justify-center">
      <AiCommand
        understand={understand}
        onRun={() => new Promise((resolve) => setTimeout(resolve, 700))}
        defaultText="Move the team lunch to friday 1 pm"
        examples={[
          "Move the team lunch to friday 1 pm",
          "Remind me to call the printer tomorrow at 9",
          "Email Asha about the new price",
        ]}
      />
    </div>
  );
}
