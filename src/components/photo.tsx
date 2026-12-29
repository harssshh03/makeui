import * as React from "react";

import { cn } from "@/lib/utils";

/** Every picture on the site, with the words a screen reader gets. Files are in public/images/nature. */
export const PHOTOS = {
  valley: "A river valley at dawn, with cliffs and pines in teal haze",
  stars: "The Milky Way over a snowy ridge",
  hills: "Layers of soft hills under a peach sky",
  cabin: "A boathouse on a still mountain lake",
  lake: "A rowing boat crossing a green alpine lake",
  mist: "Pine forest climbing into mist",
  poppies: "Poppies in a field of tall grass",
  shore: "A low sun over a turquoise shore",
  dusk: "Pink dusk over a rocky beach",
  lavender: "Lavender beside a lake at sunset",
  peak: "A snowy peak above the clouds",
  cove: "Forest meeting bright blue water, from above",
} as const;

export type PhotoName = keyof typeof PHOTOS;

export const photoSrc = (name: PhotoName, width: 640 | 1600 | 3840 = 640) =>
  `/images/nature/${name}-${width}.avif`;

/** A nature photo. The browser picks 640, 1600 or 3840 pixels from `sizes`. */
export function Photo({
  name,
  sizes = "100vw",
  eager = false,
  alt = PHOTOS[name],
  className,
  ...props
}: Omit<React.ComponentProps<"img">, "src" | "srcSet"> & {
  name: PhotoName;
  /** Load right away. For pictures at the top of a page. */
  eager?: boolean;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={photoSrc(name, 1600)}
      srcSet={`${photoSrc(name, 640)} 640w, ${photoSrc(name, 1600)} 1600w, ${photoSrc(name, 3840)} 3840w`}
      sizes={sizes}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={cn("size-full object-cover", className)}
      {...props}
    />
  );
}
