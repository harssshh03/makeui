"use client";

import * as React from "react";
import { CaretDownIcon, CopyIcon, FolderIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";

import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { Btn } from "@/components/ui/kit";

export default function Demo() {
  const [grid, setGrid] = React.useState(true);
  const [ruler, setRuler] = React.useState(false);
  return (
    <DropdownMenu
      items={[
        { label: "Rename", icon: <PencilSimpleIcon className="size-4.5" />, shortcut: "F2" },
        { label: "Make a copy", icon: <CopyIcon className="size-4.5" />, shortcut: "Ctrl D" },
        {
          type: "menu",
          label: "Move to",
          icon: <FolderIcon className="size-4.5" />,
          items: [{ label: "Harbor project" }, { label: "Old drawings" }, { type: "line" }, { label: "New folder…" }],
        },
        { type: "line" },
        { type: "title", label: "Show" },
        { type: "check", label: "Grid", checked: grid, onCheckedChange: setGrid },
        { type: "check", label: "Rulers", checked: ruler, onCheckedChange: setRuler },
        { type: "line" },
        { label: "Delete", icon: <TrashIcon className="size-4.5" />, danger: true },
      ]}
    >
      <Btn className="h-10 bg-bg px-4 text-sm shadow-[var(--shadow-tactile-surface)]">
        Floor plan
        <CaretDownIcon weight="bold" className="size-3.5 text-muted-foreground" />
      </Btn>
    </DropdownMenu>
  );
}
