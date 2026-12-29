import { CopyButton } from "@/components/site/copy-button";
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
  const body = "max-h-[30rem] w-full overflow-auto px-4 pb-4 font-mono text-[13px] leading-relaxed";
  return (
    <div className={cn("relative max-w-full overflow-hidden rounded-2xl bg-tray", className)}>
      <div className="flex h-11 items-center justify-between gap-2 pr-1.5 pl-4">
        <span className="truncate text-xs text-muted">{filename ?? "Example"}</span>
        <CopyButton text={code} label="Copy code" />
      </div>
      {highlightedHtml ? (
        <div
          tabIndex={0}
          className={cn(body, "[&>pre]:!m-0 [&>pre]:!bg-transparent [&>pre]:!p-0 [&>pre]:!outline-none")}
          dangerouslySetInnerHTML={{ __html: highlightedHtml }}
        />
      ) : (
        <pre tabIndex={0} className={cn(body, "m-0 text-fg")}>
          <code>{code}</code>
        </pre>
      )}
    </div>
  );
}
