/**
 * Single source of truth for MakeUI site, registry, and support config.
 */
const own = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

/** The address people see and type. Install commands use it. */
export const SITE_URL = own ?? "https://makeui.xyz";

/** Where the pages really are: makeui.xyz sends visitors on to www. Search engines want this one. */
export const PAGES_URL = own ?? "https://www.makeui.xyz";

export const REGISTRY_BASE_URL = `${SITE_URL}/r`;

export const SUPPORT_URL = "https://checkout.dodopayments.com/buy/pdt_0NsLblHXHb81Wuu1Rjo2r?quantity=1";

export const GITHUB_URL = "https://github.com/harssshh03/makeui";
