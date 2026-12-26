export interface PropRow {
  name: string;
  type: string;
  default?: string;
  description: string;
}

export interface ComponentMeta {
  slug: string;
  name: string;
  category: "Inputs" | "Navigation" | "Overlays" | "Feedback" | "Interactive";
  summary: string;
  file: string;
  dependencies: string[];
  props: PropRow[];
}

export const COMPONENTS_CATALOG: ComponentMeta[] = [
  {
    slug: "button",
    name: "Button",
    category: "Inputs",
    summary:
      "Layered-shadow button with loading and success states.",
    file: "src/components/ui/button.tsx",
    dependencies: ["class-variance-authority", "@base-ui/react", "motion", "lucide-react"],
    props: [
      { name: "variant", type: '"default" | "muted" | "outline" | "ghost"', default: '"default"', description: "Visual surface style." },
      { name: "size", type: '"default" | "sm" | "icon"', default: '"default"', description: "Control height and padding." },
      { name: "loading", type: "boolean", default: "false", description: "Shows spinner, sets aria-busy, and disables clicks." },
      { name: "success", type: "boolean", default: "false", description: "Shows checkmark confirmation state." },
      { name: "render", type: "boolean", default: "false", description: "Merge props onto a child element via Base UI useRender." },
    ],
  },
  {
    slug: "command-k",
    name: "Command K",
    category: "Overlays",
    summary:
      "Fuzzy command menu opened with / or Cmd/Ctrl+K.",
    file: "src/components/ui/command-k.tsx",
    dependencies: ["@base-ui/react", "motion", "lucide-react"],
    props: [
      { name: "groups", type: "CommandKGroup[]", description: "Grouped command definitions with text and keyboard shortcuts." },
      { name: "hotkey", type: "string", default: '"/"', description: "Single key that opens the palette outside form fields." },
      { name: "variant", type: '"default" | "compact"', default: '"default"', description: "List density preset." },
      { name: "trigger", type: "ReactNode", description: "Optional trigger button element." },
    ],
  },
  {
    slug: "folder",
    name: "Folder",
    category: "Interactive",
    summary:
      "3D hinged folder that opens with fanning papers.",
    file: "src/components/ui/folder.tsx",
    dependencies: ["motion", "class-variance-authority"],
    props: [
      { name: "tone", type: '"blue" | "graphite" | "amber" | "emerald"', default: '"blue"', description: "Folder color palette." },
      { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "Folder footprint." },
      { name: "papers", type: "FolderPaper[]", description: "Up to 3 document cards shown fanning out." },
      { name: "openOnHover", type: "boolean", default: "true", description: "Open automatically on mouse hover." },
    ],
  },
  {
    slug: "file-upload",
    name: "File upload",
    category: "Inputs",
    summary:
      "Drag-and-drop upload queue with previews and retries.",
    file: "src/components/ui/file-upload.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "onUpload", type: "(file: File, onProgress: (pct: number) => void) => Promise<void>", description: "Async upload handler; omit for demo simulation." },
      { name: "accept", type: "string", description: "Comma-separated MIME types or file extensions." },
      { name: "maxSizeBytes", type: "number", default: "5242880", description: "Per-file byte limit." },
      { name: "maxFiles", type: "number", default: "5", description: "Maximum queued files." },
    ],
  },
  {
    slug: "folding-accordion",
    name: "Folding accordion",
    category: "Interactive",
    summary:
      "3D paper-fold accordion with crease shading.",
    file: "src/components/ui/folding-accordion.tsx",
    dependencies: ["@base-ui/react", "motion", "lucide-react"],
    props: [
      { name: "items", type: "FoldingAccordionItemData[]", description: "Accordion panel items." },
      { name: "type", type: '"single" | "multiple"', default: '"single"', description: "Allow one or multiple open panels." },
      { name: "variant", type: '"paper" | "bordered" | "flat"', default: '"paper"', description: "Card and divider styling." },
    ],
  },
  {
    slug: "side-nav",
    name: "Side nav",
    category: "Navigation",
    summary:
      "Collapsible side nav with a sliding active pill.",
    file: "src/components/ui/side-nav.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "items", type: "SideNavItem[]", description: "Navigation destinations." },
      { name: "activeId", type: "string", description: "Currently active item ID." },
      { name: "onSelect", type: "(id: string) => void", description: "Selection callback." },
      { name: "collapsed", type: "boolean", description: "Controlled collapsed state." },
    ],
  },
  {
    slug: "navbar",
    name: "Navbar",
    category: "Navigation",
    summary:
      "Top bar that floats into a pill on scroll.",
    file: "src/components/ui/navbar.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "brand", type: "ReactNode", description: "Brand mark/wordmark slot." },
      { name: "links", type: "NavbarLink[]", description: "Navigation links (supports external URLs)." },
      { name: "shrinkAt", type: "number", default: "32", description: "Scroll offset (px) before floating." },
      { name: "forceScrolled", type: "boolean", description: "Force floating state in previews." },
    ],
  },
  {
    slug: "dock",
    name: "Dock",
    category: "Navigation",
    summary:
      "Discord, Gmail, Twitch & YouTube macOS-style dock.",
    file: "src/components/ui/dock.tsx",
    dependencies: ["motion", "simple-icons"],
    props: [
      { name: "items", type: "DockItemData[]", default: "DEFAULT_BRAND_DOCK_ITEMS", description: "Editable icon links or buttons." },
      { name: "slotSize", type: "number", default: "44", description: "Fixed icon slot size in px (never resizes layout)." },
      { name: "magnification", type: "number", default: "1.35", description: "Peak CSS transform scale on hover." },
      { name: "distance", type: "number", default: "128", description: "Cursor influence radius in px." },
    ],
  },
  {
    slug: "drawer",
    name: "Drawer",
    category: "Overlays",
    summary:
      "Bottom drawer with drag-to-dismiss gestures.",
    file: "src/components/ui/drawer.tsx",
    dependencies: ["@base-ui/react"],
    props: [
      { name: "snapPoints", type: "(string | number)[]", description: "Vertical snap stops supported via Drawer layout." },
      { name: "shouldScaleBackground", type: "boolean", description: "Scale page background when open." },
    ],
  },
  {
    slug: "dialog",
    name: "Dialog",
    category: "Overlays",
    summary:
      "Dialog that morphs out from the trigger button.",
    file: "src/components/ui/dialog.tsx",
    dependencies: ["@base-ui/react", "motion", "lucide-react"],
    props: [
      { name: "trigger", type: "ReactElement", description: "Trigger element whose rect seeds the morph origin." },
      { name: "title", type: "string", description: "Dialog heading announced to screen readers." },
      { name: "description", type: "string", description: "Optional supporting description." },
      { name: "footer", type: "ReactNode", description: "Optional footer action row." },
    ],
  },
  {
    slug: "tooltip",
    name: "Tooltip",
    category: "Overlays",
    summary:
      "Shared tooltip that glides between targets.",
    file: "src/components/ui/tooltip.tsx",
    dependencies: ["motion"],
    props: [
      { name: "label", type: "string", description: "Tooltip text." },
      { name: "children", type: "ReactElement", description: "Target element wrapped by GlidingTooltip." },
    ],
  },
  {
    slug: "prompt-box",
    name: "Prompt box",
    category: "Inputs",
    summary:
      "AI prompt box with files, models, and voice input.",
    file: "src/components/ui/prompt-box.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "models", type: "PromptModelOption[]", description: "Selectable model options." },
      { name: "generating", type: "boolean", default: "false", description: "Switches send button to stop button." },
      { name: "onSend", type: "(payload) => void", description: "Fired with text, model ID, and files." },
      { name: "onTranscribe", type: "(transcript: string) => void", description: "Called when voice dictation inserts text." },
    ],
  },
  {
    slug: "skeleton",
    name: "Skeleton",
    category: "Feedback",
    summary:
      "Shimmer loading skeletons for cards and lists.",
    file: "src/components/ui/skeleton.tsx",
    dependencies: [],
    props: [
      { name: "className", type: "string", description: "Sizing and radius utilities." },
      { name: "rows", type: "number", default: "3", description: "Row count for SkeletonList." },
    ],
  },
  {
    slug: "otp-input",
    name: "OTP input",
    category: "Inputs",
    summary:
      "Six-digit OTP input with paste and error shake.",
    file: "src/components/ui/otp-input.tsx",
    dependencies: ["input-otp", "motion"],
    props: [
      { name: "length", type: "number", default: "6", description: "Number of digit slots." },
      { name: "error", type: "boolean", default: "false", description: "Applies error border and shake." },
      { name: "errorMessage", type: "string", description: "Accessible alert message below slots." },
      { name: "onComplete", type: "(value: string) => void", description: "Called when all digits are filled." },
    ],
  },
  {
    slug: "password-input",
    name: "Password input",
    category: "Inputs",
    summary:
      "Password input with strength meter and checklist.",
    file: "src/components/ui/password-input.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "showStrength", type: "boolean", default: "true", description: "Show 4-segment strength bar." },
      { name: "showChecklist", type: "boolean", default: "true", description: "Show character rule checklist." },
    ],
  },
  {
    slug: "emoji-reaction",
    name: "Emoji reaction",
    category: "Interactive",
    summary:
      "Reaction pills with emoji picker and burst motion.",
    file: "src/components/ui/emoji-reaction.tsx",
    dependencies: ["frimousse", "@base-ui/react", "motion", "lucide-react"],
    props: [
      { name: "initialReactions", type: "ReactionOption[]", description: "Starting reaction pills and counts." },
      { name: "pickerEmojis", type: "{ emoji: string; label: string }[]", description: "Choices shown in the picker popover." },
    ],
  },
  {
    slug: "progress-bar",
    name: "Progress bar",
    category: "Feedback",
    summary:
      "Spring progress in linear, circular, and segmented.",
    file: "src/components/ui/progress-bar.tsx",
    dependencies: ["motion"],
    props: [
      { name: "value", type: "number", description: "Current numeric progress value." },
      { name: "max", type: "number", default: "100", description: "Maximum value." },
      { name: "variant", type: '"linear" | "circular" | "segmented"', default: '"linear"', description: "Visual presentation." },
      { name: "tone", type: '"blue" | "emerald" | "amber" | "graphite"', default: '"blue"', description: "Fill color tone." },
    ],
  },
  {
    slug: "pull-cord-theme-toggle",
    name: "Pull cord theme toggle",
    category: "Interactive",
    summary:
      "Pull a swinging cord to switch light and dark.",
    file: "src/components/ui/pull-cord-theme-toggle.tsx",
    dependencies: ["motion"],
    props: [
      { name: "cordLength", type: "number", default: "140", description: "Resting length of the hanging cord in px." },
      { name: "showHint", type: "boolean", default: "true", description: "Shows 'Pull for light / Pull for dark' hint." },
      { name: "dark", type: "boolean", description: "Optional controlled dark state for isolated demos." },
      { name: "onToggle", type: "() => void", description: "Optional callback overriding the global theme toggle." },
    ],
  },
  {
    slug: "document-extract",
    name: "Document extract",
    category: "Interactive",
    summary:
      "Pull fields from a document and check them side by side.",
    file: "src/components/ui/document-extract.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "demoModel", type: "string", default: '"Demo model · simulated"', description: "Simulated model label shown in the toolbar." },
      { name: "demoCost", type: "string", default: '"$0.004 (simulated)"', description: "Simulated cost readout shown in the toolbar." },
      { name: "demoDuration", type: "string", default: '"1.8s (simulated)"', description: "Simulated latency readout shown in the toolbar." },
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
  {
    slug: "contribution-graph",
    name: "Contribution graph",
    category: "Feedback",
    summary:
      "Smooth GitHub contribution wave chart with range toggles.",
    file: "src/components/ui/contribution-graph.tsx",
    dependencies: [],
    props: [
      { name: "data", type: "Contribution[] | null", description: "Daily entries ({ date: string; count: number; level: number }). Pass null or [] to show the fallback." },
      { name: "defaultRange", type: '"7d" | "1m" | "6m" | "1y" | "3y" | "5y" | "max"', default: '"1y"', description: "Default selected timeframe." },
      { name: "loading", type: "boolean", default: "false", description: "Renders ContributionGraphSkeleton while fetching data." },
      { name: "emptyMessage", type: "string", default: '"No contribution data available right now."', description: "Fallback copy shown when data is missing or empty." },
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
  {
    slug: "commit-graph",
    name: "Git graph",
    category: "Interactive",
    summary: "Interactive commit graph for Merge, Rebase, and Squash.",
    file: "src/components/ui/commit-graph.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "title", type: "string", default: '"Checkout redesign"', description: "Header title for the pull request or branch." },
      { name: "defaultMode", type: '"before" | "merge" | "rebase" | "squash"', default: '"before"', description: "Initial history visualization strategy." },
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
  {
    slug: "expandable-card",
    name: "Expandable card",
    category: "Overlays",
    summary: "Content cards that smoothly expand into a full reading modal.",
    file: "src/components/ui/expandable-card.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "stories", type: "StoryItem[]", description: "Array of story card items to display and expand." },
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
  {
    slug: "shopping-cart-grid",
    name: "Shopping cart grid",
    category: "Interactive",
    summary: "Product cards with live add-to-cart state and bag dropdown.",
    file: "src/components/ui/shopping-cart-grid.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "products", type: "CartProduct[]", description: "Product cards rendered in the grid." },
      { name: "title", type: "string", default: '"Studio objects"', description: "Header title above the product grid." },
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
  {
    slug: "data-pipeline",
    name: "Data pipeline",
    category: "Feedback",
    summary: "Animated node diagram showing events flowing through steps.",
    file: "src/components/ui/data-pipeline.tsx",
    dependencies: ["motion", "lucide-react"],
    props: [
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
  {
    slug: "live-visitor-map",
    name: "Live visitor map",
    category: "Feedback",
    summary: "Dotted world map with active city pings and top pages.",
    file: "src/components/ui/live-visitor-map.tsx",
    dependencies: ["motion"],
    props: [
      { name: "className", type: "string", description: "Optional wrapper class name." },
    ],
  },
];

export function getComponentMeta(slug: string): ComponentMeta | undefined {
  return COMPONENTS_CATALOG.find((c) => c.slug === slug);
}
