"use client";

import { Makeui } from "@/components/ui/brand-marks";
import { DocsSite, type DocsPage } from "@/components/ui/docs-site";

const PAGES: DocsPage[] = [
  {
    id: "first",
    group: "Start",
    title: "Your first piece",
    intro: "One command, and the code is in your project. From then on it is yours.",
    parts: [
      {
        id: "need",
        title: "What you need",
        body: (
          <p>
            A project with React and Tailwind CSS v4. If <code>npx shadcn init</code> ran in it once, you are ready.
          </p>
        ),
      },
      {
        id: "add",
        title: "Add it",
        body: (
          <>
            <p>
              Put the name of any piece in place of <code>button</code>. Everything it needs comes along.
            </p>
            <pre>npx shadcn@latest add https://makeui.xyz/r/button.json</pre>
          </>
        ),
      },
      {
        id: "use",
        title: "Use it",
        body: <pre>{`import { Button } from "@/components/ui/button";\n\n<Button onClick={save}>Save</Button>`}</pre>,
      },
    ],
  },
  {
    id: "look",
    group: "Start",
    title: "Make it look like you",
    intro: "Every colour is a variable. Change a few, and all the pieces follow.",
    parts: [
      {
        id: "key",
        title: "The main colour",
        body: (
          <>
            <p>
              Buttons, checks and sliders use <code>--key</code>. Words on top of it use <code>--key-fg</code>.
            </p>
            <pre>{`:root {\n  --key: #5c60e4;\n  --key-fg: #ffffff;\n}`}</pre>
          </>
        ),
      },
      {
        id: "dark",
        title: "Dark mode",
        body: (
          <p>
            Put the class <code>dark</code> on the page. The pieces have both sets of colours in them already.
          </p>
        ),
      },
    ],
  },
  {
    id: "agents",
    group: "For builders",
    title: "Let an agent do it",
    intro: "The library can be read by machines too, without a browser.",
    parts: [
      {
        id: "list",
        title: "The whole list",
        body: (
          <p>
            <code>makeui.xyz/llms.txt</code> names every piece, says what it does and where its page is.
          </p>
        ),
      },
      {
        id: "page",
        title: "One page as plain text",
        body: (
          <p>
            Put <code>.md</code> behind the address of a piece, and you get its code and its props without the rest.
          </p>
        ),
      },
    ],
  },
  {
    id: "license",
    group: "For builders",
    title: "What you may do",
    intro: "MIT. Use the pieces in anything, also in paid work.",
    parts: [{ id: "change", title: "Changing the code", body: <p>Please do. There is no package to wait for, so what you change stays changed.</p> }],
  },
];

export default function Demo() {
  return (
    <DocsSite
      pages={PAGES}
      logo={
        <span className="flex items-center gap-2 text-base font-semibold tracking-[-0.03em]">
          <Makeui className="size-6.5" />
          makeui docs
        </span>
      }
    />
  );
}
