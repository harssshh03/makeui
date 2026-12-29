"use client";

import * as React from "react";
import { TrashIcon } from "@phosphor-icons/react";

import { ConfirmPopover } from "@/components/ui/confirm-popover";
import { Btn, Panel } from "@/components/ui/kit";

export default function Demo() {
  const [albums, setAlbums] = React.useState(["Harbor at dawn", "Winter walks", "Kitchen"]);
  return (
    <Panel className="flex max-w-80 flex-col gap-1 p-3">
      {albums.map((name) => (
        <div key={name} className="flex h-12 items-center justify-between rounded-2xl pr-1 pl-3">
          <span className="font-medium">{name}</span>
          <ConfirmPopover danger title={`Delete ${name}?`} note="The photos stay in your library." confirm="Delete" cancel="Keep" onConfirm={() => setAlbums((a) => a.filter((n) => n !== name))}>
            <Btn size="icon" tone="quiet" aria-label={`Delete ${name}`}>
              <TrashIcon className="size-4.5" />
            </Btn>
          </ConfirmPopover>
        </div>
      ))}
      {albums.length === 0 ? (
        <div className="grid h-24 place-items-center">
          <Btn onClick={() => setAlbums(["Harbor at dawn", "Winter walks", "Kitchen"])}>Bring them back</Btn>
        </div>
      ) : null}
    </Panel>
  );
}
