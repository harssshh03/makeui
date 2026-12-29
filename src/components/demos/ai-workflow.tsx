"use client";

import * as React from "react";
import { ClockIcon, EnvelopeSimpleIcon, PackageIcon, PencilSimpleIcon, SmileySadIcon, UserIcon } from "@phosphor-icons/react";

import { AiWorkflow, type WorkflowKind, type WorkflowStep } from "@/components/ui/ai-workflow";

const KINDS: WorkflowKind[] = [
  { id: "mail", word: "When", text: "a letter comes in", icon: <EnvelopeSimpleIcon weight="fill" /> },
  { id: "angry", word: "Only if", text: "it sounds upset", icon: <SmileySadIcon weight="fill" /> },
  { id: "read", word: "Then", text: "look up the order", icon: <PackageIcon weight="fill" /> },
  { id: "write", word: "Then", text: "write a kind answer", icon: <PencilSimpleIcon weight="fill" /> },
  { id: "ask", word: "Then", text: "ask Mina first", icon: <UserIcon weight="fill" /> },
  { id: "wait", word: "Then", text: "wait for an hour", icon: <ClockIcon weight="fill" /> },
];

export default function Demo() {
  const [steps, setSteps] = React.useState<WorkflowStep[]>([
    { id: "1", kind: "mail" },
    { id: "2", kind: "angry" },
    { id: "3", kind: "read" },
    { id: "4", kind: "write" },
  ]);
  const [at, setAt] = React.useState<number | null>(null);
  React.useEffect(() => {
    if (at === null) return;
    const timer = setTimeout(() => setAt(at < steps.length ? at + 1 : null), at < steps.length ? 950 : 1800);
    return () => clearTimeout(timer);
  }, [at, steps.length]);
  return (
    <AiWorkflow
      title="Upset letters"
      kinds={KINDS}
      steps={steps}
      onStepsChange={(next) => {
        setSteps(next);
        setAt(null);
      }}
      at={at}
      onRun={() => setAt(0)}
    />
  );
}
