"use client";

import * as React from "react";
import Link from "next/link";
import { CheckIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";

import { ActionSwap, type SwapAction } from "@/components/ui/action-swap";
import { CelebrateButton } from "@/components/ui/celebrate-button";
import { CopyButton } from "@/components/ui/copy-button";
import { HoldToConfirm } from "@/components/ui/hold-to-confirm";
import { QuantityMorph } from "@/components/ui/quantity-morph";
import { Rating } from "@/components/ui/rating";
import { getComponentMeta } from "@/lib/components-catalog";
import { REGISTRY_BASE_URL } from "@/lib/site-config";

function Like() {
  const [on, setOn] = React.useState(false);
  return (
    <CelebrateButton on={on} onChange={setOn} label={on ? "Take your like back" : "Like"} className="h-11">
      {on ? 129 : 128}
    </CelebrateButton>
  );
}

const FOLLOW: SwapAction[] = [
  { id: "follow", label: "Follow", icon: <PlusIcon weight="bold" className="size-4" /> },
  { id: "following", label: "Following", icon: <CheckIcon weight="bold" className="size-4" />, tone: "quiet" },
];

function Follow() {
  const [value, setValue] = React.useState("follow");
  return <ActionSwap actions={FOLLOW} value={value} onPress={(a) => setValue(a.id === "follow" ? "following" : "follow")} />;
}

function Stars() {
  const [value, setValue] = React.useState(3);
  return <Rating label="Rate this page" size={24} value={value} onValueChange={setValue} />;
}

function Bag() {
  const [value, setValue] = React.useState(0);
  return <QuantityMorph item="Red gloves" value={value} onValueChange={setValue} className="[zoom:.92]" />;
}

const Copy = () => <CopyButton value={`npx shadcn@latest add ${REGISTRY_BASE_URL}/button.json`} label="Copy" className="h-11 rounded-full px-5" />;

const Hold = () => <HoldToConfirm label="Hold to delete" doneLabel="Deleted" icon={<TrashIcon weight="bold" className="size-4" />} onConfirm={() => undefined} className="[zoom:.92]" />;

const PIECES: [slug: string, Piece: () => React.ReactNode][] = [
  ["celebrate-button", Like],
  ["action-swap", Follow],
  ["rating", Stars],
  ["quantity-morph", Bag],
  ["copy-button", Copy],
  ["hold-to-confirm", Hold],
];

/** Six small pieces, one tap each. All tiles are the same size, and all controls are 44px tall. */
export function TouchStrip() {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 max-[350px]:grid-cols-1 sm:grid-cols-3 xl:grid-cols-6">
      {PIECES.map(([slug, Piece]) => (
        <li key={slug} className="flex h-36 min-w-0 flex-col items-center rounded-3xl bg-tray">
          <div className="grid w-full flex-1 place-items-center px-2 pt-4">
            <Piece />
          </div>
          <Link
            href={`/components/${slug}`}
            className="mb-2 rounded-full px-3 py-1.5 text-[13px] text-muted no-underline outline-none transition-colors hover:text-fg focus-visible:text-fg focus-visible:shadow-none"
          >
            {getComponentMeta(slug)?.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
