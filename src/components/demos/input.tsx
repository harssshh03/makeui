"use client";

import * as React from "react";

import { Input } from "@/components/ui/input";

export default function Demo() {
  const [email, setEmail] = React.useState("asha@studio.example");
  const [code, setCode] = React.useState("12 34");
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <Input aria-label="Your name" placeholder="Your name" autoComplete="off" />
      <Input
        type="email"
        aria-label="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        ok={/^\S+@\S+\.\S+$/.test(email)}
      />
      <Input
        aria-label="Postcode"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        invalid={code.replace(/\s/g, "").length !== 6}
      />
    </div>
  );
}
