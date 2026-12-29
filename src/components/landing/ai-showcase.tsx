import { LiveTile } from "@/components/landing/parts-wall";

const PIECES = ["agent-approvals", "tool-call", "ai-command", "agent-run"];

/** A question back, some work, a command and a run. All four work, on four equal tiles. */
export function AiShowcase() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {PIECES.map((slug) => (
        <LiveTile key={slug} slug={slug} className="min-h-64 md:h-[26.5rem]" />
      ))}
    </div>
  );
}
