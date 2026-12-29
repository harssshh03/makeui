"use client";

import * as React from "react";
import { motion } from "motion/react";
import { CameraIcon, MagnifyingGlassMinusIcon, MagnifyingGlassPlusIcon } from "@phosphor-icons/react";

import { Btn, settle, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface AvatarUploadProps {
  /** Picture to start with. */
  src?: string;
  /** Runs when the crop is kept, with a square image. */
  onSave: (image: Blob) => void;
  /** Size of the round window in pixels. */
  size?: number;
  className?: string;
}

/** Drop a picture, then drag and zoom until it sits right. It can never leave a gap at the edge. */
export function AvatarUpload({ src, onSave, size = 176, className }: AvatarUploadProps) {
  const [url, setUrl] = React.useState(src);
  const [shape, setShape] = React.useState({ w: 1, h: 1 });
  const [zoom, setZoom] = React.useState(1.2);
  const [spot, setSpot] = React.useState({ x: 0, y: 0 });
  const [over, setOver] = React.useState(false);
  const [saved, setSaved] = React.useState(false);
  const picture = React.useRef<HTMLImageElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const drag = React.useRef<{ x: number; y: number } | null>(null);
  const made = React.useRef<string | null>(null);
  React.useEffect(() => () => void (made.current && URL.revokeObjectURL(made.current)), []);

  const fit = size / Math.min(shape.w, shape.h);
  const hold = (next: { x: number; y: number }, z = zoom) => {
    const mx = Math.max(0, (shape.w * fit * z - size) / 2);
    const my = Math.max(0, (shape.h * fit * z - size) / 2);
    return { x: Math.min(mx, Math.max(-mx, next.x)), y: Math.min(my, Math.max(-my, next.y)) };
  };
  const move = (next: { x: number; y: number }, z = zoom) => {
    setSaved(false);
    setZoom(z);
    setSpot(hold(next, z));
  };
  const take = (file?: File) => {
    if (!file?.type.startsWith("image/")) return;
    if (made.current) URL.revokeObjectURL(made.current);
    made.current = URL.createObjectURL(file);
    setUrl(made.current);
    move({ x: 0, y: 0 }, 1);
  };
  const save = () => {
    const img = picture.current;
    if (!img) return;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 512;
    const scale = (fit * zoom * 512) / size;
    canvas
      .getContext("2d")
      ?.drawImage(img, 256 + (spot.x * 512) / size - (shape.w * scale) / 2, 256 + (spot.y * 512) / size - (shape.h * scale) / 2, shape.w * scale, shape.h * scale);
    canvas.toBlob((blob) => {
      if (!blob) return;
      onSave(blob);
      setSaved(true);
    }, "image/webp");
  };

  return (
    <div
      data-slot="avatar-upload"
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        take(e.dataTransfer.files[0]);
      }}
      className={cn("flex w-full flex-col items-center gap-4 text-sm text-fg", className)}
    >
      <input ref={input} type="file" accept="image/*" aria-label="Choose a picture" className="sr-only" tabIndex={-1} onChange={(e) => take(e.target.files?.[0])} />
      <motion.div
        animate={{ scale: over ? 1.05 : 1 }}
        transition={settle}
        style={{ width: size, height: size }}
        className={cn("relative overflow-hidden rounded-full bg-accent", over && "bg-brand/25 opacity-80")}
      >
        {url ? (
          <div
            role="group"
            tabIndex={0}
            aria-label="Picture. Use the arrow keys to move it"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { x: e.clientX - spot.x, y: e.clientY - spot.y };
            }}
            onPointerMove={(e) => drag.current && move({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y })}
            onPointerUp={() => (drag.current = null)}
            onKeyDown={(e) => {
              const by = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
              if (!by) return;
              e.preventDefault();
              move({ x: spot.x + by[0]!, y: spot.y + by[1]! });
            }}
            className="absolute inset-0 cursor-grab touch-none rounded-full outline-none focus-visible:brightness-110 active:cursor-grabbing"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={picture}
              src={url}
              alt=""
              draggable={false}
              onLoad={(e) => setShape({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
              style={{ width: shape.w * fit, height: shape.h * fit, transform: `translate(calc(-50% + ${spot.x}px), calc(-50% + ${spot.y}px)) scale(${zoom})` }}
              className="pointer-events-none absolute top-1/2 left-1/2 max-w-none select-none"
            />
          </div>
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="grid size-full cursor-pointer place-items-center border-0 bg-transparent text-muted-foreground outline-none">
            <CameraIcon className="size-7" />
          </button>
        )}
      </motion.div>
      <label className="flex w-full max-w-56 items-center gap-3 text-muted-foreground">
        <MagnifyingGlassMinusIcon className="size-4.5" />
        <input
          type="range"
          aria-label="Zoom"
          min={1}
          max={3}
          step={0.01}
          disabled={!url}
          value={zoom}
          onChange={(e) => {
            const z = Number(e.target.value);
            move({ x: (spot.x * z) / zoom, y: (spot.y * z) / zoom }, z);
          }}
          className="h-1 flex-1 cursor-pointer accent-[var(--brand)]"
        />
        <MagnifyingGlassPlusIcon className="size-4.5" />
      </label>
      <div className="flex gap-2">
        <Btn onClick={() => input.current?.click()}>Other picture</Btn>
        <Btn tone="solid" disabled={!url} onClick={save}>
          <Swap id={saved ? "yes" : "no"}>{saved ? "Saved" : "Use this"}</Swap>
        </Btn>
      </div>
    </div>
  );
}
