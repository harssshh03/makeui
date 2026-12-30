import Link from "next/link";

import { ComponentGrid } from "@/components/docs/component-grid";
import { itemsOf, LIBRARY, type LibraryKind } from "@/lib/components-catalog";
import { JsonLd, shelfData } from "@/lib/seo";
import { cn } from "@/lib/utils";

/** From one shelf to the next, on screens that are too narrow for the sidebar. */
function Shelves({ kind }: { kind: LibraryKind }) {
  return (
    <nav aria-label="Library" className="mb-7 lg:hidden">
      <ul className="m-0 grid list-none grid-cols-[1.35fr_1fr_1fr_.75fr] gap-1 rounded-full bg-tray p-1 sm:max-w-md">
        {LIBRARY.map((shelf) => (
          <li key={shelf.kind}>
            <Link
              href={shelf.href}
              aria-current={shelf.kind === kind ? "page" : undefined}
              className={cn(
                "flex h-10 items-center justify-center rounded-full text-sm font-medium no-underline outline-none transition-[color,background-color,scale] duration-150 focus-visible:shadow-[var(--focus-ring)] active:scale-[0.97] motion-reduce:transition-none",
                shelf.kind === kind ? "bg-bg text-fg shadow-[var(--shadow-tactile-surface)]" : "text-body hover:text-fg",
              )}
            >
              {shelf.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** One shelf of the library: components, blocks, screens or AI. */
export function ShelfPage({ kind, children }: { kind: LibraryKind; children: React.ReactNode }) {
  return (
    <main id="content">
      <JsonLd data={shelfData(kind)} />
      <Shelves kind={kind} />
      <h1 className="display text-4xl text-fg">{LIBRARY.find((s) => s.kind === kind)!.label}</h1>
      <p className="mt-3 mb-8 max-w-xl text-base text-body">{children}</p>
      <ComponentGrid items={itemsOf(kind)} />
    </main>
  );
}
