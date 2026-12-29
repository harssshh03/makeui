"use client";

import { EnvelopeSimpleIcon, MapPinIcon, PhoneIcon } from "@phosphor-icons/react";

import { Contact } from "@/components/ui/contact";

export default function Demo() {
  return (
    <Contact
      title="Say hello"
      onSend={() => new Promise((done) => setTimeout(done, 1000))}
      image={{ src: "/images/nature/shore-1600.avif", alt: "Waves on a quiet shore" }}
      ways={[
        { icon: <EnvelopeSimpleIcon />, label: "Mail", value: "hello@fieldnote.example", href: "#mail" },
        { icon: <PhoneIcon />, label: "Phone, mornings only", value: "+47 55 01 00 12", href: "#phone" },
        { icon: <MapPinIcon />, label: "The hut", value: "Skuteviken 4, Bergen", href: "#hut" },
      ]}
    />
  );
}
