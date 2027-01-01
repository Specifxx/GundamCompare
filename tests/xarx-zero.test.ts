import test from "node:test";
import assert from "node:assert/strict";
import { postBySlug } from "../src/lib/posts";
import { renderPost } from "../src/lib/post-render";

test("the XARX-ZERO guide shows each shop's own price and currency for the first kit, and no empty token", () => {
  const html = renderPost(postBySlug("gundam-rg-xarx-zero-kits-release-dates")!.html);
  assert.doesNotMatch(html, /\{\{/);
  assert.ok(/<th>Shop<\/th>/.test(html) || /No hobby shop we read takes orders/.test(html));
  // A pound price must never read as dollars (the 30 December slip).
  for (const row of html.match(/<tr>.*?<\/tr>/g) ?? []) if (/<td>UK<\/td>/.test(row)) assert.match(row, /£/);
});

test("a kit nobody sells says so, and draws no empty table", () => {
  assert.match(renderPost("{{kit:0000000000000}}"), /No hobby shop we read takes orders for it today/);
});
