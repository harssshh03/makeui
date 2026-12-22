import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { codeToHtml } from "shiki";

import { Frame, FrameSection } from "@/components/frame";
import { SiteFooter, SiteHeader, TopDotBand } from "@/components/site-chrome";
import { DocsTabs } from "@/components/docs/docs-tabs";
import { InstallCommand } from "@/components/docs/install-command";
import {
  COMPONENTS_CATALOG,
  getComponentMeta,
} from "@/lib/components-catalog";
import { REGISTRY_BASE_URL } from "@/lib/site-config";

export function generateStaticParams() {
  return COMPONENTS_CATALOG.map((c) => ({ component: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ component: string }>;
}): Promise<Metadata> {
  const { component } = await params;
  const meta = getComponentMeta(component);
  if (!meta) return { title: "Component not found" };
  return {
    title: meta.name,
    description: meta.summary,
  };
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ component: string }>;
}) {
  const { component } = await params;
  const meta = getComponentMeta(component);
  if (!meta) notFound();

  const fileName = path.basename(meta.file);
  const sourcePath = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    "src",
    "components",
    "ui",
    fileName,
  );
  const source = fs.readFileSync(sourcePath, "utf8");
  const registryUrl = `${REGISTRY_BASE_URL}/${meta.slug}.json`;

  const highlightedSource = await codeToHtml(source, {
    lang: "tsx",
    themes: { light: "github-light", dark: "github-dark" },
    defaultColor: false,
  });

  return (
    <Frame>
      <TopDotBand />
      <SiteHeader />

      <main>
        <FrameSection className="px-6 py-10">
          <Link
            href="/components"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted no-underline transition-colors hover:text-fg"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            All components
          </Link>
          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="font-mono text-[11px] tracking-wider text-muted uppercase">
                {meta.category}
              </span>
              <h1 className="mt-1 text-3xl font-semibold tracking-tight text-fg">
                {meta.name}
              </h1>
            </div>
          </div>
          <p className="mt-2 max-w-2xl text-sm text-body">{meta.summary}</p>
        </FrameSection>

        <FrameSection className="px-6 py-10">
          <DocsTabs
            slug={meta.slug}
            source={source}
            highlightedHtml={highlightedSource}
            filename={meta.file}
          />
        </FrameSection>

        <FrameSection className="space-y-4 px-6 py-10">
          <h2 className="text-sm font-semibold tracking-tight text-fg">
            Install
          </h2>
          <InstallCommand url={registryUrl} />
          {meta.dependencies.length > 0 ? (
            <p className="text-xs text-muted">
              Dependencies:{" "}
              <code className="rounded-sm bg-surface px-1.5 py-0.5 font-mono text-fg ring-1 ring-line">
                {meta.dependencies.join(", ")}
              </code>
            </p>
          ) : null}
        </FrameSection>

        {meta.slug === "contribution-graph" ? (
          <FrameSection className="space-y-4 px-6 py-10">
            <h2 className="text-sm font-semibold tracking-tight text-fg">
              Usage &amp; third-party notice
            </h2>
            <p className="max-w-2xl text-xs leading-relaxed text-body">
              This component uses the third-party package{" "}
              <code className="rounded-sm bg-surface px-1 py-0.5 font-mono text-fg ring-1 ring-line">
                react-activity-calendar
              </code>{" "}
              and the helper in{" "}
              <code className="rounded-sm bg-surface px-1 py-0.5 font-mono text-fg ring-1 ring-line">
                src/lib/github.ts
              </code>{" "}
              calls the third-party API{" "}
              <code className="rounded-sm bg-surface px-1 py-0.5 font-mono text-fg ring-1 ring-line">
                github-contributions-api.jogruber.de
              </code>{" "}
              (cached for 24 hours on the server). You can also pass your own{" "}
              <code className="rounded-sm bg-surface px-1 py-0.5 font-mono text-fg ring-1 ring-line">
                data
              </code>{" "}
              array directly to skip the API completely.
            </p>
            <div className="max-w-full overflow-hidden rounded-xl border border-line bg-surface shadow-[var(--shadow-tactile-surface)]">
              <pre className="w-full overflow-x-auto bg-surface p-4 font-mono text-xs leading-relaxed text-fg">
                <code>{`// Server Component using the helper
import { ContributionGraph } from "@/components/ui/contribution-graph";
import { getContributions } from "@/lib/github";

export default async function ProfilePage() {
  const data = await getContributions("torvalds");
  return <ContributionGraph data={data} />;
}

// Or pass your own data directly (no external API)
<ContributionGraph
  data={[
    { date: "2026-12-20", count: 4, level: 2 },
    { date: "2026-12-21", count: 9, level: 4 },
  ]}
/>`}</code>
              </pre>
            </div>
          </FrameSection>
        ) : null}

        <FrameSection className="space-y-4 px-6 py-10">
          <h2 className="text-sm font-semibold tracking-tight text-fg">
            Props
          </h2>
          <div className="overflow-x-auto rounded-xl border border-line bg-bg shadow-[var(--shadow-tactile-surface)]">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="border-b border-dashed border-line bg-surface/60 text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Prop</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="px-4 py-2.5 font-medium">Default</th>
                  <th className="px-4 py-2.5 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dashed divide-line">
                {meta.props.map((prop) => (
                  <tr key={prop.name}>
                    <td className="px-4 py-2.5 font-mono font-medium whitespace-nowrap text-fg">
                      {prop.name}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-body">
                      {prop.type}
                    </td>
                    <td className="px-4 py-2.5 font-mono whitespace-nowrap text-muted">
                      {prop.default ?? "—"}
                    </td>
                    <td className="px-4 py-2.5 text-body">
                      {prop.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FrameSection>
      </main>

      <SiteFooter />
    </Frame>
  );
}
