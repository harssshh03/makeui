"use client";

import * as React from "react";
import { CoinsIcon, DeviceMobileIcon, SignpostIcon } from "@phosphor-icons/react";

import { TicketRouter, type RouterTeam } from "@/components/ui/ticket-router";

const TEAMS: RouterTeam[] = [
  { id: "money", name: "Money", icon: <CoinsIcon weight="fill" /> },
  { id: "trails", name: "Trails", icon: <SignpostIcon weight="fill" /> },
  { id: "app", name: "App", icon: <DeviceMobileIcon weight="fill" /> },
];
const MAIL = [
  { from: "Ruth Cole", text: "The sleeve is torn, can I get my money back?", team: "money", why: "Wants money back" },
  { from: "Tom Ito", text: "The bridge after the third stone is gone", team: "trails", why: "Names a place on a trail" },
  { from: "Dev Patel", text: "Map stays white when I have no signal", team: "app", why: "Something on the screen is broken" },
  { from: "Sofia Lind", text: "We paid twice for the north hut", team: "money", why: "Paid twice" },
  { from: "Leo Martin", text: "Is the pine path open for dogs?", team: "trails", why: "Asks about a path" },
];

export default function Demo() {
  const [n, setN] = React.useState(3);
  const [read, setRead] = React.useState(3);
  const [moved, setMoved] = React.useState<Record<number, string>>({});
  React.useEffect(() => {
    if (n >= 12) return;
    const timer = setTimeout(() => (read < n ? setRead(n) : setN(n + 1)), read < n ? 1500 : 3200);
    return () => clearTimeout(timer);
  }, [n, read]);
  return (
    <TicketRouter
      teams={TEAMS}
      tickets={Array.from({ length: Math.min(4, n) }, (_, i) => {
        const id = n - 1 - i;
        const mail = MAIL[id % MAIL.length]!;
        return { ...mail, id: String(id), team: id < read ? (moved[id] ?? mail.team) : null, moved: id in moved };
      })}
      onMove={(id, team) => setMoved({ ...moved, [Number(id)]: team })}
    />
  );
}
