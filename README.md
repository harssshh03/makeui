# MakeUI

293 React pieces, from a button to a whole screen, plus the site at `makeui.xyz` that shows them.

## Stack
- Next.js 16 (App Router), React 19, TypeScript strict
- pnpm, Tailwind CSS v4, Motion (`motion/react`)
- `@base-ui/react`, `class-variance-authority`, `shiki`
- `@phosphor-icons/react` for icons, `simple-icons` for brand logos

## Commands

```bash
pnpm install
pnpm dev                          # Local dev server (http://localhost:3000)
pnpm typecheck                    # Strict TypeScript check
pnpm lint                         # ESLint check
pnpm build                        # Production Next.js build
pnpm start                        # Serve production build locally
pnpm registry                     # Rewrite the shelves and public/r/*.json (also runs before every build)
```

## Configuration (`src/lib/site-config.ts`)
- `SITE_URL`: the address in install commands (`https://makeui.xyz` by default, or `NEXT_PUBLIC_SITE_URL`)
- `PAGES_URL`: where the pages really are (`https://www.makeui.xyz`, because the short address redirects there). Canonical links, the sitemap and share pictures use it
- `REGISTRY_BASE_URL` — shadcn registry install base (`${SITE_URL}/r`)
- `SUPPORT_URL` and `GITHUB_URL`: links in the header and footer

## For search engines and AI tools

`src/lib/seo.tsx` makes titles, canonical links and structured data. `src/lib/plain.ts` makes `/llms.txt`, `/llms-full.txt` and a Markdown version of every piece at `/components/<slug>.md`. They come from the catalog, so there is nothing to keep up to date by hand.

## Shelves

`content/pieces.json` lists every piece under its shelf: `component`, `block`, `screen` or `ai`. The shelf decides which page shows it (`/components`, `/blocks`, `/screens`, `/ai`). Its own page is always `/components/<slug>`.

`/saved` lists the pieces a visitor hearted. The list stays in their browser.

## Page views in the footer

The footer shows total page views from Vercel Web Analytics. This only works when the site is hosted on Vercel.

1. Turn on Web Analytics for the project in the Vercel dashboard.
2. Set `VERCEL_ACCESS_TOKEN` and `VERCEL_PROJECT_ID`. Add `VERCEL_TEAM_ID` if a team owns the project.

Until a number arrives, the footer shows nothing in production. `pnpm dev` shows a hint instead.

## Registry Install

```bash
pnpm dlx shadcn@latest add https://makeui.xyz/r/<component>.json
```

## Deploy to Cloudflare Workers (OpenNext)

```bash
npx opennextjs-cloudflare build
npx wrangler deploy
```

## Adding a component

1. Write it in `src/components/ui/<slug>.tsx`. Export `<Name>Props` and put a comment on every prop: the props table on its page is made from them.
2. Write a small demo in `src/components/demos/<slug>.tsx`. It runs on the page and is shown as the usage example.
3. Add it to `content/pieces.json`.
4. Run `pnpm registry`.

`src/lib/generated`, `src/components/demos/index.tsx` and `public/r` are written by that command. Do not edit them by hand.

Inside `src/components/ui`, use `text-muted-foreground`, not `text-muted`. shadcn projects use `muted` as a background colour.

See `SECURITY.md` for manual Cloudflare, WAF, branch protection, and 2FA steps.
