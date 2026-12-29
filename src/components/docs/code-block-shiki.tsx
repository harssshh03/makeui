import { codeToHtml } from "shiki";
import { CodeBlock } from "@/components/docs/code-block";

export async function ShikiCodeBlock({
  code,
  lang = "tsx",
  filename,
  className,
}: {
  code: string;
  lang?: string;
  filename?: string;
  className?: string;
}) {
  const highlightedHtml = await codeToHtml(code, {
    lang,
    themes: {
      light: "github-light",
      dark: "github-dark-default",
    },
    defaultColor: false,
  });

  return (
    <CodeBlock
      code={code}
      filename={filename}
      highlightedHtml={highlightedHtml}
      className={className}
    />
  );
}
