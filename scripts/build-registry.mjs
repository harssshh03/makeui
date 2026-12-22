import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "r");

const ITEMS = [
  { name: "button", title: "Button", file: "src/components/ui/button.tsx", dependencies: ["class-variance-authority", "@base-ui/react", "motion", "lucide-react"] },
  { name: "command-k", title: "Command K", file: "src/components/ui/command-k.tsx", dependencies: ["@base-ui/react", "motion", "lucide-react"] },
  { name: "folder", title: "Folder", file: "src/components/ui/folder.tsx", dependencies: ["motion", "class-variance-authority"] },
  { name: "file-upload", title: "File Upload", file: "src/components/ui/file-upload.tsx", dependencies: ["motion", "lucide-react"] },
  { name: "folding-accordion", title: "Folding Accordion", file: "src/components/ui/folding-accordion.tsx", dependencies: ["@base-ui/react", "motion", "lucide-react"] },
  { name: "side-nav", title: "Side Nav", file: "src/components/ui/side-nav.tsx", dependencies: ["motion", "lucide-react"] },
  { name: "navbar", title: "Navbar", file: "src/components/ui/navbar.tsx", dependencies: ["motion", "lucide-react"] },
  { name: "dock", title: "Dock", file: "src/components/ui/dock.tsx", dependencies: ["motion", "simple-icons"] },
  { name: "drawer", title: "Drawer", file: "src/components/ui/drawer.tsx", dependencies: ["@base-ui/react"] },
  { name: "dialog", title: "Morph Dialog", file: "src/components/ui/dialog.tsx", dependencies: ["@base-ui/react", "motion", "lucide-react"] },
  { name: "tooltip", title: "Gliding Tooltip", file: "src/components/ui/tooltip.tsx", dependencies: ["motion"] },
  { name: "prompt-box", title: "Prompt Box", file: "src/components/ui/prompt-box.tsx", dependencies: ["motion", "lucide-react"] },
  { name: "skeleton", title: "Skeleton", file: "src/components/ui/skeleton.tsx", dependencies: [] },
  { name: "otp-input", title: "OTP Input", file: "src/components/ui/otp-input.tsx", dependencies: ["input-otp", "motion"] },
  { name: "password-input", title: "Password Input", file: "src/components/ui/password-input.tsx", dependencies: ["motion", "lucide-react"] },
  { name: "emoji-reaction", title: "Emoji Reaction", file: "src/components/ui/emoji-reaction.tsx", dependencies: ["frimousse", "@base-ui/react", "motion", "lucide-react"] },
  { name: "progress-bar", title: "Progress Bar", file: "src/components/ui/progress-bar.tsx", dependencies: ["motion"] },
  { name: "pull-cord-theme-toggle", title: "Pull Cord Theme Toggle", file: "src/components/ui/pull-cord-theme-toggle.tsx", dependencies: ["motion"] },
  {
    name: "document-extract",
    title: "Document Extract",
    file: "src/components/ui/document-extract.tsx",
    dependencies: ["motion", "lucide-react"],
  },
  {
    name: "contribution-graph",
    title: "Contribution Graph",
    files: [
      { src: "src/components/ui/contribution-graph.tsx", target: "components/ui/contribution-graph.tsx", type: "registry:ui" },
      { src: "src/lib/github.ts", target: "lib/github.ts", type: "registry:lib" },
    ],
    dependencies: ["react-activity-calendar"],
  },
];

fs.mkdirSync(OUT_DIR, { recursive: true });

const registryItems = [];

for (const item of ITEMS) {
  const sourceFiles = item.files ?? [
    { src: item.file, target: `components/ui/${path.basename(item.file)}`, type: "registry:ui" },
  ];
  const filesWithContent = sourceFiles.map((f) => {
    const fullPath = path.join(ROOT, f.src);
    const content = fs.readFileSync(fullPath, "utf8");
    return {
      path: f.target,
      type: f.type,
      content,
    };
  });

  const entry = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: item.name,
    type: "registry:ui",
    title: item.title,
    dependencies: item.dependencies,
    files: filesWithContent,
  };

  fs.writeFileSync(
    path.join(OUT_DIR, `${item.name}.json`),
    JSON.stringify(entry, null, 2),
    "utf8",
  );

  registryItems.push({
    name: item.name,
    type: "registry:ui",
    title: item.title,
    dependencies: item.dependencies,
    files: sourceFiles.map((f) => ({
      path: f.target,
      type: f.type,
    })),
  });
}

fs.writeFileSync(
  path.join(OUT_DIR, "registry.json"),
  JSON.stringify(
    {
      $schema: "https://ui.shadcn.com/schema/registry.json",
      name: "makeui",
      homepage: "https://makeui.xyz",
      items: registryItems,
    },
    null,
    2,
  ),
  "utf8",
);

console.log(`Generated ${ITEMS.length} shadcn-compatible registry items in public/r/`);
