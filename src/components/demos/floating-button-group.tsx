"use client";

import { CameraIcon, MicrophoneIcon, NoteIcon } from "@phosphor-icons/react";

import { FloatingButtonGroup } from "@/components/ui/floating-button-group";

export default function Demo() {
  return (
    <div className="flex h-72 w-full max-w-64 items-end justify-end">
      <FloatingButtonGroup
        defaultOpen
        onPress={() => undefined}
        actions={[
          { id: "note", label: "Note", icon: <NoteIcon weight="bold" /> },
          { id: "photo", label: "Photo", icon: <CameraIcon weight="bold" /> },
          { id: "voice", label: "Voice", icon: <MicrophoneIcon weight="bold" /> },
        ]}
      />
    </div>
  );
}
