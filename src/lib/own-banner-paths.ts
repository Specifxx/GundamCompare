// Every page carries ONE banner (owner, 2026-12-02: "every single user must be able to see the ads", signed in and Premium too).
// These pages draw their own (their route files render <InlineAds>); every other page gets it from the layout (SiteBanner).
// Page-based only: nothing here reads who is visiting. Pure, for the tests.
export const OWN_BANNER_PREFIXES = ["/card", "/kit", "/kits", "/sealed", "/sets"] as const;

export function hasOwnBanner(path: string | null | undefined): boolean {
  if (!path) return false;
  const p = path.split(/[?#]/)[0].toLowerCase();
  if (p === "/") return true;
  return OWN_BANNER_PREFIXES.some((x) => p === x || p.startsWith(`${x}/`));
}
