"use client";

import { Panel } from "@/components/ui/kit";
import { PasswordField } from "@/components/ui/password-field";

export default function Demo() {
  return (
    <Panel className="max-w-sm p-6">
      <PasswordField aria-label="New password" placeholder="New password" />
    </Panel>
  );
}
