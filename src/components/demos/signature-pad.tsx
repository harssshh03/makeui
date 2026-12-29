"use client";

import * as React from "react";

import { Panel, PanelHead } from "@/components/ui/kit";
import { SignaturePad } from "@/components/ui/signature-pad";

export default function Demo() {
  const [signed, setSigned] = React.useState(false);
  return (
    <Panel className="max-w-96">
      <PanelHead title="Rental agreement" note={signed ? "Signed, thank you" : "One signature left"} className="mb-4" />
      <SignaturePad name="Tom Ito" onChange={(paths) => setSigned(paths.length > 0)} />
    </Panel>
  );
}
