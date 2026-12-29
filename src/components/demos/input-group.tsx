"use client";

import * as React from "react";
import { KeyIcon, MagnifyingGlassIcon } from "@phosphor-icons/react";

import { InputGroup, InputGroupField, InputGroupText, InputGroupButton } from "@/components/ui/input-group";
import { Swap, useCopy } from "@/components/ui/kit";

export default function Demo() {
  const { copied, copy } = useCopy();
  const [show, setShow] = React.useState(false);
  const link = "studio.example/asha";
  return (
    <div className="flex w-full max-w-88 flex-col gap-3">
      <InputGroup>
        <InputGroupText className="pr-0">studio.example/</InputGroupText>
        <InputGroupField aria-label="Page address" defaultValue="asha" className="pl-0" />
        <InputGroupButton onClick={() => void copy(link)}>
          <Swap id={copied ? "yes" : "no"}>{copied ? "Copied" : "Copy"}</Swap>
        </InputGroupButton>
      </InputGroup>
      <InputGroup>
        <InputGroupText>
          <MagnifyingGlassIcon className="size-4" />
        </InputGroupText>
        <InputGroupField aria-label="Search" placeholder="Search invoices" className="pl-0" />
        <InputGroupText className="tabular-nums">214</InputGroupText>
      </InputGroup>
      <InputGroup>
        <InputGroupText>
          <KeyIcon className="size-4" />
        </InputGroupText>
        <InputGroupField aria-label="Access key" type={show ? "text" : "password"} defaultValue="harbor-51-lane" className="pl-0" />
        <InputGroupButton aria-pressed={show} onClick={() => setShow(!show)}>
          {show ? "Hide" : "Show"}
        </InputGroupButton>
      </InputGroup>
    </div>
  );
}
