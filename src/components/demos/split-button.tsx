"use client";

import * as React from "react";

import { SplitButton } from "@/components/ui/split-button";

export default function Demo() {
  const [how, setHow] = React.useState("now");
  return (
    <SplitButton
      value={how}
      onValueChange={setHow}
      onPress={() => undefined}
      options={[
        { id: "now", label: "Publish now", hint: "Everyone sees it right away." },
        { id: "later", label: "Publish on Monday", hint: "It goes out at 9 AM." },
        { id: "quiet", label: "Publish quietly", hint: "Live, but nobody gets an email." },
      ]}
    />
  );
}
