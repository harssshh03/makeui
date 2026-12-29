"use client";

import { LeafIcon } from "@phosphor-icons/react";

import { DocsSite, type DocsPage } from "@/components/ui/docs-site";

const PAGES: DocsPage[] = [
  {
    id: "first",
    group: "Start",
    title: "Your first notebook",
    intro: "Five minutes, one phone and something to look at. That is all you need.",
    parts: [
      { id: "get", title: "Get the app", body: <p>Look for Fieldnote in your phone’s store. It is about as big as two photos, so any connection will do.</p> },
      {
        id: "write",
        title: "Write something",
        body: (
          <ol>
            <li>Press the big round button.</li>
            <li>Say or type what you see.</li>
            <li>Put the phone away. It is already saved.</li>
          </ol>
        ),
      },
      { id: "share", title: "Share it", body: <p>Open the notebook, press the two faces on top and pick a person. They see new notes as soon as you both have a signal.</p> },
    ],
  },
  {
    id: "offline",
    group: "Start",
    title: "Out of range",
    intro: "What happens between the last mast and the next one.",
    parts: [
      { id: "saved", title: "Where notes wait", body: <p>On your phone, in the order you wrote them. The small number on the leaf is how many are waiting.</p> },
      { id: "clash", title: "When two people write at once", body: <p>Both notes are kept, one under the other, with a name on each. Nobody is overwritten.</p> },
    ],
  },
  {
    id: "api",
    group: "For builders",
    title: "Write from code",
    intro: "Weather stations, cameras and scripts can write notes too.",
    parts: [
      {
        id: "key",
        title: "Make a key",
        body: (
          <p>
            Open settings and make one key per machine. Keep it in <code>FIELDNOTE_KEY</code>, never in your code.
          </p>
        ),
      },
      {
        id: "send",
        title: "Send a note",
        body: (
          <>
            <p>One call is one note. Leave out the time and we use now.</p>
            <pre>{`await notebook("valley").write({\n  place: "Upper gate",\n  text: "4 degrees, light rain",\n});`}</pre>
          </>
        ),
      },
      { id: "limits", title: "How much is too much", body: <p>A hundred notes a minute for each key. More than that and we ask you to wait a little.</p> },
    ],
  },
  { id: "hooks", group: "For builders", title: "Get told about notes", intro: "We knock on your door when something new is written.", parts: [{ id: "set", title: "Give us an address", body: <p>Any address that starts with https works. We send the note, and try again for a day if you do not answer.</p> }] },
];

export default function Demo() {
  return (
    <DocsSite
      pages={PAGES}
      logo={
        <span className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em]">
          <LeafIcon weight="fill" className="size-5 text-success" />
          Fieldnote guides
        </span>
      }
    />
  );
}
