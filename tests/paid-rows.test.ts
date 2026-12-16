// Owner, 2026-11-12: "we just want eBay and TCGplayer as the paid links at the top". Source guards: fail the build if an
// an unpriced Amazon row or an Amazon rail/strip comes back.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (f: string) => readFileSync(new URL(`../src/components/${f}`, import.meta.url), "utf8");

test("the Amazon row needs a real price: no price, no row", () => {
  const s = read("PriceTable.tsx");
  assert.match(s, /const amazonRow = amazonUrl && amazonLive \?/);
  assert.doesNotMatch(s, /Check Amazon|Also check on Amazon/);
});

test("Fetch TCG is a paid row (owner, 2026-12-14), unpinned until it earns (2026-12-16, FETCH_PINNED): when pinned under Amazon, small Ad tag, through /go, never Best price", () => {
  const s = read("PriceTable.tsx");
  const m = s.match(/data-fetch-row[\s\S]{0,2500}/);
  assert.ok(m, "the Fetch row is drawn");
  assert.match(m[0], />Ad</);
  assert.match(m[0], /goHref\(\{ url: r\.url, source: "fetchtcg", market: "AU" \}, productId, FETCH_PINNED \? `\$\{page\}_pinned` : page\)/);
  assert.doesNotMatch(m[0], /BestPriceTag/);
  assert.match(s, /\{i === amazonAfter && pinnedFetch\}/);
  assert.match(s, /\{amazonAfter < 0 && pinnedFetch\}/);
  assert.match(s, /fetchBefore\.get\(i\)/);
});

test("the dock, the inline block and the photo strip carry eBay and TCGplayer only, never Amazon", () => {
  assert.doesNotMatch(read("DockAds.tsx"), /source: "amazon"/);
  assert.doesNotMatch(read("InlineAds.tsx"), /amazon/i);
  assert.match(read("CardAds.tsx"), /const showAmazon = false as boolean;/);
});

test("TCGplayer's row wears the store rows' button, not a blue one (owner, 2026-12-05: paid rows blend in)", () => {
  const src = readFileSync(new URL("../src/components/PriceTable.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /"btn-tcg px-3 py-1\.5"/);
  assert.doesNotMatch(src, /"btn-ad px-3 py-1\.5"/);
});

test("TCGplayer's converted price carries no ≈ mark (owner, 2026-11-13)", () => {
  const src = readFileSync(new URL("../src/components/PriceTable.tsx", import.meta.url), "utf8");
  assert.match(src, /o\.source === "tcgplayer" \? "" : "≈ "/);
});
