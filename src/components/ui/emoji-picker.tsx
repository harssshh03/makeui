"use client";

import * as React from "react";
import { MagnifyingGlassIcon } from "@phosphor-icons/react";

import { cn } from "@/lib/utils";

export interface EmojiPickerProps {
  onPick: (emoji: string, name: string) => void;
  /** Faces used before, shown first. */
  recent?: string[];
  className?: string;
}

/** Emoji, then its name, then other words people look for. */
const SETS: Record<string, string> = {
  Faces:
    "😀 grin happy|😂 tears of joy laugh funny lol|🙂 smile fine|😉 wink joke|😍 heart eyes love|🥰 loved warm|😎 cool sunglasses|🤔 thinking hmm|🙄 eye roll bored|😴 asleep tired night|🥲 smile with tear bittersweet|😢 crying sad|😭 sobbing sad|😤 huffing angry|😡 furious angry|🤯 mind blown wow|😱 scream scared|🥳 party birthday|🤗 hug thanks|😇 angel good|🫠 melting hot tired|🤫 quiet secret|😬 grimace awkward|🥱 yawn tired",
  Hands: "👍 thumbs up yes ok|👎 thumbs down no|👏 clap well done|🙌 raised hands yay|🙏 please thanks|💪 strong|👋 wave hello bye|🤝 handshake deal|✌️ peace two|🤞 fingers crossed luck|👌 perfect ok|🫶 heart hands love",
  Nature: "🌱 seedling grow|🌳 tree|🌻 sunflower|🌊 wave sea|⛰️ mountain|🌙 moon night|☀️ sun|🌧️ rain|❄️ snow cold|🔥 fire hot|🐶 dog|🐱 cat|🦊 fox|🐢 turtle slow|🐝 bee|🦋 butterfly",
  Food: "🍎 apple|🍋 lemon|🍓 strawberry|🥑 avocado|🍞 bread|🧀 cheese|🍕 pizza|🍜 noodles|🍣 sushi|🍰 cake birthday|🍪 biscuit cookie|☕ coffee|🍵 tea|🍺 beer|🍷 wine|🥐 croissant breakfast",
  Things: "🎉 confetti party|🎁 gift present|💡 idea light|📌 pin|📎 clip|✏️ pencil write|📚 books read|🎧 headphones music|📷 camera|🚲 bicycle|🚂 train|✈️ plane travel|🏠 home|⏰ alarm clock|🔑 key|🧭 compass",
  Signs: "❤️ red heart love|🧡 orange heart|💛 yellow heart|💚 green heart|💙 blue heart|💜 purple heart|✅ done tick yes|❌ no cross|⚠️ warning careful|❓ question|💯 hundred perfect|⭐ star",
};

const ALL = Object.entries(SETS).map(([name, text]) => ({
  name,
  items: text.split("|").map((line) => {
    const [emoji = "", ...words] = line.split(" ");
    return { emoji, words: words.join(" ") };
  }),
}));

/** Search by name or by mood. Point at one to read what it is called. */
export function EmojiPicker({ onPick, recent = [], className }: EmojiPickerProps) {
  const [query, setQuery] = React.useState("");
  const [over, setOver] = React.useState<{ emoji: string; words: string } | null>(null);
  const list = React.useRef<HTMLDivElement>(null);
  const q = query.trim().toLowerCase();
  const every = ALL.flatMap((s) => s.items);
  const last = recent.map((e) => every.find((i) => i.emoji === e)).filter((i) => i !== undefined);
  const sets = q ? [{ name: "Found", items: every.filter((i) => i.words.includes(q)) }] : [...(last.length ? [{ name: "Lately", items: last }] : []), ...ALL];
  const nothing = q && !sets[0]?.items.length;

  const walk = (e: React.KeyboardEvent) => {
    const by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 8, ArrowUp: -8 }[e.key];
    if (!by) return;
    const all = [...(list.current?.querySelectorAll<HTMLButtonElement>("button") ?? [])];
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0 && by < 8 && by !== -8) return;
    e.preventDefault();
    all[at < 0 ? 0 : Math.min(all.length - 1, Math.max(0, at + by))]?.focus();
  };

  return (
    <div data-slot="emoji-picker" onKeyDown={walk} className={cn("flex w-full max-w-80 flex-col rounded-3xl bg-bg text-left text-sm text-fg shadow-[var(--shadow-tactile-surface)]", className)}>
      <label className="flex h-12 items-center gap-2.5 px-4.5">
        <MagnifyingGlassIcon className="size-4.5 text-muted-foreground" />
        <input
          aria-label="Search emoji"
          placeholder="Happy, food, thanks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="h-full min-w-0 flex-1 border-0 bg-transparent p-0 text-base text-fg outline-none placeholder:text-muted-foreground sm:text-sm"
        />
      </label>
      <div ref={list} className="h-60 overflow-y-auto overscroll-contain px-2.5 [mask-image:linear-gradient(transparent,#000_12px,#000_calc(100%-16px),transparent)] [scrollbar-width:none]">
        {sets.map((set) => (
          <section key={set.name} aria-label={set.name}>
            <h4 className="m-0 px-2 pt-3 pb-1 text-xs font-medium text-muted-foreground">{set.name}</h4>
            <div className="grid grid-cols-8">
              {set.items.map((item) => (
                <button
                  key={item.emoji}
                  type="button"
                  aria-label={item.words}
                  onPointerEnter={() => setOver(item)}
                  onFocus={() => setOver(item)}
                  onClick={() => onPick(item.emoji, item.words)}
                  className="grid aspect-square cursor-pointer place-items-center rounded-xl border-0 bg-transparent p-0 text-[22px] leading-none outline-none transition-[background-color,scale] duration-100 hover:bg-accent focus-visible:bg-accent active:scale-85"
                >
                  {item.emoji}
                </button>
              ))}
            </div>
          </section>
        ))}
        {nothing ? <p className="m-0 px-2 py-16 text-center text-muted-foreground">No face for “{query.trim()}”</p> : null}
      </div>
      <div className="flex h-13 items-center gap-3 px-4.5 text-muted-foreground">
        <span className="text-2xl leading-none">{over?.emoji ?? "👆"}</span>
        <span className="truncate first-letter:uppercase">{over ? over.words : "Point at one"}</span>
      </div>
    </div>
  );
}
