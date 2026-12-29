"use client";

import { ChatCircleIcon, EnvelopeSimpleIcon, PrinterIcon, QrCodeIcon } from "@phosphor-icons/react";

import { ShareSheet } from "@/components/ui/share-sheet";

export default function Demo() {
  return (
    <ShareSheet
      title="Walks near Mirror Lake"
      url="https://walks.example/mirror-lake"
      people={["Asha Rao", "Leo Martin", "Mina Okafor", "Tom Ito", "Sofia Lind"]}
      apps={[
        { name: "Mail", icon: <EnvelopeSimpleIcon className="size-5" /> },
        { name: "Message", icon: <ChatCircleIcon className="size-5" /> },
        { name: "QR code", icon: <QrCodeIcon className="size-5" /> },
        { name: "Print", icon: <PrinterIcon className="size-5" /> },
      ]}
    />
  );
}
