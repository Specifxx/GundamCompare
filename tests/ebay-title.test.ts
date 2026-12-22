// An eBay row opens every price table, so its listing must be THIS sealed product: whole, undamaged, the right set and design
// (lib/import/ebay-title.ts, 2026-12-23). Every title below is a real eBay title this site had saved on 22 Dec 2026, on the
// product it stood for: the wrong ones were on the site.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { Product, SetInfo } from "@/lib/site-types";
import { listingMatches, pickBest, searchFilter, searchParams, useListingNames, useSetEditions, type ItemSummary } from "@/lib/import/ebay";
import { refusedTitle } from "@/lib/import/ebay-title";

/** A set, its code, and the products of it the titles below are about or could be taken for. */
const CATALOGUE: [string, string, ...string[]][] = [
  ["Starter Deck 11: Aquatic Assault", "ST11", "Starter Deck 11: Aquatic Assault"],
  ["Starter Deck 12: Raging Onslaught", "ST12", "Starter Deck 12: Raging Onslaught"],
  ["Starter Deck 13: Silent Barrage", "ST13", "Starter Deck 13: Silent Barrage"],
  ["Starter Deck 09: Destiny Ignition", "ST09", "Starter Deck 09: Destiny Ignition"],
  ["Starter Deck 08: Flash of Radiance", "ST08", "Starter Deck 08: Flash of Radiance"],
  ["Deck Build Box Freedom Ascension", "SC01", "Freedom Ascension Deck Build Box"],
  ["Freedom Ascension", "GD05", "Freedom Ascension Booster Pack", "Freedom Ascension Booster Box"],
  ["Starter Deck 06: Clan Unity", "ST06", "Starter Deck 06: Clan Unity", "Starter Deck: Clan Unity Bonus Pack"],
  ["Starter Deck 03: Zeon's Rush", "ST03", "Starter Deck 03: Zeon's Rush", "Starter Deck 03: Zeon's Rush - Gundam Assemble Starter Set"],
  ["Gundam Promotional Cards", "GCG-PR", "Store Tournament Winner Pack 01", "Store Tournament Winner Pack 03", "Store Tournament Winner Pack 06", "Store Tournament Participation Pack 04", "ST11-ST14 Release Event Pack", "Store Tournament Participation Pack 06", "Store Tournament Participation Pack 03"],
  ["Dual Impact", "GD02", "Dual Impact Booster Box", "Dual Impact Booster Pack"],
  ["Starter Deck 02: Wings of Advance", "ST02", "Starter Deck 02: Wings of Advance - Gundam Assemble Starter Set", "Starter Deck 02: Wings of Advance"],
];
const sets: SetInfo[] = CATALOGUE.map(([name, code], i) => ({ id: i + 1, name, code, slug: String(i + 1), releasedOn: null, productCount: 1, upcoming: false }));
const products: Product[] = CATALOGUE.flatMap(([, , ...names], i) => names.map((name) => ({ setId: i + 1, name }))).map((p, i) => ({ id: i + 1, slug: "", kind: "sealed", number: null, rarity: null, attrs: {}, sealedType: "x", image: null, tcgUrl: "", printings: [], ...p }));
const named = (name: string) => products.find((p) => p.name === name) ?? assert.fail(`no product ${name}`);
useSetEditions(sets);
const names = useListingNames(products, sets);

const RIGHT: [string, string][] = [
  ["Store Tournament Participation Pack 04", "Bandai Gundam Card Game - Store Tournament Participation Pack 04 - English (1)"],
  ["Starter Deck 02: Wings of Advance - Gundam Assemble Starter Set", "Gundam ST02A Wings of Advance Assemble Set Starter Deck ENGLISH"],
  ["ST11-ST14 Release Event Pack", "Gundam Card Game Promo [ST11]-[ST14] Release Event Pack"],
];

/** A product, a title that is not it, and what gives the title away. */
const WRONG: [string, string, string][] = [
  ["Starter Deck 11: Aquatic Assault", "Gundam TCG ST11 Aquatic Assault Starter Deck No Promo Brick Only", "part"],
  ["Starter Deck 12: Raging Onslaught", "Gundam TCG Starter Deck Brick Only - ST12 Raging Onslaught English", "part"],
  ["Starter Deck 13: Silent Barrage", "Gundam Card Game Starter Deck - Silent Barrage (ST13) Brick", "part"],
  ["Starter Deck 09: Destiny Ignition", "Gundam CCG Starter Deck 09: Destiny Ignition Deck Brick Only - NO PACK OR DICE", "part"],
  ["Starter Deck 08: Flash of Radiance", "Gundam Card Game - ST08 - Starter Deck Flash of Radiance - English - No Promo", "part"],
  ["Freedom Ascension Deck Build Box", "Gundam Card Game - Deck Build Box Freedom Ascension (SC01) - Only Cards & Box", "part"],
  ["Freedom Ascension Deck Build Box", "Gundam Card Game Freedom Ascension Deck Build Box Nu Gundam Artwork and Brick", "part"],
  ["Freedom Ascension Booster Pack", "Gundam Freedom Ascension Deck Build Box (Only deck cards !NO BOOSTER PACKS!)", "part"],
  ["Starter Deck 06: Clan Unity", "Gundam Card Game English BONUS PACK Starter Deck CLAN UNITY ST06 New Sealed", "Starter Deck: Clan Unity Bonus Pack (both named)"],
  ["Starter Deck 03: Zeon's Rush", "Gundam Card Game - Zeon's Rush - ST03A - Starter Deck (Gundam Assemble)", "kind Assemble"],
  ["Store Tournament Winner Pack 01", "Gundam Card Game TCG Store Tournament Winner Pack 03 English Sealed unopened", "Store Tournament Winner Pack 03 (missing 1)"],
  ["Store Tournament Winner Pack 06", "Gundam Card Game - Store Tournament Participation Pack 06 - 9 PACK + 1 WINNER", "several"],
  ["Dual Impact Booster Box", "Gundam Dual Impact GD02 Booster Box English Unsealed (24 Sealed Packs)", "opened"],
];

