import type { MetadataRoute } from "next";
import { allPages } from "@/lib/all-pages";
import { googleMayList } from "@/lib/google-cards";

export const revalidate = 86400;

// Google's list: every page we ask an engine to list (lib/all-pages.ts), less the card side, which TCG Prices shows Google for us
// (lib/google-cards.ts, 2026-12-28). IndexNow (scripts/indexnow-submit.ts) sends Bing the whole of it.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return (await allPages()).filter((e) => googleMayList(new URL(e.url).pathname));
}
