"use client";

import * as React from "react";
import { CloudIcon, CompassIcon, TreeIcon } from "@phosphor-icons/react";

import { ProviderKeys, type KeyProvider } from "@/components/ui/provider-keys";

export default function Demo() {
  const [providers, setProviders] = React.useState<KeyProvider[]>([
    { id: "north", name: "Northline", mark: <CompassIcon weight="fill" />, end: "4f2a", note: "used just now" },
    { id: "alder", name: "Alder", mark: <TreeIcon weight="fill" />, end: "b81c", note: "used in May" },
    { id: "cirrus", name: "Cirrus", mark: <CloudIcon weight="fill" /> },
  ]);
  return (
    <ProviderKeys
      providers={providers}
      onSave={(id, key) =>
        new Promise((ok, no) =>
          setTimeout(() => {
            if (key.length < 8) return no(new Error("Too short to be a key. Eight signs or more"));
            setProviders((all) => all.map((p) => (p.id === id ? { ...p, end: key.slice(-4), note: "works" } : p)));
            ok();
          }, 1000),
        )
      }
      onRemove={(id) => setProviders((all) => all.map((p) => (p.id === id ? { ...p, end: undefined, note: undefined } : p)))}
    />
  );
}
