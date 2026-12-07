"use client";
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
import type { AdTile, CardAds } from "@/lib/card-ads";
import { goHref } from "@/lib/affiliate";
import { money } from "@/lib/format";
import { BANNER_MAX } from "@/lib/inline-ads";
import { useMarket } from "./ClientPrefs";

/** The narrowest window the rails are mounted at (the owner's wide-screen gate, kept from the earlier column). */
export const GUTTER_MIN = 1900;
/** Up to this many tiles before the sides are split, popular first. */
export const GUTTER_TILES = 10;
/** Tiles per side. */
export const PER_SIDE = 5;

/** ON since 2026-12-06 (owner Bill: the two-and-two side rails on the empty wide-screen sides). Off again only by the owner's word. */
export const GUTTER_ADS_ON = true;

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
  if (!wide) return null;

  const tcg = pastBanner(ads.tcgplayer.filter((t) => t.image));
  const { left, right } = splitSides(tcg);
  if (left.length < 1 || right.length < 1) return null;
  const us = market === "US";
  const price = (t: AdTile) => (us ? money(t.cents, t.currency) : `US${money(t.cents, t.currency)}`);
  const href = (t: AdTile) => goHref({ url: t.url, source: "tcgplayer", market: "US" }, t.id, "gutter-tcg");

  return (
    <>
      <Rail side="left" tiles={left} price={price} href={href} />
      <Rail side="right" tiles={right} price={price} href={href} />
    </>
  );
}

function Rail({ side, tiles, price, href }: { side: "left" | "right"; tiles: AdTile[]; price: (t: AdTile) => string; href: (t: AdTile) => string }) {
  return (
    <div className={`gutter-ads gutter-ads-${side}`} data-ad="gutter">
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

/** The banner pair shows the first BANNER_MAX of each side; the rails start after them when enough are left, so a page never shows
 *  the same product twice side by side. Pure, for the tests. */
export function pastBanner<T>(tiles: T[]): T[] {
  const rest = tiles.slice(BANNER_MAX);
  return (rest.length >= GUTTER_TILES / 2 ? rest : tiles).slice(0, GUTTER_TILES);
}

/** Left then right, sharing the tiles evenly (the left takes the extra one) up to PER_SIDE each, so a short pool never leaves one side empty. Pure, for the tests. */
export function splitSides<T>(tiles: T[]): { left: T[]; right: T[] } {
  const left = Math.min(PER_SIDE, Math.ceil(tiles.length / 2));
  return { left: tiles.slice(0, left), right: tiles.slice(left, left + PER_SIDE) };
}
