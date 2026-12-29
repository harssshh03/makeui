"use client";

import { WalletStack } from "@/components/ui/wallet-stack";

export default function Demo() {
  return (
    <WalletStack
      amount="$42.10"
      onPay={() => new Promise((done) => setTimeout(done, 1100))}
      cards={[
        { id: "a", bank: "Alder Bank", last: "4021", kind: "Everyday", color: "linear-gradient(135deg,#3f7d64,#1f4d3c)" },
        { id: "b", bank: "Basalt", last: "8830", kind: "Travel", color: "linear-gradient(135deg,#3b3d4a,#1c1d25)" },
        { id: "c", bank: "Cirrus", last: "1177", kind: "Together", color: "linear-gradient(135deg,#5a86c9,#2b4f8c)" },
        { id: "d", bank: "Delta", last: "6409", kind: "Savings", color: "linear-gradient(135deg,#c9683f,#8c3d1e)" },
      ]}
    />
  );
}
