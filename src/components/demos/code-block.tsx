"use client";

import { CodeBlock } from "@/components/ui/code-block";

const CODE = `import { useState } from "react";

export function Kettle({ cups = 2 }) {
  const [warm, setWarm] = useState(20);
  const minutes = cups * 1.5;

  // Water boils at 100, tea likes 80.
  if (warm > 80) return "Wait a little";
  return \`Ready in \${minutes} minutes\`;
}`;

export default function Demo() {
  return <CodeBlock name="kettle.tsx" code={CODE} marks={[8]} />;
}
