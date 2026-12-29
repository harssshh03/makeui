"use client";

import { ExpandableText } from "@/components/ui/expandable-text";
import { Panel } from "@/components/ui/kit";

export default function Demo() {
  return (
    <Panel className="max-w-96">
      <h3 className="m-0 mb-2 text-base font-semibold">About this place</h3>
      <ExpandableText>
        The house was built for two brothers who fished for cod. When the harbour moved they left the beds, the stove and forty jars of nails. We have changed as little as we could. The windows are new, the roof does not leak, and the water is warm if
        you light the stove an hour before. There is no road for the last part, so bring boots. In spring you will share the garden with a very confident goat.
      </ExpandableText>
    </Panel>
  );
}
