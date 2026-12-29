"use client";

import { AiSearchBar, type SearchAnswer } from "@/components/ui/ai-search-bar";

const PAGES = [
  { title: "Change your plan", place: "Help, Billing", text: "plan upgrade downgrade switch price cost" },
  { title: "Get a refund", place: "Help, Billing", text: "refund money back return cancel charge" },
  { title: "When a refund arrives", place: "Help, Billing", text: "refund days bank card money arrive" },
  { title: "Invite your team", place: "Help, People", text: "invite team member seat people add" },
  { title: "Who can see what", place: "Help, People", text: "roles permission team admin viewer access" },
  { title: "Export everything", place: "Help, Your data", text: "export download csv backup data" },
  { title: "Close your account", place: "Help, Your data", text: "close delete account cancel leave" },
];

const ANSWERS: { test: RegExp; answer: string; basedOn: string[] }[] = [
  { test: /refund|money back/i, answer: "You can get a refund within 30 days, from Billing. The money is usually back on the card in 5 days.", basedOn: ["Get a refund", "When a refund arrives"] },
  { test: /invite|team|seat/i, answer: "Open People and paste their email addresses. New seats are charged from the day they join.", basedOn: ["Invite your team"] },
  { test: /export|download|backup/i, answer: "Yes, as one file with everything in it. It takes a few minutes and lands in your inbox.", basedOn: ["Export everything"] },
];

/* Stands in for your search and your model. */
async function search(query: string): Promise<SearchAnswer> {
  await new Promise((resolve) => setTimeout(resolve, 450));
  const words = query.toLowerCase().split(/\s+/).filter((w) => w.length > 2);
  const hits = PAGES.filter((p) => words.some((w) => `${p.title} ${p.text}`.toLowerCase().includes(w))).slice(0, 4);
  const best = ANSWERS.find((a) => a.test.test(query));
  return { answer: best?.answer, basedOn: best?.basedOn, hits };
}

export default function Demo() {
  return (
    <div className="flex min-h-[23rem] w-full items-start justify-center">
      <AiSearchBar onSearch={search} defaultQuery="How long does a refund take" />
    </div>
  );
}
