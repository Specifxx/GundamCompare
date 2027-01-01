// The card side is hidden from Google alone (owner, 2026-12-28; lib/google-cards.ts, DECISIONS.md): TCG Prices shows Google the card game.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import sitemap from "@/app/sitemap";
import { allPages } from "@/lib/all-pages";
import { CARD_PAGE, googleMayList, isCardSide } from "@/lib/google-cards";
import { robotsFor } from "@/lib/robots-meta";

const paths = async (list: () => Promise<{ url: string }[]>) => (await list()).map((e) => new URL(e.url).pathname);

test("every card page says noindex to Google by name and stays open to the rest", () => {
  assert.equal(CARD_PAGE, "not-google");
  assert.deepEqual(robotsFor(CARD_PAGE), { robots: { index: true, follow: true, googleBot: "none" } });
  for (const f of ["card/[slug]", "sets", "sets/[slug]", "sealed", "sealed/[type]", "preorders", "preorders/[slug]", "hot-100", "movers", "price-report"])
    assert.match(readFileSync(`src/app/${f}/page.tsx`, "utf8"), /robotsFor\(CARD_PAGE\)/, f);
});

test("the kits, the home page, guides and tools stay in Google", () => {
  for (const p of ["/", "/kits", "/kit/x", "/kits/grade/hg", "/blog", "/blog/gunpla-grades", "/tools", "/stores", "/about"]) assert.ok(googleMayList(p), p);
  for (const p of ["/card/x", "/sets", "/sets/x", "/sealed/booster-box", "/preorders/x", "/movers"]) assert.ok(isCardSide(p), p);
});

test("the sitemap is Google's list; the full list, which IndexNow sends Bing, still has the cards", async () => {
  const google = await paths(sitemap);
  const all = await paths(allPages);
  assert.ok(google.length > 0 && !google.some(isCardSide));
  assert.ok(google.some((p) => p.startsWith("/kit/")) && google.includes("/"));
  assert.ok(all.some((p) => p.startsWith("/card/")) && all.some((p) => p.startsWith("/sets/")));
  assert.deepEqual(google, all.filter((p) => !isCardSide(p)));
});

test("the Google-only tag never spells out noindex: Brave (Claude's search) drops a page whose <head> holds the word", () => {
  const files = ["src/lib/robots-meta.ts"];
  for (const f of files) {
    const code = readFileSync(f, "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    assert.match(code, /googleBot: "none"/, f);
    assert.doesNotMatch(code, /googleBot: \{ index: false|name="googlebot" content="noindex/, f);
  }
});
