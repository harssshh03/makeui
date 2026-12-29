"use client";

import * as React from "react";

import { FormField } from "@/components/ui/form-field";
import { field } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export default function Demo() {
  const [email, setEmail] = React.useState("leo@workshop");
  const [touched, setTouched] = React.useState(true);
  const wrong = touched && !/^\S+@\S+\.\S+$/.test(email);
  return (
    <div className="flex w-full max-w-80 flex-col gap-3">
      <FormField label="Email" help="Receipts go here." error={wrong ? "Add the end, like .com" : undefined}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => setTouched(true)}
          className={cn(field, wrong && "bg-destructive/9")}
        />
      </FormField>
      <FormField label="Company" help="Shown on your invoices." optional>
        <input placeholder="Harbor Studio" className={field} />
      </FormField>
    </div>
  );
}
