"use client";

import { ReferralCard } from "@/components/ui/referral-card";

export default function Demo() {
  return (
    <ReferralCard
      link="https://fieldnote.example/with/asha"
      reward="A free month"
      goal={5}
      friends={[
        { name: "Leo Martin", joined: true },
        { name: "Mina Okafor", joined: true },
        { name: "Sofia Lind", joined: true },
        { name: "Tom Ito", joined: false },
      ]}
    />
  );
}
