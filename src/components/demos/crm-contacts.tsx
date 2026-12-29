"use client";

import * as React from "react";

import { CrmContacts, type CrmContact } from "@/components/ui/crm-contacts";

const make = (id: string, name: string, company: string, stage: CrmContact["stage"], next: CrmContact["next"], history: [CrmContact["history"][number]["kind"], string, string][]): CrmContact => ({
  id,
  name,
  company,
  stage,
  next,
  email: `${name.split(" ")[0]!.toLowerCase()}@${company.split(" ")[0]!.toLowerCase()}.example`,
  history: history.map(([kind, text, when], i) => ({ id: `h${i}`, kind, text, when })),
});

const PEOPLE = [
  make("1", "Sofia Lind", "Tidewell", "Close", { what: "Send the contract", when: "Today" }, [["call", "Wants to start before the holidays", "Yesterday"], ["meeting", "Coffee in Bergen, met her boss", "2 Sep"], ["mail", "Asked for a price for 40 people", "28 Aug"]]),
  make("2", "Dev Patel", "Northline Trails", "Talking", { what: "Call back about maps", when: "Late by two days" }, [["note", "Likes the maps, worried about batteries", "Monday"], ["mail", "Sent him the long answer", "30 Aug"]]),
  make("3", "Ruth Cole", "Alder School", "New", { what: "Say hello", when: "Tomorrow" }, [["note", "Met at the fair, has thirty children", "Last week"]]),
  make("4", "Tom Ito", "High Path Guides", "Customer", null, [["call", "All good. Asked for red gloves", "4 Sep"], ["note", "Renewed for a year", "1 Aug"]]),
  make("5", "Mina Okafor", "Moss Forestry", "Talking", { what: "Show the new voice notes", when: "Thursday" }, [["meeting", "Walked the north plot together", "3 Sep"]]),
  make("6", "Greta Holm", "Basalt Survey", "New", { what: "Find out who decides", when: "Friday" }, [["mail", "Wrote through the website", "Today"]]),
  make("7", "Jonas Weir", "Cirrus Weather", "Close", { what: "Agree on a date", when: "Monday" }, [["call", "Only the date is missing", "Yesterday"]]),
];

export default function Demo() {
  const [people, setPeople] = React.useState(PEOPLE);
  return <CrmContacts contacts={people} onChange={setPeople} />;
}
