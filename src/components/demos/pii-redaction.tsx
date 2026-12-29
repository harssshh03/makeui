"use client";

import * as React from "react";

import { PiiRedaction } from "@/components/ui/pii-redaction";

const NAMES = ["Ruth Cole", "Ruth", "Leo"];

export default function Demo() {
  const [text, setText] = React.useState("Ruth Cole (ruth@northfield.example) paid order 20418 with 4242 4242 4242 4242. Call Leo at +44 20 7946 0018 if the jacket is late.");
  return <PiiRedaction text={text} onTextChange={setText} names={NAMES} />;
}
