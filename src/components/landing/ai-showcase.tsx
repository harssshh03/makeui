import { LiveTile } from "@/components/landing/parts-wall";

/** A conversation, a question back, some work and a command. All four run. */
export function AiShowcase() {
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <LiveTile slug="ai-chat" className="min-h-[36rem] lg:col-span-7" />
      <LiveTile slug="agent-approvals" className="min-h-[28rem] lg:col-span-5" />
      <LiveTile slug="agent-run" className="min-h-72 lg:col-span-5" />
      <LiveTile slug="ai-command" className="min-h-72 lg:col-span-7" />
    </div>
  );
}
