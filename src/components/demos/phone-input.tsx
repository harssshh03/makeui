"use client";

import * as React from "react";

import { PhoneInput } from "@/components/ui/phone-input";

export default function Demo() {
  const [phone, setPhone] = React.useState("+442071234567");
  return (
    <div className="flex w-full max-w-80 flex-col gap-2 text-left">
      <PhoneInput value={phone} onValueChange={setPhone} />
      <p className="m-0 pl-1 text-[13px] text-muted-foreground">Saved as {phone}</p>
    </div>
  );
}
