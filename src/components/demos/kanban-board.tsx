"use client";

import * as React from "react";

import { KanbanBoard, type KanbanCard } from "@/components/ui/kanban-board";

export default function Demo() {
  const [cards, setCards] = React.useState<KanbanCard[]>([
    { id: "1", column: "Ideas", title: "A page for people who hate maps", tag: "Website" },
    { id: "2", column: "Ideas", title: "Notes that read themselves out loud", tag: "App", who: "Dev Patel" },
    { id: "3", column: "Ideas", title: "Stickers", who: "Sofia Lind" },
    { id: "4", column: "Doing", title: "Bigger buttons for thick gloves", tag: "App", who: "Leo Martin", due: "Friday" },
    { id: "5", column: "Doing", title: "Photos from the autumn walk", tag: "Story", who: "Asha Rao", due: "Tomorrow" },
    { id: "6", column: "Checking", title: "The map forgets where north is", tag: "App", who: "Tom Ito", due: "Today" },
    { id: "7", column: "Done", title: "Say thank you to the testers", who: "Mina Okafor" },
    { id: "8", column: "Done", title: "New home for the server", tag: "Behind", who: "Dev Patel" },
  ]);
  return <KanbanBoard title="This month" columns={["Ideas", "Doing", "Checking", "Done"]} cards={cards} onChange={setCards} />;
}
