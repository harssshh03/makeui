"use client";

import { Textarea } from "@/components/ui/textarea";

export default function Demo() {
  return (
    <div className="w-full max-w-88">
      <Textarea
        aria-label="What happened"
        placeholder="Tell us what happened"
        limit={180}
        defaultValue="The parcel came on Tuesday, but the lamp inside had a crack along the base. I kept the box and took two pictures."
      />
    </div>
  );
}
