"use client";

import { Bitcoin, Dogecoin, Ethereum, Solana, Xrp } from "@/components/ui/brand-marks";
import { MarketTerminal } from "@/components/ui/market-terminal";

/* Sample prices. Put your own feed here. */
const COINS = [
  { sign: "BTC", name: "Bitcoin", mark: <Bitcoin />, price: 96_420, restless: 0.0022 },
  { sign: "ETH", name: "Ethereum", mark: <Ethereum />, price: 3_384.5, restless: 0.003 },
  { sign: "SOL", name: "Solana", mark: <Solana />, price: 188.4, restless: 0.0045 },
  { sign: "XRP", name: "XRP", mark: <Xrp />, price: 2.31, restless: 0.005 },
  { sign: "DOGE", name: "Dogecoin", mark: <Dogecoin />, price: 0.318, restless: 0.007 },
];

export default function Demo() {
  return <MarketTerminal tickers={COINS} cash={25_000} />;
}
