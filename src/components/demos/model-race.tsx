"use client";

import * as React from "react";

import { ModelRace } from "@/components/ui/model-race";

const FIELD = [
  { id: "wren", name: "Wren", wait: 180, pace: 0.62, text: "Pack a warm layer, water, and something sweet. Tell somebody when you will be back." },
  { id: "osprey", name: "Osprey", wait: 420, pace: 0.4, text: "Check the tide first. Then boots, a map that works without signal, and a flask of tea." },
  { id: "heron", name: "Heron", wait: 900, pace: 0.34, text: "Three things matter: dry feet, enough light, and a way home. The rest is only weight." },
];

export default function Demo() {
  const [ms, setMs] = React.useState(0);
  const [running, setRunning] = React.useState(true);
  const racers = FIELD.map((f) => {
    const need = f.wait + 1000 / f.pace;
    const share = Math.min(1, Math.max(0, (ms - f.wait) / (need - f.wait)));
    return { id: f.id, name: f.name, share, ms: Math.min(ms, need), text: f.text.slice(0, Math.round(share * f.text.length)) };
  });
  const over = racers.every((r) => r.share >= 1);
  React.useEffect(() => {
    if (!running || over) return;
    const timer = setInterval(() => setMs((t) => t + 60), 60);
    return () => clearInterval(timer);
  }, [over, running]);
  return (
    <ModelRace
      question="What do I pack for a day outside?"
      racers={racers}
      running={running && !over}
      onStart={() => {
        setMs(0);
        setRunning(true);
      }}
    />
  );
}
