"use client";

import { SocialProofToast } from "@/components/ui/social-proof-toast";

const EVENTS = [
  { id: "1", name: "Leo Martin", text: "booked two nights at Mirror Lake", when: "Four minutes ago" },
  { id: "2", name: "Ruth Cole", text: "left five stars for the boat trip", when: "This morning" },
  { id: "3", name: "Tom Ito", text: "saved Pine Ridge for later", when: "Yesterday" },
];

export default function Demo() {
  return <SocialProofToast events={EVENTS} />;
}
