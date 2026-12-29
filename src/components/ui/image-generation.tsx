"use client";

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeftIcon, ArrowsClockwiseIcon, DownloadSimpleIcon } from "@phosphor-icons/react";

import { Btn, Glow, settle, still, Swap } from "@/components/ui/kit";
import { cn } from "@/lib/utils";

export interface GeneratedImage {
  id: string;
  /** Leave it out until there is something to show. */
  src?: string;
  /** 0 to 1. The picture gets sharper on the way. */
  progress: number;
  /** What is in the picture. */
  alt: string;
}

export interface ImageGenerationProps {
  prompt: string;
  /** One, two or four fit best. */
  images: GeneratedImage[];
  /** Called with the picture people want more of. */
  onMore?: (image: GeneratedImage) => void;
  /** Starts over with the same prompt. */
  onAgain?: () => void;
  className?: string;
}

/** Pictures coming into focus. Press one to look closer, keep it, or ask for more like it. */
export function ImageGeneration({ prompt, images, onMore, onAgain, className }: ImageGenerationProps) {
  const reduced = useReducedMotion();
  const spring = reduced ? still : ({ ...settle, duration: 0.45 } as const);
  const id = React.useId();
  const [open, setOpen] = React.useState<string | null>(null);
  const big = images.find((i) => i.id === open);
  const total = images.reduce((sum, i) => sum + Math.min(1, i.progress), 0) / (images.length || 1);
  const done = total >= 1;

  return (
    <section
      data-slot="image-generation"
      aria-busy={!done}
      className={cn(
        "w-full max-w-md rounded-3xl bg-bg p-2.5 text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <div className="relative aspect-square">
        <ul
          className={cn(
            "m-0 grid size-full list-none gap-1.5 p-0",
            images.length > 1 && "grid-cols-2",
            images.length > 2 && "grid-rows-2",
          )}
        >
          {images.map((image) => (
            <li key={image.id} className="min-h-0 min-w-0">
              <motion.button
                type="button"
                layoutId={`${id}-${image.id}`}
                disabled={image.progress < 1}
                onClick={() => setOpen(image.id)}
                aria-label={image.progress < 1 ? `Picture on its way, ${Math.round(image.progress * 100)}%` : `Look closer: ${image.alt}`}
                transition={spring}
                style={{ borderRadius: 14, visibility: open === image.id ? "hidden" : undefined }}
                className="group/pic relative block size-full cursor-pointer overflow-hidden border-0 bg-accent p-0 outline-none disabled:cursor-default focus-visible:shadow-[var(--focus-ring)]"
              >
                <Resolve image={image} />
              </motion.button>
            </li>
          ))}
        </ul>
        <AnimatePresence>
          {big ? (
            <motion.div
              key={big.id}
              layoutId={`${id}-${big.id}`}
              transition={spring}
              style={{ borderRadius: 14 }}
              className="absolute inset-0 z-10 overflow-hidden bg-accent"
            >
              <Resolve image={big} />
              <Btn
                autoFocus
                onClick={() => setOpen(null)}
                onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
                className="absolute top-2.5 left-2.5 rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/60"
              >
                <ArrowLeftIcon weight="bold" className="size-3.5" aria-hidden="true" />
                All {images.length}
              </Btn>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex min-h-12 items-center gap-3 px-2 pt-2.5">
        <p role="status" className="m-0 min-w-0 flex-1">
          <span className="block truncate font-medium">{prompt}</span>
          <span className="block h-5 text-[13px] text-muted-foreground">
            <Swap id={big ? "big" : done ? "done" : "busy"}>
              {big ? big.alt : done ? `${images.length} pictures` : <Glow>{`Painting, ${Math.round(total * 100)}%`}</Glow>}
            </Swap>
          </span>
        </p>
        {big?.src ? (
          <>
            <a
              href={big.src}
              download
              aria-label="Download"
              className="grid size-9 place-items-center rounded-xl text-body outline-none transition-colors hover:bg-accent hover:text-fg focus-visible:shadow-[var(--focus-ring)]"
            >
              <DownloadSimpleIcon weight="bold" className="size-4" aria-hidden="true" />
            </a>
            <Btn
              tone="solid"
              onClick={() => {
                setOpen(null);
                onMore?.(big);
              }}
            >
              More like this
            </Btn>
          </>
        ) : onAgain ? (
          <Btn disabled={!done} onClick={onAgain}>
            <ArrowsClockwiseIcon weight="bold" className="size-3.5" aria-hidden="true" />
            Again
          </Btn>
        ) : null}
      </div>
    </section>
  );
}

/** Draws the picture with only a few dots at first, then more and more, the way it is really made. */
function Resolve({ image }: { image: GeneratedImage }) {
  const { src, progress } = image;
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [picture, setPicture] = React.useState<HTMLImageElement | null>(null);
  const done = progress >= 1;
  const dots = Math.round(3 * 2 ** (Math.min(1, progress) * 6));

  React.useEffect(() => {
    if (!src) return;
    const next = new Image();
    let gone = false;
    next.onload = () => !gone && setPicture(next);
    next.src = src;
    return () => {
      gone = true;
    };
  }, [src]);

  React.useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx || !picture) return;
    el.width = el.height = dots;
    const side = Math.min(picture.naturalWidth, picture.naturalHeight);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(picture, (picture.naturalWidth - side) / 2, (picture.naturalHeight - side) / 2, side, side, 0, 0, dots, dots);
  }, [dots, picture]);

  return (
    <>
      <canvas
        ref={canvas}
        width={1}
        height={1}
        aria-hidden="true"
        style={{ opacity: picture ? 1 : 0, filter: `blur(${(1 - Math.min(1, progress)) * 14}px)` }}
        className="absolute inset-0 block size-full scale-110 transition-[opacity,filter] duration-500"
      />
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- plain img, so this works in any React app
        <img
          src={src}
          alt={done ? image.alt : ""}
          draggable={false}
          className={cn(
            "absolute inset-0 block size-full object-cover transition-[opacity,scale] duration-700 ease-out group-hover/pic:scale-[1.03] motion-reduce:transition-none",
            done && picture ? "opacity-100" : "opacity-0",
          )}
        />
      ) : null}
    </>
  );
}
