"use client";

import { Pricing } from "@/components/ui/pricing";

export default function Demo() {
  return (
    <Pricing
      title="Costs less than wet paper"
      plans={[
        { name: "Alone", text: "For one person and one pair of boots.", price: 0, action: "Start for free", features: ["One notebook", "Works without a signal", "Pictures and voice"] },
        { name: "Crew", text: "For people who go out together.", price: 10, action: "Try for 30 days", best: true, features: ["As many notebooks as you like", "Shared maps", "Everything goes to your tools", "Someone answers the phone"] },
        { name: "Station", text: "For whole parks and field schools.", price: 45, action: "Talk to us", features: ["Your own server", "Sign in with your work account", "We come and show you"] },
      ]}
    />
  );
}
