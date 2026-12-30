import fs from "node:fs";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CaretLeftIcon, CaretRightIcon } from "@phosphor-icons/react/ssr";
import { codeToHtml } from "shiki";

import { CodeBlock } from "@/components/docs/code-block";
import { DocsTabs } from "@/components/docs/docs-tabs";
import { InstallCommand } from "@/components/docs/install-command";
import { OnThisPage, type PageSection } from "@/components/docs/on-this-page";
import { SaveButton } from "@/components/docs/save-button";
import { ArrowRoll } from "@/components/landing/arrow-roll";
import {
  COMPONENTS_CATALOG,
  getComponentMeta,
  itemsOf,
  kindOf,
  LIBRARY,
} from "@/lib/components-catalog";
import { DETAILS } from "@/lib/generated/details";
import { JsonLd, NOUN, pageMeta, pieceData } from "@/lib/seo";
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
  return pageMeta({
    title: `${meta.name}, a ${NOUN[meta.kind]}`,
    description: `${meta.summary} Try it live and copy the source with one shadcn command. For React and Tailwind CSS.`,
    path: `/components/${meta.slug}`,
    plain: `/components/${meta.slug}.md`,
  });
}

export default async function ComponentPage({
  params,
}: {
  params: Promise<{ component: string }>;
}) {
  const { component } = await params;
  const meta = getComponentMeta(component);
  if (!meta) notFound();

  const { dependencies, guide, props } = DETAILS[meta.slug]!;
  const read = (folder: "ui" | "demos") =>
    fs
      .readFileSync(
        path.join(/*turbopackIgnore: true*/ process.cwd(), "src", "components", folder, `${meta.slug}.tsx`),
        "utf8",
      )
      .trimEnd();
  const source = read("ui");
  const usage = read("demos");
  const registryUrl = `${REGISTRY_BASE_URL}/${meta.slug}.json`;

  const highlight = (code: string) =>
    codeToHtml(code, {
      lang: "tsx",
      themes: { light: "github-light", dark: "github-dark-default" },
      defaultColor: false,
    });

  const [highlightedSource, usageHtml] = await Promise.all([highlight(source), highlight(usage)]);

  const shelf = LIBRARY.find((s) => s.kind === kindOf(meta))!;
  const siblings = itemsOf(shelf.kind);
  const index = siblings.indexOf(meta);
  const previous = siblings[index - 1];
  const next = siblings[index + 1];

  const sections: PageSection[] = [
    { id: "preview", label: "Preview" },
    ...(guide ? [{ id: "when-to-use", label: "When to use it" }] : []),
    { id: "install", label: "Install" },
    { id: "usage", label: "Usage" },
    ...(props.length ? [{ id: "props", label: "Props" }] : []),
    ...(guide?.pairs.length ? [{ id: "pairs", label: "Goes well with" }] : []),
  ];

  return (
    <div className="flex gap-10">
      <JsonLd data={pieceData(meta)} />
      {/* Keyed, so tabs and demos start fresh on every component. */}
      <main key={meta.slug} id="content" className="min-w-0 flex-1 space-y-14">
        <section id="preview" className="scroll-mt-24">
          <div className="mb-6 flex h-8 items-center justify-between gap-4 text-sm">
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
              <Link
                href={shelf.href}
                className="rounded py-1 text-muted no-underline outline-none transition-colors hover:text-fg"
              >
                {shelf.label}
              </Link>
              <CaretRightIcon weight="bold" className="size-3.5 shrink-0 text-muted" aria-hidden="true" />
              <span aria-current="page" className="truncate text-fg">
                {meta.name}
              </span>
            </nav>
            <div className="flex items-center gap-1">
              <span className="mr-1 shrink-0 text-xs whitespace-nowrap text-muted tabular-nums">
                {index + 1} of {siblings.length}
              </span>
              <StepLink to={previous} label="Previous">
                <CaretLeftIcon weight="bold" className="size-4 transition-transform duration-200 ease-out group-hover:-translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </StepLink>
              <StepLink to={next} label="Next">
                <CaretRightIcon weight="bold" className="size-4 transition-transform duration-200 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
              </StepLink>
            </div>
          </div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="display text-4xl text-fg">{meta.name}</h1>
            <SaveButton slug={meta.slug} name={meta.name} hotkey className="-mr-1 shrink-0" />
          </div>
          <p className="mt-3 mb-8 max-w-2xl text-base text-body">{meta.summary}</p>
          <DocsTabs
            slug={meta.slug}
            name={meta.name}
            screen={shelf.kind === "screen"}
            source={source}
            highlightedHtml={highlightedSource}
            filename={`${meta.slug}.tsx`}
          />
        </section>

        {guide ? (
          <section id="when-to-use" className="grid scroll-mt-24 gap-8 sm:grid-cols-2">
            <div>
              <h2 className="heading mb-3 text-lg text-fg">When to use it</h2>
              <ul className="m-0 list-none space-y-2.5 p-0 text-[15px] leading-relaxed text-body">
                {guide.use.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="heading mb-3 text-lg text-fg">When to pick something else</h2>
              <ul className="m-0 list-none space-y-2.5 p-0 text-[15px] leading-relaxed text-body">
                {guide.avoid.map(({ text, instead }) => {
                  const other = instead ? getComponentMeta(instead) : undefined;
                  return (
                    <li key={text}>
                      {text}
                      {other ? (
                        <>
                          {" "}
                          Try{" "}
                          <Link href={`/components/${other.slug}`} className={textLink}>
                            {other.name}
                          </Link>
                          .
                        </>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ) : null}

        <section id="install" className="scroll-mt-24 space-y-4">
          <h2 className="heading text-lg text-fg">Install</h2>
          <InstallCommand url={registryUrl} />
          {dependencies.length > 0 ? (
            <p className="text-sm text-body">
              Also installs{" "}
              <span className="font-mono text-[13px] text-fg">{dependencies.join(", ")}</span>
            </p>
          ) : null}
        </section>

        <section id="usage" className="scroll-mt-24 space-y-4">
          <h2 className="heading text-lg text-fg">Usage</h2>
          <CodeBlock code={usage} highlightedHtml={usageHtml} filename="The demo above" />
        </section>

        {props.length ? (
        <section id="props" className="scroll-mt-24 space-y-4">
          <h2 className="heading text-lg text-fg">Props</h2>
          <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Props table">
            <table className="w-full min-w-[620px] text-left text-[13px]">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="py-2.5 pr-4 font-medium">Prop</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="px-4 py-2.5 font-medium">Default</th>
                  <th className="py-2.5 pl-4 font-medium">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {props.map((prop) => (
                  <tr key={prop.name} className="align-top">
                    <td className="py-3 pr-4 font-mono whitespace-nowrap text-fg">{prop.name}</td>
                    <td className="px-4 py-3 font-mono text-body">{prop.type}</td>
                    <td className="px-4 py-3 font-mono text-muted">{prop.default ?? ""}</td>
                    <td className="min-w-48 py-3 pl-4 text-body">{prop.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        ) : null}

        {guide?.pairs.length ? (
          <section id="pairs" className="scroll-mt-24 space-y-4">
            <h2 className="heading text-lg text-fg">Goes well with</h2>
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-3">
              {guide.pairs.map((slug) => {
                const other = getComponentMeta(slug);
                return other ? (
                  <li key={slug}>
                    <Link
                      href={`/components/${slug}`}
                      className="group block h-full rounded-2xl bg-tray p-4 no-underline outline-none transition-[background-color,scale] duration-150 hover:bg-accent active:scale-[0.98] motion-reduce:active:scale-100"
                    >
                      <span className="flex items-center justify-between gap-2 text-sm font-medium text-fg">
                        {other.name}
                        <ArrowRoll className="text-body" />
                      </span>
                      <span className="mt-1 block text-[13px] leading-snug text-body">{other.summary}</span>
                    </Link>
                  </li>
                ) : null;
              })}
            </ul>
          </section>
        ) : null}
      </main>

      <OnThisPage key={`toc-${meta.slug}`} sections={sections} />
    </div>
  );
}

const textLink =
  "font-medium text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-fg";

function StepLink({
  to,
  label,
  children,
}: {
  to?: { slug: string; name: string };
  label: string;
  children: React.ReactNode;
}) {
  if (!to) return <span className="grid size-8 place-items-center text-muted opacity-35">{children}</span>;
  return (
    <Link
      href={`/components/${to.slug}`}
      aria-label={`${label}: ${to.name}`}
      title={to.name}
      className="group grid size-8 place-items-center rounded-lg text-body no-underline outline-none transition-[background-color,color,scale] hover:bg-accent hover:text-fg active:scale-90 motion-reduce:active:scale-100"
    >
      {children}
    </Link>
  );
}
