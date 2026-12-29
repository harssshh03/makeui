"use client";

import { EvalSuite, type EvalTest } from "@/components/ui/eval-suite";

const NAMES = ["Refund after 40 days", "Asks for the order number", "Answers in French", "Closed trail in winter", "Dog on the ferry", "Price for a family", "Wrong name in the letter", "Two questions at once"];
const NOTES: Record<number, string> = {
  5: "Now asks where you are first",
  12: "Reads the whole table, not the first row",
  13: "Stopped making up a phone number",
  22: "Forgets to say sorry",
  27: "Answers both questions now",
  31: "Knows that ferries stop in January",
};
const TESTS: EvalTest[] = Array.from({ length: 40 }, (_, i) => {
  const broke = i === 22;
  const fixed = [5, 12, 13, 27, 31].includes(i);
  const never = i === 17 || i === 36;
  return { id: String(i), name: NAMES[i % NAMES.length]!, before: broke || (!fixed && !never), after: fixed || (!broke && !never), note: NOTES[i] };
});

export default function Demo() {
  return <EvalSuite versions={["Letter v3", "Letter v4"]} tests={TESTS} />;
}
