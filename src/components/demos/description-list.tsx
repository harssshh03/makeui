"use client";

import { DescriptionList } from "@/components/ui/description-list";
import { Face } from "@/components/ui/kit";

export default function Demo() {
  return (
    <DescriptionList
      title="Walk to the still lake"
      note="Written down by Asha Rao"
      items={[
        { label: "When", value: "Saturday 12 September, six in the morning" },
        { label: "How long", value: "14 km, about five hours with a swim" },
        {
          label: "Who",
          value: (
            <span className="flex flex-wrap items-center gap-2">
              {["Asha Rao", "Leo Martin", "Sofia Lind"].map((n) => (
                <span key={n} className="flex items-center gap-1.5">
                  <Face name={n} className="size-6 text-[10px]" />
                  {n.split(" ")[0]}
                </span>
              ))}
            </span>
          ),
        },
        { label: "Start here", value: "60.3913, 5.3221", copy: "60.3913, 5.3221" },
        { label: "Bring", value: "Dry socks. The second bridge is gone, so you will cross the stream." },
      ]}
    />
  );
}
