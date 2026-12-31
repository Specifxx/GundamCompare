// Kit pages: Google lists one, and the sitemap has it, when two shops have it in stock or search already finds it (2026-11-19). The other
// engines (Bing, Copilot, ChatGPT's own index) list every kit with a price from anywhere, a sold-out shop row or an eBay row included
// (2026-12-22). URLs, titles and canonicals never change.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { kitIndexable } from "@/lib/indexing";
import { kitForGoogle, kitIsIndexable, kitListing, kitOffers, kits } from "@/lib/kits";
import { robotsFor } from "@/lib/robots-meta";

const read = (p: string) => readFileSync(p, "utf8");

test("a kit with no price from anywhere is thin; any shop price (sold out too) or an eBay row is not", () => {
  assert.equal(kitIndexable([], 0), false);
  assert.equal(kitIndexable([{ cents: 0 }], 0), false);
  assert.equal(kitIndexable([{ cents: 2499 }], 0), true); // a sold-out shop row with its last price
  assert.equal(kitIndexable([], 1), true); // an eBay row alone
});

test("a kit held back from Google is held back from Google alone, and one with no price from everyone", () => {
  const of = (l: string) => kits().filter((k) => kitListing(k) === l);
  for (const k of kits()) assert.equal(kitListing(k) === "everyone", kitIsIndexable(k), k.slug);
  assert.ok(of("everyone").length > 0 && of("not-google").length > 0);
  for (const k of of("not-google")) assert.ok(kitOffers(k.jan).some((o) => o.cents > 0), k.slug);
  assert.deepEqual(robotsFor("everyone"), {}, "no key at all: the site's own tag stays");
  assert.deepEqual(robotsFor("not-google").robots, { index: true, follow: true, googleBot: { index: false, follow: true } });
  assert.deepEqual(robotsFor("nobody").robots, { index: false, follow: true });
});

test("the kit page takes its robots tag from kitListing and keeps its canonical; the sitemap stays Google's list", () => {
  const page = read("src/app/kit/[slug]/page.tsx");
  assert.match(page, /\.\.\.robotsFor\(kitListing\(k\)\)/);
  assert.match(page, /canonical: `\/kit\/\$\{k\.slug\}`/);
  assert.doesNotMatch(page, /redirect\(|permanentRedirect\(/);
  // A Product with no offers is a Search Console error: drawn only when an in-stock US shop backs it.
  assert.match(page, /\{usOffers\.length > 0 && \(\s*<JsonLd/);
  assert.doesNotMatch(page, /offers: usOffers\.length\s*\?/);
  assert.match(read("src/lib/all-pages.ts"), /kits\(\)\.filter\(kitIsIndexable\)\.map\(\(k\) => \(\{ url: `\$\{SITE_URL\}\/kit\//);
  assert.match(read("src/lib/kits.ts"), /kitIndexable\(kitOffers\(k\.jan\), kitEbayOffers\(k\.jan\)\.length\)/);
});

test("Google is asked to read the sought-after grades only, by grade and never by stock (owner, 2026-12-31: less is more)", () => {
  assert.equal(kitForGoogle({ grade: "PG" }), true);
  for (const g of ["HG", "SD", "30 Minutes", null]) assert.equal(kitForGoogle({ grade: g }), false, String(g));
  const google = kits().filter(kitIsIndexable);
  assert.ok(google.length < 400 && google.every(kitForGoogle), `${google.length} kits for Google`);
  assert.ok(kits().some((k) => !kitForGoogle(k) && kitListing(k) === "not-google"), "the rest stay open to the other engines");
});
