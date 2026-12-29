"use client";

import { DnsResolution } from "@/components/ui/dns-resolution";

export default function Demo() {
  return (
    <DnsResolution
      name="www.lighthouse.example"
      address="203.0.113.24"
      steps={[
        { server: "Root server", answer: "Ask the .example people", ms: 18 },
        { server: ".example server", answer: "Ask ns1.lighthouse.example", ms: 31 },
        { server: "Their name server", answer: "It is 203.0.113.24", ms: 12 },
      ]}
    />
  );
}
