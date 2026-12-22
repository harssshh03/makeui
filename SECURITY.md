# Security & Launch Checklist

MakeUI ships with no payment processing, no database, and no server secrets. Support is linked directly to Buy Me a Coffee (`src/lib/site-config.ts`).

## Application Controls Enabled in Code
- **Strict TypeScript** (`strict: true`, `noUncheckedIndexedAccess: true`)
- **HTTP security headers** in `next.config.ts`:
  - `Content-Security-Policy` (`default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`)
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(self), geolocation=()` *(microphone allowed on self only for the Prompt Box voice composer)*
- **No secrets in repository** — `.env*` ignored except `.env.example`
- **Public Workers exposure disabled** — `"workers_dev": false` and `"preview_urls": false` in `wrangler.jsonc`

## Manual Steps You Must Complete

1. **Enable 2FA on every account**
   - Hardware key or authenticator app on GitHub, Cloudflare, npm, and your domain registrar.

2. **Branch protection (GitHub)**
   - Protect `main`: require pull requests, require CI checks (`pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm audit --audit-level=high`), disable force pushes and branch deletion.

3. **Cloudflare proxy & SSL**
   - Enable **Proxy (orange cloud)** on `makeui.xyz` DNS records.
   - Set SSL/TLS encryption mode to **Full (strict)**.

4. **WAF & rate limiting rules (Cloudflare)**
   - Enable Cloudflare Managed Ruleset (WAF).
   - Add general rate-limit rules to protect against scraping/DoS spikes.

5. **Keep `workers.dev` and preview URLs disabled**
   - Confirm in the Cloudflare Dashboard that the `workers.dev` subdomain and Preview URLs stay disabled (matching `wrangler.jsonc`), so traffic cannot bypass WAF rules.

6. **Buy Me a Coffee handle**
   - Replace `"[USERNAME]"` in `src/lib/site-config.ts` with your real Buy Me a Coffee username before launch.
