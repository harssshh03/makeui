"use client";

import * as React from "react";
import { CheckIcon } from "@phosphor-icons/react";

import { Btn, Choice, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface PricingPlan {
  name: string;
  text: string;
  /** Price for a month, when paid monthly. */
  price: number;
  features: string[];
  action: string;
  /** The one most people should take. */
  best?: boolean;
}

export interface PricingProps {
  title: string;
  plans: PricingPlan[];
  /** Part taken off when paid yearly, such as 0.2. */
  saving?: number;
  currency?: string;
  onPick?: (plan: string, yearly: boolean) => void;
  className?: string;
}

/** The prices roll when you change how you pay. What is new in each plan comes first. */
export function Pricing({ title, plans, saving = 0.2, currency = "$", onPick, className }: PricingProps) {
  const [pay, setPay] = React.useState<"month" | "year">("year");
  return (
    <section data-slot="pricing" className={cn("@container w-full rounded-4xl bg-bg p-3 text-sm text-fg", className)}>
      <header className="flex flex-wrap items-end justify-between gap-6 px-5 pt-7 pb-8 @3xl:px-7 @3xl:pt-10">
        <h2 className="m-0 max-w-[14ch] text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-balance @3xl:text-4xl">{title}</h2>
        <Choice
          label="How to pay"
          value={pay}
          onValueChange={setPay}
          options={[
            { value: "month", label: "Monthly" },
            {
              value: "year",
              label: (
                <>
                  Yearly <span className="ml-1.5 text-success">−{Math.round(saving * 100)}%</span>
                </>
              ),
            },
          ]}
        />
      </header>
      <ul className="m-0 grid list-none gap-3 p-0 @xl:grid-cols-3">
        {plans.map((p) => {
          const price = pay === "year" ? p.price * (1 - saving) : p.price;
          return (
            <li key={p.name} className={cn("flex flex-col rounded-[22px] p-6", p.best ? "bg-[color-mix(in_oklab,var(--brand)_14%,var(--bg))]" : "bg-accent")}>
              <h3 className="m-0 text-base font-semibold tracking-[-0.01em]">{p.name}</h3>
              <p className={cn("mt-1 mb-0 min-h-10 leading-snug", p.best ? "text-body" : "text-muted-foreground")}>{p.text}</p>
              <p className="mt-6 mb-0 flex items-baseline gap-1">
                <span className="flex text-4xl leading-none font-semibold tracking-[-0.045em] tabular-nums">
                  {currency}
                  <Swap id={price}>{Number.isInteger(price) ? price : price.toFixed(2)}</Swap>
                </span>
                <span className={p.best ? "text-body" : "text-muted-foreground"}>a month</span>
              </p>
              <ul className="mx-0 mt-6 mb-8 flex list-none flex-col gap-2.5 p-0">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2.5 leading-5">
                    <CheckIcon weight="bold" className={cn("mt-0.5 size-4 shrink-0", p.best ? "text-brand-text" : "text-success")} />
                    {f}
                  </li>
                ))}
              </ul>
              <Btn tone={p.best ? "solid" : "soft"} onClick={() => onPick?.(p.name, pay === "year")} className={cn("mt-auto h-11 w-full text-sm", !p.best && "bg-bg hover:bg-bg/60")}>
                {p.action}
              </Btn>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
