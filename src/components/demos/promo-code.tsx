"use client";

import { PromoCode } from "@/components/ui/promo-code";

export default function Demo() {
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-3">
      <PromoCode
        lines={[
          { label: "Red gloves, large", amount: 38 },
          { label: "Notebook that likes rain", amount: 16.5 },
          { label: "Sending it to you", amount: 4.9 },
        ]}
        onCheck={async (code) => {
          await new Promise((done) => setTimeout(done, 700));
          return code === "RAIN20" ? 0.2 : null;
        }}
      />
      <p className="m-0 text-[13px] text-muted-foreground">RAIN20 works. Nothing else does.</p>
    </div>
  );
}
