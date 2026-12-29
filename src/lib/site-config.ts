/**
 * Single source of truth for MakeUI site, registry, and support config.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://makeui.xyz"
);

export const REGISTRY_BASE_URL = `${SITE_URL}/r`;

export const SUPPORT_URL = "https://checkout.dodopayments.com/buy/pdt_0NsLblHXHb81Wuu1Rjo2r?quantity=1";

export const GITHUB_URL = "https://github.com/makeui-dev/makeui";
