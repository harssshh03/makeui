"use client";

import * as React from "react";
import { ComponentPreview } from "@/components/docs/component-preview";
import { CodeBlock } from "@/components/docs/code-block";

export function DocsTabs({
  slug,
  source,
  highlightedHtml,
  filename,
}: {
  slug: string;
  source: string;
  highlightedHtml?: string;
  filename: string;
}) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");

  return (
    <div className="space-y-4">
      <div className="inline-flex rounded-lg bg-surface p-1 ring-1 ring-line">
        {(["preview", "code"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setTab(item)}
            className={`min-h-[44px] sm:min-h-[36px] cursor-pointer rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors ${
              tab === item
                ? "bg-bg text-fg shadow-[var(--shadow-tactile-surface)] ring-1 ring-line"
                : "text-muted hover:text-fg"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {tab === "preview" ? (
        <div className="flex min-h-64 w-full items-center justify-center rounded-2xl border border-dashed border-line bg-surface/35 p-4 sm:p-10">
          <ComponentPreview slug={slug} />
        </div>
      ) : (
        <CodeBlock
          code={source}
          filename={filename}
          highlightedHtml={highlightedHtml}
        />
      )}
    </div>
  );
}
