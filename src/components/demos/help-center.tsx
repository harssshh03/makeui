"use client";

import { CellSignalHighIcon, CreditCardIcon, DeviceMobileIcon, MapTrifoldIcon, NotePencilIcon, UsersIcon } from "@phosphor-icons/react";

import { HelpCenter } from "@/components/ui/help-center";

export default function Demo() {
  return (
    <HelpCenter
      title="What went wrong?"
      onAsk={() => new Promise((done) => setTimeout(done, 900))}
      person={{ name: "Mina Okafor", hours: "Here until five, answers in ten minutes", open: true }}
      topics={[
        { name: "Notes", text: "Writing, finding and losing them", icon: <NotePencilIcon weight="duotone" /> },
        { name: "Signal", text: "Sending, waiting and out of range", icon: <CellSignalHighIcon weight="duotone" /> },
        { name: "Maps", text: "Dots, paths and wrong places", icon: <MapTrifoldIcon weight="duotone" /> },
        { name: "People", text: "Sharing and leaving", icon: <UsersIcon weight="duotone" /> },
        { name: "Paying", text: "Cards, bills and schools", icon: <CreditCardIcon weight="duotone" /> },
        { name: "Phone", text: "Battery, gloves and water", icon: <DeviceMobileIcon weight="duotone" /> },
      ]}
      articles={[
        { id: "wait", topic: "Signal", title: "My notes have not been sent", body: ["Look at the number on the leaf. That is how many are waiting. They leave by themselves as soon as there is a signal.", "If the number does not go down in town, pull the list down once. That wakes it up."] },
        { id: "lost", topic: "Notes", title: "I deleted a note by mistake", body: ["Shake the phone right away and it comes back.", "Later than that, open the bin at the bottom of the notebook. Notes stay there for thirty days."] },
        { id: "place", topic: "Maps", title: "A dot is in the wrong place", body: ["Hold the dot and drag it. The old place is kept too, in case you were right the first time."] },
        { id: "battery", topic: "Phone", title: "The battery runs out too fast", body: ["Turn off the live map while you walk. It is the only hungry part."] },
        { id: "leave", topic: "People", title: "Leave a shared notebook", body: ["Open the notebook, press the faces, press your own and choose Leave. Your notes stay unless you take them with you."] },
        { id: "school", topic: "Paying", title: "A price for my school", body: ["Schools pay half. Write to us from your school address and we set it up the same day."] },
      ]}
    />
  );
}