test("a right listing keeps its row, however its seller words it", () => {
  for (const [name, title] of RIGHT) {
    assert.equal(refusedTitle(named(name), title, names), null, `${name} ← ${title}`);
    assert.equal(listingMatches(named(name), title), true, `${name} ← ${title}`);
  }
});

test("a part of it, an opened or damaged one, several, or another product never opens a price table", () => {
  for (const [name, title, why] of WRONG) {
    assert.equal(listingMatches(named(name), title), false, `${name} ← ${title}`);
    assert.ok((refusedTitle(named(name), title, names) ?? "listingMatches").startsWith(why), `${why}: ${name} ← ${title}: ${refusedTitle(named(name), title, names)}`);
  }
});

test("no product's own name is refused, and none is taken for another product's", () => {
  for (const p of products) {
    assert.equal(refusedTitle(p, p.name, names), null, p.name);
    for (const q of products) if (q !== p) assert.equal(listingMatches(p, q.name), false, `${p.name} ← ${q.name}`);
  }
});

const box = named("Dual Impact Booster Box");
const good = "Gundam Card Game Dual Impact GD02 Booster Box English Factory Sealed";

test("damage, parts and warnings are read in the title; a seller's praise is not", () => {
  assert.equal(refusedTitle(box, good, names), null);
  for (const said of ["Small Tear", "BOX ONLY", "- please read", "SEE DESCRIPTION", "(READ)", "crushed corner", "Dented", "missing shrink", "opened box", "AS IS", "break spot", "resealed", "pre owned", "with minor damage", "Half", "MP", "bulk"])
    assert.notEqual(refusedTitle(box, `${good} ${said}`, names), null, said);
  for (const fine of ["NM", "Ships from USA box in box", "24 Packs", "Free Shipping", "In Hand", "US Seller", "unopened", "x1", "with protector"]) assert.equal(refusedTitle(box, `${good} ${fine}`, names), null, fine);
  // Without the catalogue's names the title's own words are still read.
  assert.equal(refusedTitle(box, good, null), null);
  assert.match(refusedTitle(box, `${good} NO PACKS`, null) ?? "", /^part/);
});

test("a listing eBay itself files as used, opened or graded is passed over for the next one, and so is one outside the shops' band", () => {
  const it = (price: string, condition?: string): ItemSummary => ({
    title: good, price: { value: price, currency: "USD" }, condition,
    itemLocation: { country: "US" }, shippingOptions: [{ shippingCost: { value: "0.00", currency: "USD" } }], itemWebUrl: `https://www.ebay.com/itm/${price}`,
  });
  assert.equal(pickBest(box, "US", [it("200.00", "Used"), it("210.00", "Ungraded"), it("220.00", "Open box"), it("230.00", "Graded"), it("300.00", "New/Factory Sealed")])?.cents, 30000);
  assert.equal(pickBest(box, "US", [it("300.00", "Brand New")])?.cents, 30000);
  assert.equal(pickBest(box, "US", [it("300.00")])?.cents, 30000, "a seller who set no condition is read by the title");
  // The fake at the bottom is passed over, not the product (sanity.ts ebayBand).
  assert.equal(pickBest(box, "US", [it("220.00", "New"), it("289.00", "New")], { min: 25875, max: 65000 })?.cents, 28900);
  assert.equal(pickBest(box, "US", [it("649.99", "New")], { min: 0, max: 46800 }), null);
});

test("one call reads the 50 cheapest listings, and only those their sellers file as English: the Japanese boxes carry the same names", () => {
  const p = searchParams(box, "US", 100);
  assert.equal(p.get("limit"), "50");
  // eBay wants the category in both places (Browse API, aspect_filter).
  assert.equal(p.get("category_ids"), "2536");
  assert.equal(p.get("aspect_filter"), "categoryId:2536,Language:{English}");
  assert.equal(p.get("filter"), searchFilter("US", 100));
});
