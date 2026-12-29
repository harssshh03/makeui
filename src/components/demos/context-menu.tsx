"use client";

import * as React from "react";
import { ArrowsOutSimpleIcon, CopyIcon, HeartIcon, TrashIcon } from "@phosphor-icons/react";

import { ContextMenu } from "@/components/ui/context-menu";

export default function Demo() {
  const [liked, setLiked] = React.useState(false);
  return (
    <ContextMenu
      className="rounded-3xl"
      items={[
        { label: "Open", icon: <ArrowsOutSimpleIcon className="size-4.5" /> },
        { label: "Copy picture", icon: <CopyIcon className="size-4.5" />, shortcut: "Ctrl C" },
        { type: "check", label: "Favourite", checked: liked, onCheckedChange: setLiked },
        { type: "line" },
        { label: "Remove", icon: <TrashIcon className="size-4.5" />, danger: true },
      ]}
    >
      <figure className="relative m-0 w-72 overflow-hidden rounded-3xl shadow-[var(--shadow-tactile-surface)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/nature/poppies-640.avif" alt="Poppies in long grass" className="block aspect-[4/3] w-full object-cover" />
        <figcaption className="absolute right-3 bottom-3 rounded-full bg-black/45 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">Right click me</figcaption>
        {liked ? <HeartIcon weight="fill" className="absolute top-4 right-4 size-5 text-white drop-shadow" /> : null}
      </figure>
    </ContextMenu>
  );
}
