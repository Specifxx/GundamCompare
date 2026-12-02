// Every single user sees the ads (owner, 2026-12-02): no page is ad-free and no ad unit depends on who is visiting.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { hasOwnBanner } from "../src/lib/own-banner-paths";

const src = (f: string) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const UNITS = ["src/components/GutterAds.tsx", "src/components/DockAds.tsx", "src/components/InlineAds.tsx", "src/components/SiteBanner.tsx", "src/components/TcgSalePopup.tsx"];

test("no ad-free pages and no route gate remain", () => {
  assert.equal(existsSync(new URL("../src/components/AdRouteGate.tsx", import.meta.url)), false);
  assert.equal(existsSync(new URL("../src/lib/ad-free-paths.ts", import.meta.url)), false);
  assert.doesNotMatch(src("src/app/layout.tsx"), /AdRouteGate|adFreePath/);
});

test("every page gets exactly one banner: its own, or the layout's", () => {
  for (const p of ["/", "/card/x", "/kit/x", "/kits", "/sealed", "/sealed/box", "/sets/x"]) assert.equal(hasOwnBanner(p), true, p);
  for (const p of ["/premium", "/premium/return", "/account", "/account/verify", "/collection", "/watching", "/giveaway", "/login", "/dashboard", "/profile", "/about"]) assert.equal(hasOwnBanner(p), false, p);
  assert.match(src("src/app/layout.tsx"), /<SiteBanner /);
});

test("no ad unit reads who is visiting", () => {
  for (const f of UNITS) {
    const s = src(f);
    assert.doesNotMatch(s, /premium-member|usePremium|readStored|refreshPremium|data-adfree|localStorage\.getItem\([^)]*premium/i, `${f} must not depend on the member`);
  }
});
