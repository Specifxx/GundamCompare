"use client";
import { ADS_ON } from "@/lib/traffic-gate";
// The banner for every page that does not draw its own (lib/own-banner-paths.ts): Premium, account, sign-in, collection,
// watches, giveaway, guides, About... Same block, same rules as the pages that carry one (InlineAds). It depends on the
// path only, never on who is visiting, so members and Premium see it too (owner, 2026-12-02).
import { usePathname } from "next/navigation";
import { InlineAds, type InlineSearch } from "@/components/InlineAds";
import type { CardAds } from "@/lib/card-ads";
import { hasOwnBanner } from "@/lib/own-banner-paths";

/** OFF since 2026-12-03 (owner: "remove any of the other ads that aren't getting clicks"): under the bar of 2 clicks per 100 viewers or A$20 a week outside a sale. DECISIONS.md, 2026-12-03. */
export const SITE_BANNER_ON = (false) && ADS_ON; // traffic gate (owner, 19 Dec 2026)

export function SiteBanner(props: { ads: CardAds; search: InlineSearch }) {
  if (!SITE_BANNER_ON) return null;
  return <SiteBannerOn {...props} />;
}

function SiteBannerOn({ ads, search }: { ads: CardAds; search: InlineSearch }) {
  if (hasOwnBanner(usePathname())) return null;
  return <InlineAds ads={ads} search={search} page="site" />;
}
