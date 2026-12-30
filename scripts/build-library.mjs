/*
 * One list, everything else follows.
 *
 * content/pieces.json says what is in the library. For every piece there are two files:
 *   src/components/ui/<slug>.tsx      the piece itself, what people install
 *   src/components/demos/<slug>.tsx   how it is used, shown running on its page
 *
 * This writes the shelves, the props tables, the demo index and the install files in public/r.
 */
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const HOME = "https://makeui.xyz";
const at = (...p) => path.join(ROOT, ...p);
const read = (...p) => fs.readFileSync(at(...p), "utf8").replace(/\r\n/g, "\n");
const json = (v) => JSON.stringify(v);
const url = (slug) => `${HOME}/r/${slug}.json`;

/** Only touch files that changed, so the dev server is not woken up for nothing. */
function write(file, text) {
  const full = at(file);
  if (fs.existsSync(full) && fs.readFileSync(full, "utf8") === text) return;
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, text);
}

const imports = (text) => [...text.matchAll(/^(?:import|export)[^;]*?from "([^"]+)"/gm)].map((m) => m[1]);
const packageOf = (from) => from.split("/").slice(0, from.startsWith("@") ? 2 : 1).join("/");
const outside = (text) =>
  imports(text)
    .filter((f) => !f.startsWith("@/") && !f.startsWith("."))
    .map(packageOf)
    .filter((p) => !["react", "react-dom", "next"].includes(p));
const parts = (text) => imports(text).filter((f) => f.startsWith("@/components/ui/")).map((f) => f.slice(16));

/** Every package a piece needs, including those of the parts it is built from. */
function allPackages(slug, seen = new Set()) {
  if (seen.has(slug)) return [];
  seen.add(slug);
  const text = read(`src/components/ui/${slug}.tsx`);
  return [...outside(text), ...parts(text).flatMap((p) => allPackages(p, seen))];
}

const pascal = (slug) => slug.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join("");

