"use client";

import * as React from "react";

import { CelebrateButton } from "@/components/ui/celebrate-button";

export default function Demo() {
  const [on, setOn] = React.useState(false);
  return (
    <CelebrateButton on={on} onChange={setOn} label={on ? "Take your like back" : "Like"}>
      {on ? 129 : 128}
    </CelebrateButton>
  );
}
