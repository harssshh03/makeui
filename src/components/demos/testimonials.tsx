"use client";

import { Testimonials } from "@/components/ui/testimonials";

export default function Demo() {
  return (
    <Testimonials
      title="From people with muddy boots"
      quotes={[
        { quote: "I dropped it in the stream, dried it on my shirt and finished the sentence.", name: "Sofia Lind", role: "Counts birds" },
        { quote: "We used to lose half a day typing up paper. Now we lose nothing.", name: "Dev Patel", role: "Builds trails" },
        { quote: "My mother uses it for the garden. That is the best review I can give.", name: "Mina Okafor", role: "Looks after forests" },
        { quote: "It works where my phone calls do not.", name: "Tom Ito", role: "Mountain guide" },
      ]}
    />
  );
}
