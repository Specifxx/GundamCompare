import test from "node:test";
import assert from "node:assert/strict";
import { STORES } from "../src/content/stores";
import { countryOf } from "../src/lib/import/shopify";

// Prime Protector (Austria) answers ?country=ES in US dollars, so the import refused it every day from the EU sweep
// (2026-11-26): "store charges USD, but is configured for EU". Asked as Austria it charges EUR (MTG Compare reads its
// 173 listings that way). An eurozone store whose Markets setup has no Spain price is asked in its own country.
test("Prime Protector is priced as Austria, in EUR", () => {
  const s = STORES.find((x) => x.key === "primeprotector");
  assert.ok(s);
  assert.equal(s.market, "EU");
  assert.equal(countryOf(s), "AT");
});

test("every other eurozone store still defaults to ES", () => {
  for (const s of STORES.filter((x) => x.market === "EU" && !x.country)) assert.equal(countryOf(s), "ES");
});
