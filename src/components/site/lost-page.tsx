import * as React from "react";
import Link from "next/link";

import { Muse } from "@/components/brand/muse";
import { Photo } from "@/components/site/photo";
import { Button } from "@/components/ui/button";

/** The 404 page. The zero is a window with a better view, and the muse comes along while you look. */
export function LostPage() {
  return (
    <main id="content" className="relative isolate flex min-h-[36rem] flex-1 flex-col items-center justify-center overflow-hidden px-4 py-16 text-center">
      <p
        aria-hidden="true"
        className="display m-0 flex items-end gap-[0.05em] text-[clamp(8rem,27vw,19rem)] leading-[0.74] text-fg"
      >
        4
        <span className="arch window-open relative block h-[0.73em] w-[0.56em] overflow-hidden !rounded-b-[0.09em]">
          <Photo name="cabin" alt="" eager sizes="320px" className="absolute inset-0 object-[72%_50%] dark:hidden" />
          <Photo name="stars" alt="" sizes="320px" className="absolute inset-0 hidden dark:block" />
        </span>
        4
      </p>
      <Muse className="-z-10" />

      <h1 className="heading mt-14 mb-0 text-2xl text-fg">This page wandered off</h1>
      <p className="mt-2 mb-0 max-w-sm text-[15px] text-body">
        The link may be old, or it may have a typo. The rest of the library is right here.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        <Button className="h-11 rounded-full px-6" render={<Link href="/" className="no-underline" />}>
          Go home
        </Button>
        <Button
          variant="muted"
          className="h-11 rounded-full px-5"
          render={<Link href="/components" className="no-underline" />}
        >
          Browse components
        </Button>
      </div>
    </main>
  );
}
