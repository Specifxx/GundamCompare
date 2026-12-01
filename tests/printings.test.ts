import { test } from "node:test";
import assert from "node:assert/strict";
import { otherPrintings, printingKey } from "../src/lib/printings";

const c = (slug: string, name: string, rarity: string, setId = 1) => ({ slug, name, kind: "card" as const, number: "GD01-001", rarity, setId });
const all = [
  c("bael", "Gundam Bael", "Legend Rare"),
  c("bael-lr", "Gundam Bael (LR+)", "LR+"),
  c("bael-lr-st", "Gundam Bael (LR++)", "LR++", 2),
  c("other", "Gundam Barbatos", "Rare"),
  { slug: "box", name: "Gundam Bael", kind: "sealed" as const, number: null, rarity: null, setId: 1 },
];
const price: Record<string, number> = { bael: 500, "bael-lr": 4000, "bael-lr-st": 999900 };

test("key drops the rarity bracket", () => assert.equal(printingKey("Gundam Bael (LR+)"), "gundam bael"));

test("siblings only, dearest real price first, placeholder market last, sealed and other cards left out", () => {
  const rows = otherPrintings(all[0], all, (s) => price[s] ?? null);
  assert.deepEqual(rows.map((r) => r.slug), ["bael-lr", "bael-lr-st"]);
});

test("a card with no sibling, and a sealed product, get nothing", () => {
  assert.deepEqual(otherPrintings(all[3], all, () => null), []);
  assert.deepEqual(otherPrintings(all[4], all, () => null), []);
});
