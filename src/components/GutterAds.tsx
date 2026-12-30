"use client";
import { ADS_ON } from "@/lib/traffic-gate";
// The side rails (owner, 2026-12-06: "two TCGplayer cards on the left and two on the right of the page, in the empty side space,
// blending into the background, the Ad label in extremely small fine print"). Two of the import's own TCGplayer tiles on the left and
// two on the right of a wide window (lib/card-ads.ts: no request, no eBay call). Gundam is a light-ad site: TCGplayer only.
//
//   • Only where it fits: from GUTTER_MIN px wide, sized to the empty space either side of the page (globals.css `.gutter-ads`), never
//     over the content, the header or the footer. Absolutely placed in <main>, so nothing moves when it mounts (CLS 0).
//   • Browser only: nothing in the server HTML (no SEO change). No card, no border, no background, no pop-up: the tiles take the page's
//     own text colour, and the "Ad" label is tiny print.
//   • Rel sponsored through /go under `gutter-tcg`. Never in the app (.capacitor-native). Never eBay or Amazon here.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { AdTile, CardAds } from "@/lib/card-ads";
import { goHref } from "@/lib/affiliate";
import { money } from "@/lib/format";
import { tcgAdPrice, TCG_USD_NOTE } from "@/lib/ad-price";
import { useRailTop } from "@/lib/use-rail-top";
import { useMarket } from "./ClientPrefs";

/** The narrowest window the rails are mounted at (the owner's wide-screen gate, kept from the earlier column). */
export const GUTTER_MIN = 1900;
/** Up to this many tiles before the sides are split, popular first. */
export const GUTTER_TILES = 10;
/** Tiles per side. */
export const PER_SIDE = 5;

/** ON since 2026-12-06 (owner Bill: the two-and-two side rails on the empty wide-screen sides). Off again only by the owner's word. */
// Side rails OFF 21 to 30 Dec 2026 ("too much of us, repels people").
/** ON again (owner, 2026-12-30: "Why are the TCGPlayer ads listings at the bottom of every page. They should be higher up or on the sides"; "for
 *  pages like the homepage … put it on the sides"). */
export const GUTTER_ADS_ON = (true) && ADS_ON; // traffic gate (owner, 19 Dec 2026)

export function GutterAds(props: { ads: CardAds; search: { tcgplayerUrl: string } }) {
  if (!GUTTER_ADS_ON) return null;
  return <GutterAdsOn ads={props.ads} />;
}

function GutterAdsOn({ ads }: { ads: CardAds }) {
  const [wide, setWide] = useState(false);
  const { market } = useMarket();
  useEffect(() => {
    if (document.documentElement.matches(".capacitor-native")) return;
    const mq = window.matchMedia(`(min-width: ${GUTTER_MIN}px)`);
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const top = useRailTop(wide, usePathname() || "/");
  if (!wide || top === null) return null;

  const tcg = ads.tcgplayer.filter((t) => t.image).slice(0, GUTTER_TILES);
  const { left, right } = splitSides(tcg);
  if (left.length < 1 || right.length < 1) return null;
  const us = market === "US";
  const price = (t: AdTile) => tcgAdPrice(t.cents, market);
  const href = (t: AdTile) => goHref({ url: t.url, source: "tcgplayer", market: "US" }, t.id, "gutter-tcg");

  return (
    <>
      <Rail side="left" tiles={left} price={price} href={href} top={top} />
      <Rail side="right" tiles={right} price={price} href={href} top={top} />
    </>
  );
}

function Rail({ side, tiles, price, href, top }: { side: "left" | "right"; tiles: AdTile[]; price: (t: AdTile) => string; href: (t: AdTile) => string; top: number }) {
  return (
    <div className={`gutter-ads gutter-ads-${side}`} data-ad="gutter" style={top ? { top } : undefined}>
      <p className="gutter-ad-label">Ad</p>
      <ul role="list" className="gutter-list">
        {tiles.map((t) => (
          <li key={t.id}>
            <a href={href(t)} rel="sponsored nofollow noopener" target="_blank" className="group block" aria-label={`${t.name}, ${price(t)}, on TCGplayer (sponsored)`}>
              <span className="relative block aspect-[3/4] w-full overflow-hidden rounded-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={t.image!} alt={t.name} width={160} height={213} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain opacity-90 transition-opacity group-hover:opacity-100" />
              </span>
              <span className="mt-1 line-clamp-1 block text-[11px] leading-4 opacity-70">{t.name}</span>
              <span className="block text-xs font-semibold tabular-nums opacity-80">{price(t)}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}


/**
 * Most popular first at the top of BOTH rails (owner, 2026-12-08): the tiles come ranked (lib/card-ads.ts `sealedRailAds`) and are
 * dealt alternately, the best top left, the second top right, the third second left, and so on, up to PER_SIDE each. The banners are
 * off, so no tile is held back for them. Pure, for the tests.
 */
export function splitSides<T>(tiles: T[]): { left: T[]; right: T[] } {
  const left: T[] = [];
  const right: T[] = [];
  tiles.forEach((t, i) => {
    const side = i % 2 === 0 ? left : right;
    if (side.length < PER_SIDE) side.push(t);
  });
  return { left, right };
}
