"use client";

import { Content } from "@/components/ui/content";
import { Face } from "@/components/ui/kit";

export default function Demo() {
  return (
    <Content
      title="How to write when your hands are cold"
      by={
        <span className="flex items-center gap-2.5">
          <Face name="Tom Ito" className="size-7 text-[11px]" />
          Tom Ito, four minutes
        </span>
      }
      sections={[
        {
          id: "short",
          title: "Keep it short",
          body: (
            <>
              <p>
                The first rule is that nobody writes well below zero. So do not try. Write <strong>the thing, the place and the time</strong>, and leave the rest for the evening.
              </p>
              <p>“Heron, second bend, 6:42” is a whole story if you were there.</p>
            </>
          ),
        },
        {
          id: "warm",
          title: "Warm the pen",
          body: (
            <>
              <p>Ink gives up before you do. Keep one pen in your hand and one in your armpit, and swap them. A pencil never gives up at all.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/nature/mist-1600.avif" alt="Morning fog between trees" />
              <blockquote>The best notes I have are the ugly ones.</blockquote>
            </>
          ),
        },
        {
          id: "evening",
          title: "Finish it inside",
          body: (
            <p>
              Sit down the same evening, while your legs still remember the hill. Tomorrow you will not know what “soft, left, twice” means. There is more on this in <a href="#evening-notes">evening notes</a>.
            </p>
          ),
        },
      ]}
    />
  );
}
