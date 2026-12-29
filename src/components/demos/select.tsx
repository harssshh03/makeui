"use client";

import * as React from "react";

import { Select } from "@/components/ui/select";

export default function Demo() {
  const [value, setValue] = React.useState<string | null>("lisbon");
  return (
    <div className="w-64">
      <Select
        label="City"
        value={value}
        onValueChange={setValue}
        options={[
          { heading: "Europe", options: [{ value: "lisbon", label: "Lisbon", hint: "UTC+0" }, { value: "oslo", label: "Oslo", hint: "UTC+1" }, { value: "athens", label: "Athens", hint: "UTC+2" }] },
          { heading: "Asia", options: [{ value: "pune", label: "Pune", hint: "UTC+5:30" }, { value: "osaka", label: "Osaka", hint: "UTC+9" }] },
        ]}
      />
    </div>
  );
}
