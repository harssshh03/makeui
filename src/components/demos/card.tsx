"use client";

import * as React from "react";
import { HeartIcon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";
import { Btn } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export default function Demo() {
  const [saved, setSaved] = React.useState(false);
  return (
    <Card
      href="#cabin"
      title="A cabin above the lake"
      note="Two beds, a stove and nobody for miles. The boat is yours to use."
      meta={
        <>
          <b className="font-semibold text-fg">$140</b> a night
        </>
      }
      action={
        <Btn aria-pressed={saved} onClick={() => setSaved(!saved)} className={cn(saved && "bg-brand/14 text-brand-text hover:bg-brand/20")}>
          <HeartIcon weight={saved ? "fill" : "regular"} className="size-4" />
          {saved ? "Saved" : "Save"}
        </Btn>
      }
      media={
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/images/nature/cabin-640.avif" alt="A wooden cabin among trees" />
      }
    />
  );
}
