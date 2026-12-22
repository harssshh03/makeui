/**
 * Single source of truth for MakeUI site, registry, support, and seasonal config.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://makeui.xyz"
);

export const REGISTRY_BASE_URL = `${SITE_URL}/r`;

/** Buy Me a Coffee username (replace [USERNAME] with your real handle). */
export const BUY_ME_A_COFFEE_USERNAME = "[USERNAME]";
export const SUPPORT_URL = `https://buymeacoffee.com/${BUY_ME_A_COFFEE_USERNAME}`;

/**
 * Christmas mode date window (visitor's local time).
 * Month is 0-indexed: 11 = December, 0 = January.
 * Shows from December 1 through January 5 inclusive.
 */
export const XMAS_WINDOW = {
  startMonth: 11, // December
  startDay: 1,
  endMonth: 0, // January
  endDay: 5,
} as const;

export const GITHUB_URL = "https://github.com/makeui-dev/makeui";
