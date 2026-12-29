import { AgentApprovals } from "@/components/ui/agent-approvals";

const REQUESTS = [
  {
    id: "refund",
    agent: "Support desk",
    action: "Refund $48.00 to Mina Okafor",
    ago: "just now",
    details: [
      { label: "Order", value: "#20418, two rain jackets" },
      { label: "Reason", value: "One arrived torn. Photo attached." },
    ],
  },
  {
    id: "email",
    agent: "Outreach",
    action: "Send 12 renewal emails",
    ago: "4 min ago",
    details: [
      { label: "To", value: "Accounts renewing in January" },
      { label: "From", value: "leo@fieldnotes.co" },
    ],
  },
  {
    id: "delete",
    agent: "Data keeper",
    action: "Delete 340 old exports",
    ago: "11 min ago",
    risky: true,
    details: [
      { label: "Where", value: "Storage, /exports/2024" },
      { label: "Note", value: "This can’t be undone." },
    ],
  },
];

export default function Demo() {
  return <AgentApprovals requests={REQUESTS} />;
}
