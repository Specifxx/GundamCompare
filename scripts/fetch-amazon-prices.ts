// Runs first in every Vercel build: today's Amazon prices, in every market with its own Amazon (US, UK, CA, AU, EU), for the
// ASINs scripts/amazon-asins.ts found, written to data/amazon-live/<MARKET>.json (git-ignored). Amazon's licence lets a
// price be kept for 24 hours and shown with its time, so prices are fetched by each build and never committed; the product
// page shows one only while under 24 hours old (lib/amazon-live.ts) and the browser hides it after that. Most-compared
// products first, AMAZON_BUILD_CALLS getItems calls a market (ten ASINs each, one a second; BUILD_CALLS by default, about 35
// seconds of build each). A price under 60% or over 160% of the product's in-stock store median is dropped (a different
// count, a marketplace seller's fantasy). Without credentials, or on any error, it writes nothing and never fails the
// build; a store whose account has no API access yet (403) is skipped and the next market still runs.
// Gunpla kits (2026-11-10) follow the sealed products with their own AMAZON_KIT_BUILD_CALLS (KIT_BUILD_CALLS by default), keyed by JAN and
// held to the same 60–160% of the kit's in-stock hobby-shop median.
//   npx tsx scripts/fetch-amazon-prices.ts
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { AMAZON_STORES } from "@/lib/affiliate";
import { AmazonRefused, credentialsFor, creatorsClient, MARKETS as API, pickListing, PRICE_RESOURCES } from "@/lib/amazon-creators";
import type { AsinFile, LiveFile } from "@/lib/amazon-live";
import type { Market } from "@/lib/site-types";
import { API_MARKETS, marketKits, marketSealed, median } from "./amazon-shared";

const asinsFile = (m: Market) => path.join(process.cwd(), "data", "amazon", `asins-${m}.json`);
/** getItems calls a build, ten ASINs each (owner, 2026-12-29: each site's share of the network's Amazon calls is its share of buy clicks). */
const BUILD_CALLS = { us: 5, other: 2 };
/** The same share's calls for Gunpla kits. */
const KIT_BUILD_CALLS = { us: 25, other: 8 };
const OUT_DIR = path.join(process.cwd(), "data", "amazon-live");

async function market(m: Market) {
  const store = AMAZON_STORES[m];
  const api = API[m];
  if (!store || !api) return;
  const creds = credentialsFor(m);
  if (!creds || !existsSync(asinsFile(m))) return console.log(`Amazon prices ${m}: no credentials or no ASINs yet, skipped.`);
  const known = JSON.parse(readFileSync(asinsFile(m), "utf8")) as AsinFile;
  const cap = m === "US" ? BUILD_CALLS.us : BUILD_CALLS.other;
  const sealed = marketSealed(m)
    .filter((x) => known[String(x.p.id)]?.asin)
    .slice(0, Math.min(cap, Number(process.env.AMAZON_BUILD_CALLS || cap)) * 10)
    .map((x) => ({ key: String(x.p.id), prices: x.prices }));
  const kitCap = m === "US" ? KIT_BUILD_CALLS.us : KIT_BUILD_CALLS.other;
  const kitRows = marketKits(m)
    .filter((k) => known[k.jan]?.asin)
    .slice(0, Math.min(kitCap, Number(process.env.AMAZON_KIT_BUILD_CALLS || kitCap)) * 10)
    .map((k) => ({ key: k.jan, prices: k.prices }));
  const todo = [...sealed, ...kitRows];
  if (!todo.length) return console.log(`Amazon prices ${m}: no ASINs for in-stock products yet.`);
  const client = await creatorsClient(m, store.tag, creds);
  const fetchedAt = new Date().toISOString();
  const prices: LiveFile["prices"] = {};
  for (let i = 0; i < todo.length; i += 10) {
    const batch = todo.slice(i, i + 10);
    const ids = [...new Set(batch.map((x) => known[x.key].asin!))];
    let items;
    try {
      items = await client.call("getItems", { itemIds: ids, itemIdType: "ASIN", resources: PRICE_RESOURCES });
    } catch (e) {
      console.log(`Amazon prices ${m}: ${(e as Error).message}`);
      if (e instanceof AmazonRefused) break;
      continue;
    }
    for (const x of batch) {
      const asin = known[x.key].asin!;
      const it = items.find((it) => it.asin === asin);
      const pick = it && pickListing(it, api.currency);
      if (!pick) continue;
      const cents = Math.round(pick.amount * 100);
      const ref = median(x.prices);
      if (ref && (cents < ref * 0.6 || cents > ref * 1.6)) continue;
      prices[x.key] = { asin, cents };
    }
  }
  if (!Object.keys(prices).length) return console.log(`Amazon prices ${m}: none (${client.calls()} calls).`);
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(path.join(OUT_DIR, `${m}.json`), JSON.stringify({ fetchedAt, prices } satisfies LiveFile) + "\n");
  console.log(`Amazon prices ${m}: ${Object.keys(prices).length} of ${todo.length} ASINs priced in ${client.calls()} calls.`);
}

async function main() {
  rmSync(OUT_DIR, { recursive: true, force: true });
  for (const m of API_MARKETS) await market(m).catch((e) => console.log(`Amazon prices ${m} skipped: ${(e as Error).message}`));
}

main().catch((e) => console.log(`Amazon prices skipped: ${(e as Error).message}`));
