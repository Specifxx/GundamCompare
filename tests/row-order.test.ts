import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// BUG-02 (2026-12-02): cheapest first, whatever its source; eBay, TCGplayer and Amazon sit in a labelled Marketplaces block
// below the cheapest stores. The table's `display` order (lib/price-rows.ts) already leads with the cheapest row, so the
// quick view (compact, no reordering) leads with it too; the full page re-sorts stores first with the best price leading.
test("the table leads with the cheapest row and puts Amazon in the Marketplaces block below", () => {
  const s = readFileSync(new URL("../src/components/PriceTable.tsx", import.meta.url), "utf8");
  assert.match(s, /const lead = below && cheapest && pinned\.includes\(cheapest\) \? cheapest : null;/, "the best price leads even when it is a marketplace");
  assert.match(s, /const below = !compact && !maxRows && /);
  assert.match(s, /Marketplaces <span className="ad-pill/);
  assert.match(s, /data-marketplaces/);
  assert.doesNotMatch(s, /btn-amazon/);
});