/** The props table comes straight from the types and their comments. */
function propsOf(slug, text) {
  const file = ts.createSourceFile(`${slug}.tsx`, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const tables = [];
  const defaults = {};
  file.forEachChild((node) => {
    if (ts.isInterfaceDeclaration(node) && node.name.text.endsWith("Props") && node.modifiers) tables.push(node);
    if (ts.isFunctionDeclaration(node)) {
      const first = node.parameters[0];
      if (!first || !ts.isObjectBindingPattern(first.name)) return;
      const type = first.type?.getText().replace(/<.*$/s, "");
      defaults[type] ??= {};
      for (const e of first.name.elements)
        if (e.initializer) defaults[type][(e.propertyName ?? e.name).getText()] = e.initializer.getText();
    }
  });
  const main = tables.find((t) => t.name.text === `${pascal(slug)}Props`) ?? tables[0];
  if (!main) return null;
  return main.members.filter(ts.isPropertySignature).map((m) => {
    const name = m.name.getText();
    const note = ts
      .getJSDocCommentsAndTags(m)
      .map((d) => ts.getTextOfJSDocComment(d.comment) ?? "")
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
    const value = defaults[main.name.text]?.[name];
    return {
      name,
      type: m.type.getText().replace(/\s+/g, " ").replace(/React\./g, ""),
      ...(value ? { default: value } : {}),
      description: note || (name === "className" ? "Classes for the outer box." : ""),
    };
  });
}

const shelves = JSON.parse(read("content/pieces.json"));
const pieces = [];
const details = {};
const waiting = [];
const silent = [];
const extra = { "@/components/theme-toggle": "src/components/theme-toggle.tsx" };
const items = [
  { slug: "kit", name: "Kit", kind: "component" },
  { slug: "brand-marks", name: "Brand marks", kind: "component" },
];

for (const [kind, list] of Object.entries(shelves)) {
  for (const { slug, name, category, summary, use, avoid, pairs, isNew } of list) {
    const file = `src/components/ui/${slug}.tsx`;
    if (!fs.existsSync(at(file)) || !fs.existsSync(at(`src/components/demos/${slug}.tsx`))) {
      waiting.push(slug);
      continue;
    }
    const props = propsOf(slug, read(file));
    if (!props) silent.push(`${slug} (no props)`);
    else silent.push(...props.filter((p) => !p.description).map((p) => `${slug}.${p.name}`));
    pieces.push({ slug, kind, name, category, summary, ...(isNew ? { isNew } : {}) });
    details[slug] = {
      dependencies: [...new Set(allPackages(slug))].sort(),
      props: props ?? [],
      ...(use ? { guide: { use, avoid, pairs } } : {}),
    };
    items.push({ slug, name, kind });
  }
}
const known = new Set(pieces.map((p) => p.slug));
for (const d of Object.values(details)) {
  if (!d.guide) continue;
  d.guide.pairs = d.guide.pairs.filter((p) => known.has(p));
  for (const a of d.guide.avoid) if (a.instead && !known.has(a.instead)) delete a.instead;
}

const banner = "/* Written by scripts/build-library.mjs. Change content/pieces.json or the piece itself instead. */\n";
write(
  "src/lib/generated/pieces.ts",
  `${banner}import type { ComponentMeta } from "@/lib/components-catalog";\n\nexport const PIECES: ComponentMeta[] = [\n${pieces.map((p) => `  ${json(p)},`).join("\n")}\n];\n`,
);
write(
  "src/lib/generated/details.ts",
  `${banner}import type { ComponentDetails } from "@/lib/components-catalog";\n\n/* Only for the server: props, packages and advice. */\nexport const DETAILS: Record<string, ComponentDetails> = {\n${Object.entries(details).map(([s, d]) => `  ${json(s)}: ${json(d)},`).join("\n")}\n};\n`,
);
write(
  "src/components/demos/index.tsx",
  `"use client";

${banner}import * as React from "react";
import dynamic from "next/dynamic";

const wait = () => <span data-demo-wait="" className="block h-64 w-full max-w-md" />;

/* Fetches a demo before it is needed. */
export const LOAD: Record<string, () => Promise<{ default: React.ComponentType }>> = {
${pieces.map((p) => `  ${json(p.slug)}: () => import("./${p.slug}"),`).join("\n")}
};

/* Each demo loads on its own, so a page only pays for the ones it shows. */
export const DEMOS: Record<string, React.ComponentType> = {
${pieces.map((p) => `  ${json(p.slug)}: dynamic(() => import("./${p.slug}"), { loading: wait }),`).join("\n")}
};
`,
);

if (process.argv.includes("--install-files")) {
  fs.mkdirSync(at("public/r"), { recursive: true });
  const wrote = new Set(["registry.json", "theme.json"]);

  /* Colours and shadows the pieces are drawn with, read from globals.css.
     Names shadcn already defines (background, accent, muted, ring...) are left alone. */
  const SHARED = ["bg", "surface", "fg", "body", "line", "line-strong", "success", "brand", "brand-text", "chart-1", "chart-2", "chart-3", "key", "key-fg", "texture", "texture-soft", "shadow-tactile-primary", "shadow-tactile-primary-active", "shadow-tactile-muted", "shadow-tactile-muted-active", "shadow-tactile-surface", "shadow-tactile-raised"];
  const css = read("src/app/globals.css");
  const tokens = (selector) => {
    const start = css.indexOf(`\n${selector} {`);
    if (start < 0) throw new Error(`No ${selector} block in globals.css`);
    const block = css.slice(start, css.indexOf("\n}", start));
    return Object.fromEntries(
      SHARED.flatMap((name) => {
        const m = block.match(new RegExp(`\\n  --${name}:\\s*([^;]+);`));
        return m ? [[name, m[1].replace(/\s+/g, " ").trim()]] : [];
      }),
    );
  };
  /* The rules for `tactile`, as an object: selector to declarations. */
  const buttons = Object.fromEntries(
    [...css.slice(css.indexOf("@layer components {") + 19).split("\n}")[0].matchAll(/([^{}]+)\{([^{}]+)\}/g)].map(([, selector, rules]) => [
      selector.trim().replace(/\s+/g, " "),
      Object.fromEntries(rules.split(";").map((r) => r.trim()).filter(Boolean).map((r) => [r.slice(0, r.indexOf(":")), r.slice(r.indexOf(":") + 1).trim()])),
    ]),
  );
  const schema = "https://ui.shadcn.com/schema/registry-item.json";
  write(
    "public/r/theme.json",
    JSON.stringify(
      {
        $schema: schema,
        name: "theme",
        type: "registry:theme",
        title: "MakeUI Theme",
        cssVars: {
          theme: Object.fromEntries(SHARED.filter((n) => !/^(shadow|texture)/.test(n)).map((n) => [`color-${n}`, `var(--${n})`])),
          light: tokens(":root, .light"),
          dark: tokens(".dark"),
        },
        css: { "@layer components": buttons },
      },
      null,
      2,
    ),
  );

  const index = items.map(({ slug, name, kind }) => {
    const text = read(`src/components/ui/${slug}.tsx`);
    const helpers = imports(text).filter((f) => extra[f]);
    const type = kind === "block" || kind === "screen" ? "registry:block" : "registry:ui";
    const files = [
      { path: `components/ui/${slug}.tsx`, type: "registry:ui", content: text },
      ...helpers.map((h) => ({ path: extra[h].slice(4), type: "registry:component", content: read(extra[h]) })),
    ];
    const entry = {
      name: slug,
      type,
      title: name,
      dependencies: [...new Set(files.flatMap((f) => outside(f.content)))].sort(),
      registryDependencies: ["utils", url("theme"), ...new Set(parts(text).map(url))],
    };
    write(`public/r/${slug}.json`, JSON.stringify({ $schema: schema, ...entry, files }, null, 2));
    wrote.add(`${slug}.json`);
    return { ...entry, files: files.map(({ path: p, type: t }) => ({ path: p, type: t })) };
  });
  write(
    "public/r/registry.json",
    JSON.stringify(
      {
        $schema: "https://ui.shadcn.com/schema/registry.json",
        name: "makeui",
        homepage: HOME,
        items: [...index, { name: "theme", type: "registry:theme", title: "MakeUI Theme" }],
      },
      null,
      2,
    ),
  );
  // Install files of pieces that are no longer in the library.
  for (const f of fs.readdirSync(at("public/r"))) if (f.endsWith(".json") && !wrote.has(f)) fs.unlinkSync(at("public/r", f));
  console.log(`Wrote ${index.length} install files and the theme to public/r`);
}

console.log(`${pieces.length} pieces ready, ${waiting.length} still to make`);
if (process.argv.includes("--list")) console.log(waiting.join(" "));
if (silent.length) console.log(`Props without a comment: ${silent.join(", ")}`);
