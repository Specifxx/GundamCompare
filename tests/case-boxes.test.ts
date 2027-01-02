import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { boxesInCase, perBoxCents } from "@/lib/case-boxes";
import { products } from "@/lib/data";

test("a case's boxes come from its title, else from the game; other cases state none", () => {
  const c = (name: string, sealedType = "Case") => ({ name, sealedType });
  assert.equal(boxesInCase(c("Stardust Trails Booster Box Case")), 12);
  assert.equal(boxesInCase(c("Foo Booster Box Case (6 Boxes)")), 6);
  for (const n of ["Freedom Ascension Deck Build Box Case", "Freedom Ascension Sleeved Booster Pack Case", "Starter Deck 11: Aquatic Assault Display Case"]) assert.equal(boxesInCase(c(n)), null, n);
  assert.equal(boxesInCase(c("Stardust Trails Booster Box", "Booster Box")), null);
  assert.equal(boxesInCase(c("Foo Booster Box Case"), undefined), 12);
  assert.equal(perBoxCents(89944, 12), 7496); // never rounded down
});

test("the catalogue's booster box cases are found", () => {
  assert.ok(products().filter((p) => boxesInCase(p)).length >= 5);
});

test("the sealed page sells cases, the home page leads there, the buy block says what a box costs", () => {
  assert.match(readFileSync("src/app/sealed/page.tsx", "utf8"), /id="cases"[\s\S]*from="sealed_cases"/);
  assert.match(readFileSync("src/app/page.tsx", "utf8"), /href: "\/sealed#cases"/);
  assert.match(readFileSync("src/components/SealedQuickBuy.tsx", "utf8"), /data-per-box/);
});

test("the buy block leads with TCGplayer (owner, 2027-01-02) and still names a shop's lower price", () => {
  const s = readFileSync("src/components/SealedQuickBuy.tsx", "utf8");
  assert.match(s, /const paid = paidFirst \|\| !!tcg;/);
  assert.match(s, /local\.currency !== tcg\.currency \|\| local\.cents < tcg\.cents/);
});
