"use client";

import { TeamDirectory, type TeamPerson } from "@/components/ui/team-directory";

const PEOPLE: TeamPerson[] = [
  { id: "1", name: "Asha Rao", role: "Started it", team: "Front room", desk: { x: 17, y: 26 }, status: "Door is open", here: true },
  { id: "2", name: "Mina Okafor", role: "Talks to people", team: "Front room", desk: { x: 33, y: 34 }, status: "On the phone until ten", here: true },
  { id: "3", name: "Leo Martin", role: "Phone app", team: "Workshop", desk: { x: 58, y: 20 }, status: "In the shower, testing", here: true },
  { id: "4", name: "Dev Patel", role: "Keeps it running", team: "Workshop", desk: { x: 72, y: 34 }, status: "Do not touch the server", here: true },
  { id: "5", name: "Omar Said", role: "Maps", team: "Workshop", desk: { x: 88, y: 22 }, status: "Lost, on purpose", here: false },
  { id: "6", name: "Sofia Lind", role: "Draws", team: "Quiet room", desk: { x: 20, y: 74 }, status: "Headphones on", here: true },
  { id: "7", name: "Ines Duarte", role: "Writes", team: "Quiet room", desk: { x: 38, y: 82 }, status: "One more line", here: false },
  { id: "8", name: "Tom Ito", role: "Mountain guide", team: "Outside", status: "At 2,100 metres", here: false },
  { id: "9", name: "Kai Mori", role: "Boat", team: "Outside", status: "Back with the tide", here: false },
];

export default function Demo() {
  return (
    <TeamDirectory
      people={PEOPLE}
      rooms={[
        { name: "Front room", x: 0, y: 0, w: 45, h: 52 },
        { name: "Workshop", x: 45, y: 0, w: 55, h: 52 },
        { name: "Quiet room", x: 0, y: 52, w: 55, h: 48 },
        { name: "Kitchen", x: 55, y: 52, w: 45, h: 48 },
      ]}
    />
  );
}
