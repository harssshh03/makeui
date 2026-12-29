"use client";

import { WalletStack } from "@/components/ui/wallet-stack";

export default function Demo() {
  return (
    <WalletStack
      stamp="makeui"
      cards={[
        { id: "alder", bank: "Alder", last: "4021", name: "Mira Vega", until: "09/29", color: "#8cc4ff" },
        { id: "basalt", bank: "Basalt", last: "8830", name: "Mira Vega", until: "02/28", color: "#ffab86" },
        { id: "cirrus", bank: "Cirrus", last: "1177", name: "Mira Vega", until: "12/30", color: "#8fdcb6" },
      ]}
    />
  );
}
