"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { Switch } from "@/components/ui/switch";

export default function Demo() {
  const [replies, setReplies] = React.useState(true);
  const [digest, setDigest] = React.useState(false);
  return (
    <Panel className="flex flex-col gap-5 p-6">
      <Switch label="Replies" description="An email when someone answers you." checked={replies} onCheckedChange={setReplies} />
      <Switch label="Monday summary" description="What changed last week, in one mail." checked={digest} onCheckedChange={setDigest} />
      <Switch label="Security notes" description="These are always on." checked disabled />
    </Panel>
  );
}
