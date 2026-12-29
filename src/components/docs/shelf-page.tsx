import { ComponentGrid } from "@/components/docs/component-grid";
import { itemsOf, LIBRARY, type LibraryKind } from "@/lib/components-catalog";

/** One shelf of the library: components, blocks, screens or AI. */
export function ShelfPage({ kind, children }: { kind: LibraryKind; children: React.ReactNode }) {
  return (
    <main>
      <h1 className="display text-4xl text-fg">{LIBRARY.find((s) => s.kind === kind)!.label}</h1>
      <p className="mt-3 mb-8 max-w-xl text-base text-body">{children}</p>
      <ComponentGrid items={itemsOf(kind)} />
    </main>
  );
}
