"use client";

import * as React from "react";

import { Btn } from "@/components/ui/kit";
import { Stepper } from "@/components/ui/stepper";

const STEPS = [
  { title: "Bag", note: "Two things" },
  { title: "Address", note: "Harbor Street" },
  { title: "Payment" },
  { title: "Done" },
];

export default function Demo() {
  const [step, setStep] = React.useState(2);
  return (
    <div className="flex w-full max-w-110 flex-col items-center gap-8">
      <Stepper steps={STEPS} step={step} onStepChange={setStep} />
      <div className="flex gap-2">
        <Btn disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </Btn>
        <Btn tone="solid" onClick={() => setStep(step === STEPS.length ? 0 : step + 1)}>
          {step === STEPS.length ? "Start again" : "Next"}
        </Btn>
      </div>
    </div>
  );
}
