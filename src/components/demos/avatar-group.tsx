"use client";

import { AvatarGroup } from "@/components/ui/avatar-group";

export default function Demo() {
  return (
    <div className="flex flex-col items-center gap-3 pt-6">
      <AvatarGroup
        size={52}
        max={5}
        people={["Asha Rao", "Leo Martin", "Mina Okafor", "Dev Patel", "Sofia Lind", "Tom Ito", "Ruth Cole"].map((name) => ({ name }))}
      />
      <p className="m-0 text-sm text-body">7 people are editing</p>
    </div>
  );
}
