"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { TagInput } from "@/components/ui/tag-input";

export default function Demo() {
  const [people, setPeople] = React.useState(["asha@studio.example", "leo@studio.example"]);
  return (
    <Panel className="p-6">
      <TagInput
        label="Invite people"
        placeholder="name@company.com"
        value={people}
        onValueChange={setPeople}
        max={6}
        validate={(v) => (/^\S+@\S+\.\S+$/.test(v) ? undefined : "Enter a full email address, like name@company.com")}
      />
    </Panel>
  );
}
