"use client";

import * as React from "react";

import { McpServers, type McpServer } from "@/components/ui/mcp-servers";

export default function Demo() {
  const [servers, setServers] = React.useState<McpServer[]>([
    { id: "files", name: "Files", where: "This computer", state: "up", ms: 4, tools: [{ name: "read", on: true }, { name: "search", on: true }, { name: "write", on: false, writes: true }, { name: "remove", on: false, writes: true }] },
    { id: "trails", name: "Trail maps", where: "maps.fieldnote.example", state: "up", ms: 86, tools: [{ name: "find", on: true }, { name: "weather", on: true }, { name: "closures", on: true }] },
    { id: "books", name: "Bookings", where: "book.northline.example", state: "down", tools: [{ name: "list", on: true }, { name: "reserve", on: true, writes: true }] },
  ]);
  const set = (id: string, change: (s: McpServer) => McpServer) => setServers((all) => all.map((s) => (s.id === id ? change(s) : s)));
  return (
    <McpServers
      servers={servers}
      onToolChange={(id, name, on) => set(id, (s) => ({ ...s, tools: s.tools.map((t) => (t.name === name ? { ...t, on } : t)) }))}
      onRetry={(id) => {
        set(id, (s) => ({ ...s, state: "trying" }));
        setTimeout(() => set(id, (s) => ({ ...s, state: "up", ms: 141 })), 1600);
      }}
    />
  );
}
