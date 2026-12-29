"use client";

import * as React from "react";
import { BookmarkSimpleIcon, CompassIcon, HouseIcon, UserIcon } from "@phosphor-icons/react";

import { LiquidTabBar, type LiquidTab } from "@/components/ui/liquid-tab-bar";

const TABS: LiquidTab[] = [
  { value: "home", label: "Home", icon: <HouseIcon className="size-6" />, activeIcon: <HouseIcon weight="fill" className="size-6" /> },
  { value: "find", label: "Find", icon: <CompassIcon className="size-6" />, activeIcon: <CompassIcon weight="fill" className="size-6" /> },
  { value: "saved", label: "Saved", icon: <BookmarkSimpleIcon className="size-6" />, activeIcon: <BookmarkSimpleIcon weight="fill" className="size-6" /> },
  { value: "me", label: "You", icon: <UserIcon className="size-6" />, activeIcon: <UserIcon weight="fill" className="size-6" /> },
];

export default function Demo() {
  const [tab, setTab] = React.useState("find");
  return <LiquidTabBar label="Main" tabs={TABS} value={tab} onValueChange={setTab} />;
}
