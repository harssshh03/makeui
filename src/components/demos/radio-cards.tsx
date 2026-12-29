"use client";

import * as React from "react";
import { BicycleIcon, PackageIcon, StorefrontIcon } from "@phosphor-icons/react";

import { RadioCards } from "@/components/ui/radio-cards";

const WAYS = [
  { value: "post", title: "By post", note: "Three to five days, tracked", side: "Free", icon: <PackageIcon className="size-6" /> },
  { value: "bike", title: "Bike courier", note: "Today before six", side: "$9", icon: <BicycleIcon className="size-6" /> },
  { value: "shop", title: "Pick it up", note: "Harbor Street 12, until eight", side: "Free", icon: <StorefrontIcon className="size-6" /> },
];

export default function Demo() {
  const [way, setWay] = React.useState("bike");
  return (
    <div className="w-full max-w-84">
      <RadioCards label="Delivery" cards={WAYS} value={way} onValueChange={setWay} />
    </div>
  );
}
