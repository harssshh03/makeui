"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { PresenceStack, type PresencePerson } from "@/components/ui/presence-stack";

const EVERYONE: PresencePerson[] = [
  { name: "Asha Rao", where: "reading page one" },
  { name: "Leo Martin", where: "in the map part" },
  { name: "Mina Okafor", typing: true },
  { name: "Sofia Lind", where: "looking at the pictures" },
  { name: "Tom Ito", where: "just looking" },
  { name: "Ruth Cole", typing: true },
  { name: "Dev Patel", where: "at the very end" },
];

export default function Demo() {
  const [people, setPeople] = React.useState(EVERYONE.slice(0, 4));
  const next = EVERYONE.find((p) => !people.some((x) => x.name === p.name));
  return (
    <div className="flex flex-col items-center gap-7">
      <PresenceStack people={people} />
      <div className="flex gap-2">
        <Btn className="bg-bg" disabled={!next} onClick={() => next && setPeople([...people, next])}>
          Somebody comes
        </Btn>
        <Btn className="bg-bg" disabled={!people.length} onClick={() => setPeople(people.slice(1))}>
          Somebody leaves
        </Btn>
      </div>
    </div>
  );
}
