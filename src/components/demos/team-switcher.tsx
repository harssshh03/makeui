"use client";

import * as React from "react";

import { TeamSwitcher, type Team } from "@/components/ui/team-switcher";

const TEAMS: Team[] = [
  { id: "harbor", name: "Harbor Studio", note: "14 people" },
  { id: "mill", name: "Mill Lane Press", note: "6 people" },
  { id: "own", name: "Asha’s own things", note: "Just you" },
];

export default function Demo() {
  const [team, setTeam] = React.useState("harbor");
  return <TeamSwitcher teams={TEAMS} value={team} onValueChange={setTeam} onCreate={() => {}} />;
}
