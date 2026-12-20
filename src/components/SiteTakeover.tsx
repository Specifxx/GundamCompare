"use client";
import { POPUPS_ON } from "@/lib/traffic-gate";
// Gundam Compare's takeover pop-up (owner, 2026-12-16: "apply the optimal recommendation to all our other sites too", "All sites
// should have popups"; this site has TCGplayer and eBay). The rules are lib/takeover-kit.ts, shared with the other sites. Each
// browser gets TCGplayer or eBay, 50/50, kept.
//   • TCGplayer arm: the side rails' sealed products (sealedRailAds, handed down by the layout), US$ ≈ in the visitor's currency;
//     /go from=takeover-tcg.
//   • eBay arm: the import's own eBay listings for the market (/api/popup-ebay?k=takeover, no new eBay call), else a tagged eBay
//     search per sealed product; /go from=takeover-ebay.
import { useMarket } from "./ClientPrefs";
import { NoPopupsForPremium } from "./premium/NoPopupsForPremium";
import { TakeoverKit, type KitConfig, type KitTile } from "./TakeoverKit";
import { trackPremium } from "@/lib/premium-member";
import { CORE_QUIET } from "@/lib/core-quiet";
import { ebaySearchUrl, goHref } from "@/lib/affiliate";
import { tcgAdPrice } from "@/lib/ad-price";
import type { AdTile } from "@/lib/card-ads";
import type { Market } from "@/lib/site-types";
import type { KitStore } from "@/lib/takeover-kit";
import { SITE } from "@/site.config";
import { casesFirst } from "@/lib/sealed-tier";

export const SITE_TAKEOVER_ON = (false) && POPUPS_ON; // traffic gate (owner, 19 Dec 2026); OFF (owner, 2026-12-20: pop-ups hurt the sites; reversible)

type EbayMarket = "US" | "UK" | "AU" | "CA";
const ebayMarketOf = (m: Market): EbayMarket => (m === "UK" || m === "AU" || m === "CA" ? m : "US");

const live = new Map<string, Promise<KitTile[]>>();
function loadEbay(market: Market): Promise<KitTile[]> {
  let p = live.get(market);
  if (!p) {
    p = fetch(`/api/popup-ebay?m=${market}&k=takeover`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: { tiles?: KitTile[] } | null) => j?.tiles ?? [])
      .catch(() => []);
    live.set(market, p);
  }
  return p;
}

function GundamTakeover({ sealed, tcgAll }: { sealed: AdTile[]; tcgAll: string }) {
  const { market, fx } = useMarket();
  const em = ebayMarketOf(market);
  // Boxes, cases and collections only, cases first: never a single card (owner, 2026-12-18; lib/sealed-tier.ts).
  const kits = casesFirst(sealed.filter((t) => t.image && t.url));
  const load = async (s: KitStore): Promise<KitTile[]> => {
    if (s === "tcgplayer") return kits.map((t) => ({ key: String(t.id), href: goHref({ url: t.url, source: "tcgplayer", market: "US" }, t.id, "takeover-tcg"), image: t.image, name: t.name, price: tcgAdPrice(t.cents, market, fx) }));
    // eBay: the import's own live listing of that sealed product where it has one, else a tagged search for it.
    const live = new Map((em === market ? await loadEbay(market) : []).map((t) => [t.key, t]));
    return kits.map((t) => {
      const l = live.get(String(t.id));
      return l
        ? { key: String(t.id), href: l.href, image: t.image, name: t.name, price: l.price }
        : { key: String(t.id), href: goHref({ url: ebaySearchUrl(t.name, em), source: "ebay", market: em }, t.id, "takeover-ebay"), image: t.image, name: t.name, price: null };
    });
  };
  const cfg: KitConfig = {
    on: SITE_TAKEOVER_ON,
    quiet: CORE_QUIET,
    // TCGplayer only from 19 Dec 2026 (owner, 18 Dec: "the pop-up ads should be more focused around TCG player"). Takeover tags
    // 12-18 Dec across the network: TCGplayer tiles A$191.56 (14 orders) against eBay tiles A$29.98 (4); clicks per browser shown
    // 16-18 Dec: Rift 3.5% against 1.4%, OP 3.2% against 2.6%. The 10% holdout stays; a browser that kept "ebay" is dealt again.
    stores: ["tcgplayer"],
    holdout: 0,
    siteName: SITE.name,
    what: `sealed ${SITE.game}`,
    converted: market !== "US",
    allHref: (s) =>
      s === "ebay"
        ? goHref({ url: ebaySearchUrl(`${SITE.game} booster box`, em), source: "ebay", market: em }, undefined, "takeover-ebay")
        : goHref({ url: tcgAll, source: "tcgplayer", market: "US" }, undefined, "takeover-tcg"),
    // One RiftCompare Premium covers every site of the network (owner, 2026-12-17; lib/popup-upsell.ts).
    premium: { href: "/premium", onClick: () => trackPremium("premium_cta", { surface: "popup-upsell" }) },
  };
  return <TakeoverKit cfg={cfg} load={load} />;
}

/** Never for Premium members (owner, 2026-12-13). */
export function SiteTakeover(props: { sealed: AdTile[]; tcgAll: string }) {
  return (
    <NoPopupsForPremium>
      <GundamTakeover {...props} />
    </NoPopupsForPremium>
  );
}
