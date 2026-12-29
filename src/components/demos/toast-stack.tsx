"use client";

import * as React from "react";
import { ChatCircleIcon, CheckCircleIcon, CloudRainIcon, PackageIcon } from "@phosphor-icons/react";

import { Btn } from "@/components/ui/kit";
import { ToastStack, type StackedToast } from "@/components/ui/toast-stack";

const NEWS = [
  { title: "Mina answered you", note: "“Yes, the green one.”", icon: <ChatCircleIcon weight="fill" className="size-5 text-brand" /> },
  { title: "Backup is done", note: "214 photos", icon: <CheckCircleIcon weight="fill" className="size-5 text-success" /> },
  { title: "Rain from four o’clock", note: "Take the long coat", icon: <CloudRainIcon weight="fill" className="size-5 text-muted-foreground" /> },
  { title: "Your parcel is close", note: "Three stops away", icon: <PackageIcon weight="fill" className="size-5 text-[#c98a4b]" /> },
];

export default function Demo() {
  const [toasts, setToasts] = React.useState<StackedToast[]>(() => NEWS.slice(0, 3).map((n, i) => ({ ...n, id: String(i) })));
  const count = React.useRef(3);
  const add = () => {
    const n = count.current++;
    setToasts((t) => [...t.slice(-3), { ...NEWS[n % NEWS.length]!, id: String(n) }]);
  };
  return (
    <div className="flex h-88 w-full max-w-80 flex-col items-center justify-end gap-6">
      <ToastStack toasts={toasts} onRemove={(id) => setToasts((t) => t.filter((x) => x.id !== id))} />
      <Btn className="bg-bg shadow-[var(--shadow-tactile-surface)]" onClick={add}>
        One more
      </Btn>
    </div>
  );
}
