/** @type {import('next').NextConfig} */
// Cost notes (mirrors Rift Compare, DECISIONS.md "Cached pages refresh every 6
// to 24 hours"): public pages read committed JSON under data/, never the
// database, so the data files must ship with every server function.
// One CDN copy per catalogue URL (owner, 2026-11-04, the engine port; MTG Compare and OP Compare did the same on
// 2026-10-17, when ISR writes were the largest line of the bill): the card, kit, set, sealed, hub and pre-order pages are
// `dynamic = "force-dynamic"` and Vercel's CDN keeps each rendered copy for a day, serving it stale for another day while one
// render refreshes it. No ISR write, no data-cache entry per page, nothing prerendered at build. The header never covers
// /go (a redirect per click) or /api.
const CDN_CACHE = "public, s-maxage=86400, stale-while-revalidate=86400";
const CDN_PAGES = ["/premium/:tool", "/card/:slug", "/kit/:slug", "/sets/:slug", "/sealed/:type", "/cards/rarity/:slug", "/cards/:facet", "/cards/:facet/:slug", "/games/:slug", "/kits/grade/:grade", "/kits/scale/:scale", "/preorders/:slug"];

const RETIRED = [
  { source: "/cards/rarity/:path*", destination: "/blog/gundam-card-game-rarities-explained" },
  { source: "/cards/:facet/:path*", destination: "/sealed" },
  { source: "/cards/:facet", destination: "/sealed" },
  { source: "/tools/rising", destination: "/tools" },
  { source: "/tools/demand", destination: "/tools" },
  { source: "/tools/trade", destination: "/tools" },
  { source: "/tools/best-basket", destination: "/tools" },
  { source: "/blog/freedom-ascension-most-valuable-cards", destination: "/sets/freedom-ascension" },
  { source: "/blog/eternal-nexus-most-valuable-cards", destination: "/sets/eternal-nexus" },
  { source: "/blog/phantom-aria-most-valuable-cards", destination: "/sets/phantom-aria" },
  { source: "/blog/steel-requiem-most-valuable-cards", destination: "/sets/steel-requiem" },
  { source: "/blog/dual-impact-most-valuable-cards", destination: "/sets/dual-impact" },
  { source: "/blog/newtype-rising-most-valuable-cards", destination: "/sets/newtype-rising" },
  { source: "/blog/most-expensive-gundam-card-game-cards", destination: "/sealed" },
  { source: "/blog/gundam-card-game-colours-prices-compared", destination: "/sealed" },
  { source: "/blog/gd06-stardust-trails-card-list-prices", destination: "/sets/stardust-trails" },
];

module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Card art is served straight from TCGplayer's CDN at the size we ask for;
    // Vercel image optimisation is billed per source image, so it stays off.
    unoptimized: true,
  },
  experimental: {
    outputFileTracingIncludes: {
      // data/amazon: ASINs from the daily refresh; data/amazon-live: the prices this build fetched (lib/amazon-live.ts).
      "/**": ["./data/public/**/*", "./data/history/**/*", "./data/store-lows/**/*", "./data/amazon/*.json", "./data/launch/*.json", "./data/amazon-live/*.json", "./data/fetch-live/*.json", "./data/shipping/borrowed.json"],
    },
  },
  async redirects() {
    return [
      // The Vercel project aliases gundamcompare.vercel.app and gundam-compare.vercel.app (the real one, AEO audit 18 Dec) 308 to https://gundamcompare.com (2026-12-14, AEO research: Google listed mtgcompare.vercel.app beside
      // mtgcompare.app). Only the project's own alias: deployment URLs keep serving for the deploy probes, and /api/* is left
      // alone so a webhook or eBay POST is never sent through a redirect.
      { source: "/", has: [{ type: "host", value: "(?:gundamcompare|gundam-compare)\\.vercel\\.app" }], destination: "https://gundamcompare.com/", permanent: true },
      { source: "/:path((?!api/).+)", has: [{ type: "host", value: "(?:gundamcompare|gundam-compare)\\.vercel\\.app" }], destination: "https://gundamcompare.com/:path", permanent: true },
      { source: "/deals", destination: "/tools/deal-finder", permanent: true },
      // /search is the address people and browsers guess for site search (design pass 2026-12-16: it 404ed). The query
      // string rides the redirect to /cards, the WebSite SearchAction target.
      { source: "/search", destination: "/cards", permanent: true },
      // Sealed only (2026-12-18, DECISIONS.md): the card hubs, the card tools and the guides that were card price tables
      // 301 to the sealed pages. /cards itself stays, as the search page (noindex); every /card/<card> URL redirects from
      // the card page (data/public/culled.json, lib/culled.ts). Small on purpose: Vercel caps routes per deployment.
      ...RETIRED.map((r) => ({ ...r, statusCode: 301 })),
    ];
  },
  // The shared account and alert service, on THIS site's own address (owner, 2026-11-19: sign-in never sends a visitor to another
  // site). Vercel proxies these three paths to the service; the browser's address bar never leaves this site. Only these paths.
  async rewrites() {
    return [
      { source: "/account-service/alerts/:path(confirm|manage|unsubscribe)", destination: "https://riftcompare.com/api/sister-alerts/:path" },
      { source: "/account-service/oauth/:provider(google|discord)", destination: "https://riftcompare.com/api/sister-premium/oauth/:provider" },
      { source: "/account-service/oauth/:provider(google|discord)/callback", destination: "https://riftcompare.com/api/auth/oauth/:provider/callback" },
    ];
  },
  async headers() {
    return [
      // Vercel-Cache-Tag: the purge (src/lib/live-data.ts, /api/live-data) marks every price page stale by this tag when new prices are live.
      ...CDN_PAGES.map((source) => ({ source, headers: [{ key: "Vercel-CDN-Cache-Control", value: CDN_CACHE }, { key: "Vercel-Cache-Tag", value: "prices" }] })),
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

// Traffic gate (owner, 19 Dec 2026): ads and pop-ups by consistent daily visitors, read once at build (traffic-gate.cjs).
const { trafficGateEnv } = require("./traffic-gate.cjs");
const trafficGateBase = module.exports;
module.exports = async (...args) => {
  const base = typeof trafficGateBase === "function" ? await trafficGateBase(...args) : trafficGateBase;
  const env = await trafficGateEnv("gundam");
  return { ...base, env: { ...(base.env || {}), ...env } };
};
// Tests and scripts that read the config's fields directly (redirects, headers) still find them.
if (typeof trafficGateBase === "object") Object.assign(module.exports, trafficGateBase);
