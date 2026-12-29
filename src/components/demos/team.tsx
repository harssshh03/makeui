"use client";

import { Team } from "@/components/ui/team";

export default function Demo() {
  return (
    <Team
      title="Five people and a dog"
      text="We met on a mountain in 2015 and never really came down."
      people={[
        { name: "Asha Rao", role: "Started it", about: "Has walked across three countries and still gets lost in supermarkets." },
        { name: "Leo Martin", role: "Builds the phone app", about: "Tests every version in the shower." },
        { name: "Mina Okafor", role: "Talks to people", about: "Answers within an hour. If not, she is in the forest." },
        { name: "Sofia Lind", role: "Draws the maps", about: "Knows the name of every bird, and most stones." },
        { name: "Dev Patel", role: "Keeps it running", about: "Has never lost a note, and would like to keep it that way." },
      ]}
    />
  );
}
