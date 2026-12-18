import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { navGroups, phoneNav } from "@/lib/nav";
import { isActivePath } from "@/components/NavLink";
import { MAX_TILES } from "@/components/DockAds";
import { ebayTilesFor } from "@/lib/inline-ads";
import type { CardAds } from "@/lib/card-ads";

// The engine's shell (2026-11-04: Gundam Compare runs the Dex / MTG Compare engine's look): one sticky header row, the
// sidebar in the flow beside <main> from xl, the phone menu a <dialog>, and no side rails (owner, 2026-11-13).
test("the shell is the engine's: header, sidebar beside main, no fixed rail variable", () => {
  const layout = readFileSync("src/app/layout.tsx", "utf8");
  assert.match(layout, /max-w-shell/);
  assert.doesNotMatch(layout, /<SideNav /, "no left sidebar (owner, 2026-12-06): top navigation only");
  assert.match(layout, /<main id="main" className="relative min-w-0 flex-1">/);
  assert.match(layout, /<DockAds /);
  assert.doesNotMatch(layout, /sidenav-w|fonts\.googleapis/);
  assert.match(readFileSync("src/components/Header.tsx", "utf8"), /h-\[var\(--hdr\)\]/);
  assert.match(readFileSync("src/components/MobileMenu.tsx", "utf8"), /<dialog/);
  const css = readFileSync("src/app/globals.css", "utf8");
  assert.match(css, /--hdr: 60px/);
  assert.match(css, /:root:not\(\[data-theme="light"\]\)/);
  // The full-width shell (owner, 2026-11-08): full width from 1280px, flush against the 160px rails from 1864px.
  assert.doesNotMatch(css, /margin-left: 160px/, "no side rails (owner, 2026-11-13): the shell keeps the whole width");
  // One plain hero (owner, 2026-12-06): no art, sparks, trending chips or featured boxes.
  assert.doesNotMatch(readFileSync("src/app/page.tsx", "utf8"), /<HeroCards|<HeroArt|<HeroSparks|Trending/);
});

test("the current section is marked by whole path segments", () => {
  assert.ok(isActivePath("/sets/newtype-rising", "/sets"));
  assert.ok(isActivePath("/card/x", "/cards", ["/card"]));
  assert.ok(!isActivePath("/setsx", "/sets"));
  assert.ok(!isActivePath("/", "/cards"));
});

test("no side rails: the dock is the only fixed ad, and the rail code is gone", () => {
  assert.equal(MAX_TILES, 6);
  assert.ok(!existsSync("src/components/SideAds.tsx"), "the rail code is deleted");
  const t = (id: number) => ({ id, slug: `s${id}`, name: "x", image: null, cents: 100, currency: "USD", url: "https://www.ebay.com/itm/1", ref: null });
  const ads: CardAds = { ebay: { US: [t(1), t(2), t(3)], UK: [t(4)] }, tcgplayer: [] };
  assert.equal(ebayTilesFor(ads, "UK").market, "US");
  assert.equal(ebayTilesFor(ads, "US").tiles.length, 3);
});

test("every rail link points at a page of the site, and prices come first", () => {
  const groups = navGroups();
  assert.equal(groups[0].title, "Prices");
  assert.equal(groups[groups.length - 1].title, "Guides & news");
  const hrefs = [...groups.flatMap((g) => g.links), ...phoneNav()].map((l) => l.href);
  for (const h of hrefs) {
    assert.match(h, /^\/[a-z0-9/-]+$/, h);
    const dir = `src/app${h}`;
    let ok = false;
    try {
      readFileSync(`${dir}/page.tsx`);
      ok = true;
    } catch {
      // A hub under a dynamic segment ("/games/<slug>", "/sealed/<type>") is pinned by its own test.
      ok = /^\/(games|sealed)\//.test(h);
    }
    assert.ok(ok, `${h} has no page`);
  }
  // The rail never repeats a link, and the phone row is a subset of the rail.
  const rail = groups.flatMap((g) => g.links).map((l) => l.href);
  assert.equal(new Set(rail).size, rail.length);
  for (const l of phoneNav()) assert.ok(l.href === "/tools" || rail.includes(l.href), `${l.href} is in the phone row but not the rail`);
});

test("the homepage order: hero, most popular (2026-11-20), sealed, deals, the ad block (mid-page, 2026-11-25), reviews, guides, FAQ", () => {
  const src = readFileSync("src/app/page.tsx", "utf8");
  const order = ["<CreatorsBubble />", "<SealedHero", "title={`Most popular", "Today's top deals", "<InlineAds ", "<SiteReviews />", 'title="Guides"', "Frequently asked questions"];
  let at = -1;
  for (const o of order) {
    const i = src.indexOf(o, at + 1);
    assert.ok(i > at, `${o} out of order`);
    at = i;
  }
  for (const gone of ["TOOLS", "MoverList", "Set price guides", "CreatorsTeaser", "AdSlot"]) assert.doesNotMatch(src, new RegExp(gone), gone);
  // The newest released set is linked in the hero as words, at every width (merch, 2026-11-22).
  assert.match(src, /latest && <Link href=\{`\/sets\/\$\{latest\.slug\}`\}/);
});
