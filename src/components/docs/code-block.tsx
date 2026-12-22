"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export function CodeBlock({
  code,
  filename,
  highlightedHtml,
  className,
}: {
  code: string;
  filename?: string;
  highlightedHtml?: string;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        "max-w-full overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-tactile-surface)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2 border-b border-dashed border-line bg-bg px-3.5 py-2">
        <span className="truncate font-mono text-xs text-muted">
          {filename ?? "code"}
        </span>
        <button
          type="button"
          onClick={() => void copy()}
          aria-label={copied ? "Copied" : "Copy code"}
          className="inline-flex min-h-[44px] sm:min-h-[32px] shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-surface px-2.5 py-1 text-xs font-medium text-fg ring-1 ring-line transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring/35"
        >
          {copied ? (
            <>
              <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5 text-muted" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>

      {highlightedHtml ? (
        <div
          className="max-h-[480px] w-full overflow-auto bg-surface p-4 font-mono text-xs leading-relaxed [&>pre]:!m-0 [&>pre]:!bg-transparent [&>pre]:!p-0"
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre className="max-h-[480px] w-full overflow-auto bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
          <code className="bg-transparent p-0 font-mono text-fg">{code}</code>
        </pre>
      )}
    </div>
  );
}
