"use client";
// The banner for every page that does not draw its own (lib/own-banner-paths.ts): Premium, account, sign-in, collection,
// watches, giveaway, guides, About... Same block, same rules as the pages that carry one (InlineAds). It depends on the
// path only, never on who is visiting, so members and Premium see it too (owner, 2026-12-02).
import { usePathname } from "next/navigation";
import { InlineAds, type InlineSearch } from "@/components/InlineAds";
import type { CardAds } from "@/lib/card-ads";
import { hasOwnBanner } from "@/lib/own-banner-paths";

export function SiteBanner({ ads, search }: { ads: CardAds; search: InlineSearch }) {
  if (hasOwnBanner(usePathname())) return null;
  return <InlineAds ads={ads} search={search} page="site" />;
}
