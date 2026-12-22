# MakeUI

Crisp, tactile, animated React component library and docs site (`makeui.xyz`).

## Stack
- Next.js 16 (App Router), React 19, TypeScript strict
- pnpm, Tailwind CSS v4, Motion (`motion/react`)
- `@base-ui/react`, `class-variance-authority`, `input-otp`, `shiki`
- `lucide-react` for UI icons, `simple-icons` for brand logos

## Commands

```bash
pnpm install
pnpm dev                          # Local dev server (http://localhost:3000)
pnpm typecheck                    # Strict TypeScript check
pnpm lint                         # ESLint check
pnpm build                        # Production Next.js build
pnpm start                        # Serve production build locally
node scripts/build-registry.mjs   # Regenerate public/r/*.json (20 components)
```

## Configuration (`src/lib/site-config.ts`)
- `SITE_URL` — canonical URL (`https://makeui.xyz` by default, or `NEXT_PUBLIC_SITE_URL`)
- `REGISTRY_BASE_URL` — shadcn registry install base (`${SITE_URL}/r`)
- `BUY_ME_A_COFFEE_USERNAME` — replace `"[USERNAME]"` with your Buy Me a Coffee handle
- `XMAS_WINDOW` — Christmas mode date range (Dec 1 – Jan 5, visitor local time; test anytime with `?xmas=1` or `?xmas=0`)

## Registry Install

```bash
pnpm dlx shadcn@latest add https://makeui.xyz/r/<component>.json
```

## Deploy to Cloudflare Workers (OpenNext)

```bash
npx opennextjs-cloudflare build
npx wrangler deploy
```

See `SECURITY.md` for manual Cloudflare, WAF, branch protection, and 2FA steps.
