"use client";

import * as React from "react";
import { HandGrabbingIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { PaperFold } from "@/components/ui/paper-fold";

const PACK = ["Tent, and the pegs this time", "Two torches", "Coffee"];

export default function Demo() {
  const [plan, setPlan] = React.useState(0);
  const [note, setNote] = React.useState(0);
  const [packed, setPacked] = React.useState([false, false, true]);
  const away = plan > 0 && note > 0;
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-7">
      <div className="flex flex-wrap items-start justify-center gap-7">
        <PaperFold
          peek
          loose
          name="Camping"
          color="#6c70f1"
          folds={plan}
          onFoldsChange={setPlan}
          back={
            <div className="flex h-full flex-col justify-center px-6 text-white">
              <p className="m-0 text-lg font-semibold tracking-tight">For Sam.</p>
              <p className="m-0 mt-1 text-sm text-white/80">Do not open before Friday.</p>
            </div>
          }
          className="w-72 p-6"
        >
          <p className="m-0 mb-4 text-base font-semibold tracking-tight">Camping, Friday</p>
          <div className="flex flex-col gap-3.5">
            {PACK.map((label, i) => (
              <Checkbox key={label} checked={packed[i]!} onCheckedChange={(on) => setPacked((all) => all.map((v, k) => (k === i ? on : v)))}>
                {label}
              </Checkbox>
            ))}
          </div>
          <p className="m-0 mt-5 text-[13px] text-muted-foreground">Leaving at six. Really at seven.</p>
        </PaperFold>
        <PaperFold loose name="Note" color="#f3d05c" folds={note} onFoldsChange={setNote} className="w-44 rounded-lg bg-[#ffe27a] p-5 text-[#4a3b0a]">
          <p className="m-0 text-sm leading-relaxed font-medium">
            Water the plants.
            <br />
            All of them.
            <br />
            Also the one in the bathroom.
          </p>
        </PaperFold>
      </div>
      <p className="m-0 max-w-72 text-center text-sm text-balance text-body">{away ? "Press a folded sheet to open it. Drag it to move it." : "Take a corner and pull it over. Let go past the middle and it stays folded."}</p>
      <Button
        variant="muted"
        className="h-10 rounded-full px-4.5"
        onClick={() => {
          setPlan(away ? 0 : 2);
          setNote(away ? 0 : 2);
        }}
      >
        <HandGrabbingIcon weight="bold" aria-hidden="true" />
        {away ? "Open them again" : "Fold them both"}
      </Button>
    </div>
  );
}
