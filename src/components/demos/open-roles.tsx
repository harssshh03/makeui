"use client";

import { OpenRoles } from "@/components/ui/open-roles";

export default function Demo() {
  return (
    <OpenRoles
      title="Work inside, for people outside"
      none={
        <>
          Nothing that fits? Tell us what you are good at: <a href="#mail" className="font-medium text-fg underline decoration-line-strong underline-offset-4">jobs@fieldnote.example</a>
        </>
      }
      roles={[
        { title: "Phone app engineer", team: "Building", place: "Bergen", type: "Full time", href: "#phone" },
        { title: "Someone who loves maps", team: "Building", place: "Anywhere", type: "Full time", href: "#maps" },
        { title: "Designer for small screens", team: "Drawing", place: "Bergen", type: "Full time", href: "#design" },
        { title: "Voice on the phone", team: "Helping", place: "Oban", type: "Mornings", href: "#voice" },
        { title: "Field tester, bad weather", team: "Helping", place: "Outside", type: "Summer", href: "#tester" },
      ]}
    />
  );
}
