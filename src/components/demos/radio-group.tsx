"use client";

import * as React from "react";

import { Panel } from "@/components/ui/kit";
import { RadioGroup } from "@/components/ui/radio-group";

export default function Demo() {
  const [often, setOften] = React.useState("week");
  return (
    <Panel className="max-w-64">
      <RadioGroup
        label="How often should we write?"
        value={often}
        onValueChange={setOften}
        options={[
          { value: "day", label: "Every day" },
          { value: "week", label: "Once a week" },
          { value: "month", label: "Once a month" },
          { value: "never", label: "Only when it matters" },
        ]}
      />
    </Panel>
  );
}
