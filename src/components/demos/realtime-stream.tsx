"use client";

import * as React from "react";
import { ArrowUUpLeftIcon, ChatCircleIcon, ShoppingBagIcon, StarIcon, TruckIcon, UserPlusIcon } from "@phosphor-icons/react";

import { RealtimeStream, type StreamItem } from "@/components/ui/realtime-stream";

const KINDS = [
  { icon: <ShoppingBagIcon className="size-4" />, text: "Sofia bought a lantern" },
  { icon: <UserPlusIcon className="size-4" />, text: "Tom made an account" },
  { icon: <StarIcon className="size-4" />, text: "Five stars from Bergen" },
  { icon: <TruckIcon className="size-4" />, text: "Order 2041 left the shop" },
  { icon: <ChatCircleIcon className="size-4" />, text: "Dev asked about candles" },
  { icon: <ArrowUUpLeftIcon className="size-4" />, text: "Order 2017 came back" },
];
const make = (n: number): StreamItem => ({ ...KINDS[n % KINDS.length]!, id: n, time: `9:${String(12 + Math.floor(n / 3)).padStart(2, "0")}` });

export default function Demo() {
  const [n, setN] = React.useState(6);
  React.useEffect(() => {
    const timer = setInterval(() => setN((x) => x + 1), 1700);
    return () => clearInterval(timer);
  }, []);
  return <RealtimeStream title="In the shop" items={Array.from({ length: 24 }, (_, i) => make(n - i)).filter((x) => Number(x.id) >= 0)} />;
}
