"use client";

import { CaretRightIcon } from "@phosphor-icons/react";

import { Btn, field } from "@/components/ui/kit";
import { SheetStack } from "@/components/ui/sheet-stack";

function Go({ name, note, onClick }: { name: string; note: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className="-mx-2 flex h-14 cursor-pointer items-center gap-3 rounded-2xl border-0 bg-transparent px-2 text-left text-fg outline-none transition-colors hover:bg-accent focus-visible:bg-accent">
      <span className="flex flex-1 flex-col">
        <span className="font-medium">{name}</span>
        <span className="text-[13px] text-muted-foreground">{note}</span>
      </span>
      {onClick ? <CaretRightIcon weight="bold" className="size-3.5 text-muted-foreground" /> : null}
    </button>
  );
}

export default function Demo() {
  return (
    <SheetStack
      defaultOpen={["order", "address"]}
      pages={[
        {
          id: "order",
          title: "Your order",
          content: (open) => (
            <div className="flex flex-col">
              <Go name="Two linen shirts" note="Blue and white, size M" />
              <Go name="Deliver to" note="Harbor Street 12" onClick={() => open("address")} />
              <Go name="Pay with" note="Card ending 4412" onClick={() => open("card")} />
            </div>
          ),
        },
        {
          id: "address",
          title: "Deliver to",
          content: (open) => (
            <div className="flex flex-col">
              <Go name="Home" note="Harbor Street 12" />
              <Go name="Studio" note="Mill Lane 3, second floor" />
              <Go name="New address" note="Somewhere else this time" onClick={() => open("new")} />
            </div>
          ),
        },
        {
          id: "card",
          title: "Pay with",
          content: () => (
            <div className="flex flex-col">
              <Go name="Card ending 4412" note="Until 08/28" />
              <Go name="Bank transfer" note="Takes a day" />
            </div>
          ),
        },
        {
          id: "new",
          title: "New address",
          content: () => (
            <div className="flex flex-col gap-2.5">
              <input aria-label="Street" placeholder="Street and number" className={field} />
              <input aria-label="Town" placeholder="Town" className={field} />
              <Btn tone="solid" className="h-10">
                Save
              </Btn>
            </div>
          ),
        },
      ]}
    />
  );
}
