"use client";

import * as React from "react";

import { MentionInput } from "@/components/ui/mention-input";

const PEOPLE = [
  { id: "asha", name: "Asha Rao", note: "Design" },
  { id: "leo", name: "Leo Martin", note: "Engineering" },
  { id: "mina", name: "Mina Okafor", note: "Research" },
  { id: "sofia", name: "Sofia Lind", note: "Support" },
];

export default function Demo() {
  const [text, setText] = React.useState("@Asha Rao the green one works better. Can you check it with @");
  return (
    <div className="flex min-h-76 w-full max-w-88 flex-col">
      <MentionInput people={PEOPLE} value={text} onValueChange={setText} />
    </div>
  );
}
