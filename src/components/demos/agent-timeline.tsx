import { AgentTimeline, type TimelineSpan } from "@/components/ui/agent-timeline";

const SPANS: TimelineSpan[] = [
  { id: "run", name: "Plan the trip", start: 0, ms: 8400, kind: "wait", detail: "The whole run" },
  { id: "think", name: "Read the request", start: 0, ms: 900, kind: "model", depth: 1, detail: "412 tokens in, 96 out" },
  { id: "weather", name: "weather.week", start: 900, ms: 640, kind: "tool", depth: 1, detail: "Lake Como, 3 to 9 June" },
  { id: "trains", name: "trains.search", start: 900, ms: 3100, kind: "tool", depth: 1, detail: "Slowest call. 38 trains came back." },
  { id: "pick", name: "Compare trains", start: 4000, ms: 1500, kind: "model", depth: 1, detail: "2,980 tokens in, 210 out" },
  { id: "ask", name: "Ask about the budget", start: 5500, ms: 1200, kind: "wait", depth: 1, detail: "You answered “under 200”" },
  { id: "write", name: "Write the plan", start: 6700, ms: 1700, kind: "model", depth: 1, detail: "3,300 tokens in, 540 out" },
];

export default function Demo() {
  return <AgentTimeline title="Plan the trip" spans={SPANS} />;
}
