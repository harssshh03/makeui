"use client";

import { MarketTerminal } from "@/components/ui/market-terminal";

const TICKERS = [
  { sign: "CEDR", name: "Cedar Timber", price: 184.2, restless: 0.004 },
  { sign: "FJRD", name: "Fjord Ferries", price: 62.75, restless: 0.006 },
  { sign: "HERN", name: "Heron Maps", price: 311.4, restless: 0.005 },
  { sign: "MOSS", name: "Moss Energy", price: 27.9, restless: 0.009 },
  { sign: "BSLT", name: "Basalt Stone", price: 95.1, restless: 0.003 },
];

export default function Demo() {
  return <MarketTerminal tickers={TICKERS} cash={10_000} />;
}
