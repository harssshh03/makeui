"use client";

import { AvatarUpload } from "@/components/ui/avatar-upload";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  return (
    <Panel className="max-w-80 p-6">
      <AvatarUpload src="/images/nature/cabin-1600.avif" onSave={() => {}} />
    </Panel>
  );
}
