import { test } from "node:test";
import assert from "node:assert/strict";
import { dropMirrorRows, ebayReferenceUsd, ebayTrusted, tcgplayerOfferCents } from "@/lib/import/sanity";

test("a TCGplayer low under half the market shows the market price", () => {
  // Hyperia City booster box, 2026-10-27: low $1.00, market $150.67.
  assert.equal(tcgplayerOfferCents([100], 15067), 15067);
  assert.equal(tcgplayerOfferCents([13999], 15067), 13999);
  assert.equal(tcgplayerOfferCents([], 15067), 15067);
  assert.equal(tcgplayerOfferCents([500], null), 500);
  assert.equal(tcgplayerOfferCents([1], 15), 1);
  assert.equal(tcgplayerOfferCents([], null), null);
});

test("eBay rows need a reference and must sit within 0.25x-4x of it", () => {
  // Stardust Trails booster pack, 2026-10-27: no TCGplayer price, stores ~$5-12,
  // eBay rows at $74-$129 were booster boxes.
  const ref = ebayReferenceUsd(null, [12, 5.5, 6.65].map((d) => d * 100));
  assert.equal(ref, 550);
  assert.equal(ebayTrusted(8263, ref), false);
  assert.equal(ebayTrusted(700, ref), true);
  assert.equal(ebayTrusted(700, null), false);
  assert.equal(ebayReferenceUsd(15067, [100]), 15067);
});

test("one shop on two domains is one row (Gamers Guild AZ on the Stardust Trails box, 2026-12-21)", () => {
  const o = (source: string, cents: number, inStock = true, url = "gd06-display-box?variant=530") =>
    ({ source, market: "US" as const, currency: "USD", cents, inStock, url, title: "x" });
  const names: Record<string, string> = { gamersguildaz: "Gamers Guild AZ", gamersguildusa: "Gamers Guild AZ", cromatcg: "Croma TCG" };
  const out = dropMirrorRows([o("gamersguildaz", 7595, false), o("gamersguildusa", 7595, true), o("cromatcg", 7718, true, "gd06?variant=1"), o("tcgplayer", 7500)], (k) => names[k]);
  assert.equal(out.length, 3);
  assert.deepEqual(out.filter((x) => x.source.startsWith("gamersguild")).map((x) => [x.source, x.inStock]), [["gamersguildusa", true]]);
  // Different products at the same shop stay
  assert.equal(dropMirrorRows([o("gamersguildaz", 7595), o("gamersguildusa", 15741, true, "gd05?variant=527")], (k) => names[k]).length, 2);
});
