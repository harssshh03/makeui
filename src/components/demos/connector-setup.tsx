"use client";

import * as React from "react";
import { PaperPlaneTiltIcon } from "@phosphor-icons/react";
import { siNotion } from "simple-icons";

import { ConnectorSetup } from "@/components/ui/connector-setup";

export default function Demo() {
  const [n, setN] = React.useState(0);
  return (
    <ConnectorSetup
      key={n}
      name="Notion"
      yours={<PaperPlaneTiltIcon weight="fill" className="text-brand" />}
      mark={
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={siNotion.path} />
        </svg>
      }
      permissions={[
        { id: "read", label: "Read your pages", needed: true },
        { id: "comments", label: "Read comments" },
        { id: "write", label: "Write new pages", writes: true },
      ]}
      onConnect={(allowed) => new Promise((ok) => setTimeout(() => ok(allowed.includes("write") ? "Found 214 pages. It may add new ones" : "Found 214 pages. It only reads them"), 2000))}
      onDone={() => setN(n + 1)}
    />
  );
}
