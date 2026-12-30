"use client";
// The card page's phone buy path, ported from RiftCompare (CardMobileBuy.tsx).
// At 390px the price table started below the first screen, under the card
// image. Below md:
//   • CardStickyBuyBar pins "$X at {store} · Buy" to the bottom of the screen
//     once the photo and name (data-top-buy) have scrolled away, and hides again whenever the price
//     table itself is on screen.
// It reads lib/price-rows.ts, the table's own order, so it can never
// disagree with its "Cheapest" row. Links go through /go like every buy
// button, so buy_click events count them (from=card_bar).
import { useEffect, useState } from "react";
import { goHref } from "@/lib/affiliate";
import { ago, money } from "@/lib/format";
import { priceRows, totalCents } from "@/lib/price-rows";
import { type Offer } from "@/lib/site-types";
import { useMarket } from "./ClientPrefs";
import { PRICE_TABLE_ID, sourceName } from "./PriceTable";

const TOP_BUY_ATTR = "data-top-buy";

function buyClass(o: Offer) {
  // Paid links (eBay, TCGplayer, Amazon) wear the store rows' button, never eBay's blue or the loud green (owner, 2026-12-05).
  if (o.source === "ebay") return "btn-ghost px-4 py-2";
  return "btn-soft px-4 py-2";
}

export function CardStickyBuyBar({ offers, productId }: { offers: Offer[]; productId: number }) {
  const { market } = useMarket();
  const best = priceRows(offers, market).cheapest;
  // Starts hidden: on first paint the photo and name are on screen.
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (!best) return;
    const els = [document.getElementById(PRICE_TABLE_ID), document.querySelector(`[${TOP_BUY_ATTR}]`)].filter(Boolean) as Element[];
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target, e.isIntersecting);
      setShow(![...seen.values()].some(Boolean));
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [best]);
  // Room under the footer while the bar shows, so it never covers the last lines.
  useEffect(() => {
    if (!show) return;
    document.body.style.paddingBottom = "4rem";
    return () => {
      document.body.style.paddingBottom = "";
    };
  }, [show]);
  if (!best) return null;
  const name = sourceName(best);
  return (
    <div
      aria-hidden={!show}
      data-buybar=""
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 px-4 py-2 backdrop-blur transition-transform duration-200 md:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-[120%]"}`}
    >
      <div className="mx-auto flex max-w-xl items-center gap-2">
        <div className="min-w-0 flex-1 truncate text-sm">
          <span className="font-bold tabular-nums text-fg">{money(totalCents(best), best.currency)}</span>
          <span className="text-muted"> at {name.length > 22 ? `${name.slice(0, 21)}…` : name}</span>
        </div>
        <a href={goHref(best, productId, "card_bar")} tabIndex={show ? 0 : -1} rel="sponsored nofollow noopener" target="_blank" className={`${buyClass(best)} min-h-11 shrink-0`}>
          Buy →
        </a>
      </div>
    </div>
  );
}

/** "Prices checked 5 hours ago": relative in the browser, because the page
 *  around it is cached for hours; the exact time is in the tooltip. */
export function CheckedAgo({ at }: { at: string | null | undefined }) {
  const [text, setText] = useState<string | null>(null);
  const [old, setOld] = useState(false);
  useEffect(() => {
    setText(ago(at));
    // Honest staleness (owner, 2026-11-23 UX review, P0 2): past 12 hours the line turns amber and says prices may have moved.
    setOld(!!at && Date.now() - Date.parse(at) > STALE_AFTER_MS);
  }, [at]);
  if (!at) return null;
  return (
    <span className={`text-xs ${old ? "font-semibold text-amber-600" : "text-muted"}`} title={new Date(at).toUTCString()} suppressHydrationWarning>
      Prices checked {text ?? new Date(at).toISOString().slice(0, 10)}
      {old ? " · stores may have changed since, check the store's own page" : ""}
    </span>
  );
}
export const STALE_AFTER_MS = 12 * 3_600_000;
