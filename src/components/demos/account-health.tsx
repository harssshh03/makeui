"use client";

import { AccountHealth, type HealthAccount } from "@/components/ui/account-health";

const ACCOUNTS: HealthAccount[] = [
  { id: "alder", name: "Alder Walks", worth: "$420 a month", history: [82, 84, 80, 74, 66, 58, 49, 41], why: ["Nobody opened a map in 19 days", "Two of five people left the team"], todo: "Call Ruth, she set it up" },
  { id: "tidewell", name: "Tidewell", worth: "$180 a month", history: [71, 70, 72, 69, 64, 61, 60, 57], why: ["Asked twice how to export everything"], todo: "Answer the export question" },
  { id: "north", name: "Northline", worth: "$960 a month", history: [78, 77, 79, 78, 80, 79, 81, 80], why: ["Same as always"] },
  { id: "basalt", name: "Basalt Huts", worth: "$240 a month", history: [52, 55, 61, 66, 70, 76, 81, 88], why: ["Added eleven people last week"] },
];

export default function Demo() {
  return <AccountHealth accounts={ACCOUNTS} />;
}
