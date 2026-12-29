"use client";

import * as React from "react";

import { ShareAccess, type AccessPerson } from "@/components/ui/share-access";

export default function Demo() {
  const [open, setOpen] = React.useState(false);
  const [people, setPeople] = React.useState<AccessPerson[]>([
    { name: "Asha Rao", email: "asha@fieldnote.example", level: "owner" },
    { name: "Leo Martin", email: "leo@fieldnote.example", level: "edit" },
    { name: "Ruth Cole", email: "ruth@northfield.example", level: "comment" },
  ]);
  return <ShareAccess title="Autumn plan" link="https://fieldnote.example/p/autumn" people={people} onChange={setPeople} open={open} onOpenChange={setOpen} />;
}
