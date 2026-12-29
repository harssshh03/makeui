"use client";

import * as React from "react";
import { GearSixIcon, KeyboardIcon, UserIcon } from "@phosphor-icons/react";

import { UserMenu } from "@/components/ui/user-menu";

export default function Demo() {
  const [status, setStatus] = React.useState<"here" | "busy" | "away">("here");
  return (
    <div className="flex h-16 w-full max-w-96 items-center justify-between rounded-3xl bg-bg pr-2.5 pl-5 shadow-[var(--shadow-tactile-surface)]">
      <span className="font-semibold text-fg">Harbor Studio</span>
      <UserMenu
        name="Asha Rao"
        email="asha@harbor.example"
        status={status}
        onStatusChange={setStatus}
        onSignOut={() => {}}
        items={[
          { label: "Your page", icon: <UserIcon className="size-5" /> },
          { label: "Settings", icon: <GearSixIcon className="size-5" /> },
          { label: "Keyboard", icon: <KeyboardIcon className="size-5" /> },
        ]}
      />
    </div>
  );
}
