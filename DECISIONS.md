# Decisions

Newest at the bottom. Each entry: what was decided, why, and what it replaced.

## Launch architecture: the Rift Compare playbook, rebuilt lean — 2026-10-25

**Owner:** "I want now expand to Lorcana Compare and Gundam Compare … design the
website in the exact same way as Rift Compare and OP Compare … minimize costs
in Vercel, the optimizations that Rift Compare has."

**Not a fork.** Rift Compare's repo is ~1,000 source files, most of them
Riftbound-specific (Radiance, legends, runes, its arcade). Forking would carry
all of that and its Neon history. Instead one engine was written for both new
sites, keeping Rift's decisions rather than its code:

* **Public data in files, not Neon** (Rift's `PUBLIC_DATA_MODE=files`, here the
  only mode). The daily import writes `data/public/*.json` and per-set history
  files; pages read them. Neon carries accounts, alerts and clicks only.
* **One build a day.** Rift's `[deploy]` subject gate, unchanged. The daily data
  commit is the release; `production-deploy.yml` is the fallback/manual button.
* **Nothing prerendered at build, revalidate ≥ 6 hours** (Rift, DECISIONS
  2026-09-11 and 2026-10-14).
* **Halloween theme** from Rift's `lib/season.ts`: visitor-local window
  16–31 October, stamped before paint, so ISR caching cannot keep it on into
  November.
* **Affiliate accounts shared with Rift:** the same eBay Partner Network
  campaign and TCGplayer Impact link, with a per-site `customid`/`subId`.

## eBay: 2,500 calls a day, nothing under $20, value × demand × staleness — 2026-10-25

**Owner:** "you have a 2,500 quota for each of the websites because we're
splitting the quota … don't use it for anything that's under $20 … think about
a good strategy depending on the demand and the popularity."

Both sites use one eBay app (5,000/day). Each site counts its own calls and
stops at 2,500, and also never spends below the app's live remaining count
minus a reserve of 100. The sites run at different hours (Lorcana 06 UTC,
Gundam 18 UTC) so each eBay day (it resets at midnight Pacific) holds one run of
each.

Eligible: TCGplayer reference price ≥ $20. Refresh interval by value ($100+
daily, $50–100 every 2 days, $20–50 every 4), shortened by demand (affiliate
clicks in 30 days: 3+ → 2 days, 10+ → daily) and halved for chase rarities,
booster boxes/cases and sets released in the last 45 days or upcoming. Due
products are ranked by log(price) × (1 + log2(1 + clicks)) × boosts × how
overdue, and the budget is spent from the top: 75% on eBay US, 12.5% each on
eBay UK and AU for the top of the ranking. An eBay result is shown for up to
five days. The homepage "eBay Picks" banner reuses these results (no extra
calls).

## Store matching: number and name, or nothing — 2026-10-25

Rift Compare's lesson: a wrong match puts a common's price and a buy button on
a chase card's page. Cards match on number + ≥60% of the name, variant markers
must agree (Enchanted, LR+, a generic "parallel" ↔ the product's "+" rarity);
titles without a number match only by exact name inside a set the product type
or tags name; ties are no match; non-English product never matches; a price
under ¼ or over 4× TCGplayer's is dropped. On the first runs (2026-10-24) the
price-outlier audit flagged ~4% of priced Gundam offers, and the samples
checked were genuine market spread rather than wrong cards.

## Admin is hard-coded — 2026-10-25

**Owner:** "just make bill.jyang101@gmail.com the admin. I just hard code that
in." `SITE.adminEmails`; `ADMIN_EMAILS` (env) can add more, never remove.

## eBay keys are secrets, not source — 2026-10-25

The owner offered to have the eBay keys hard-coded. The App ID is harmless, but
the Cert ID is the app's client secret and this repo's `data/` is published, so
both go into GitHub Actions secrets (`EBAY_CLIENT_ID`, `EBAY_CLIENT_SECRET`)
via the setup prompt instead. On 2026-10-25 the pair returned
`invalid_client` from eBay's token endpoint: a new production keyset stays
disabled until the Marketplace Account Deletion notification is configured or
an exemption is filed (docs/SETUP.md, step 4).

## Store coverage: every Rift Compare store, plus the sister sites' — 2026-10-25

**Owner:** "we want to have as many sources as possible … Take a look at how
many stores RiftCompare has. If we can get like 80% of that, or more … aim for
at least 200 stores."

Rift Compare tracks 221 Shopify stores. Every one, plus the 321 other stores in
OP Compare's and MTG Compare's lists and an agent search of US/UK stores, was
probed: `/collections.json` for a Lorcana / Gundam Card Game collection (no
Gunpla, Gundam Assemble or Japanese-only collections), then that collection's
`products.json` checked for real product. Collections that came back empty, and
duplicate hostnames of one shop, were dropped after the first full import.
Result: Lorcana 318 stores, Gundam 189 (80% of Rift is 177). On the 2026-10-25
run Lorcana had 379,097 prices; a $20+ card is listed at a median of 56 stores
(6 in stock), and Gundam at 27 (5 in stock). Expensive singles sell out, so
tiles show both "N stores · M in stock", and out-of-stock rows stay in the price
table (dimmed) with their last price.

Stores are fetched 8 at a time (each still one page at a time) so ~300 stores
fit the workflow's timeout. Prices are stored as compact tuples, one file per
set (`data/public/prices/`), plus `summary.json` for list pages: the single
`prices.json` had reached 95 MB.

Currency is now proved per store: four Canadian stores had been labelled US by
the probe (their CAD prices would have shown as US$) and one New Zealand store
as Australian. They were corrected or removed, and the daily import now reads
each store's `/cart.js` currency first and refuses a store whose currency is not
its market's, the ops monitor reporting it.

The same day the cause of a worse bug was found: without `?country=` Shopify
Markets answers in the visitor's currency, and the runners are in the US, so
every non-US store's prices had come back converted to USD (Gameology's A$179.95
box as 135.00) and been labelled local. Every store request now sends the
store's own country (`countryOf`, eurozone → ES as on Rift Compare).

Not yet covered: big non-Shopify US stores (CoolStuffInc, Star City Games,
Troll and Toad, GameNerdz). Each needs its own scraper, and several sit behind
Cloudflare challenges.

## Domains are .com; eBay account deletion is a real endpoint — 2026-10-25

**Owner:** "Lorcanacompare.com and Gundam compare.com are both domains that I
just now bought in Vercel." `SITE.domain` and every link moved from the
planned `.app` names. The sister-site links point at the .com domains; Rift
Compare's own footer was not touched (owner: don't edit Rift Compare).

eBay disables a production keyset until the app handles Marketplace Account
Deletion notifications. Rather than file the exemption, both sites serve
`/api/ebay/account-deletion`: GET answers eBay's challenge with
sha256(challenge_code + EBAY_VERIFICATION_TOKEN + endpoint URL), POST
acknowledges a notice with 200. No eBay user data is stored, so there is
nothing to delete. The shared app registers the Lorcana site's endpoint only.

## Buy clicks are Vercel Analytics events too — 2026-10-25

**Owner:** "enable Vercel web analytics and also … by-click events … the
retailer that it's coming from for each website."

Every buy link already goes through `/go` (which tags the affiliate URL and
writes a `ClickEvent` row for /admin). `BuyClickTracker` (in the root layout)
listens for clicks and middle-clicks on any `/go?` link and sends the Vercel
event `buy_click` with retailer (display name), retailer_key, market,
product, page and destination host. One listener means a new buy button
anywhere is tracked without extra code. Custom events need Vercel Pro; the
`ClickEvent` log works on any plan. Amazon links use Rift Compare's tag
`riftcompare-20` until each site has its own `AMAZON_ASSOCIATE_TAG`.
`tests/affiliate.test.ts` pins the EPN, Impact and Amazon tagging.

## Neon only where it is essential — 2026-10-25

**Owner:** "most of the data, like any sort of public data, is now stored [in
files] … we really aren't using Neon at all for a lot of things, it's only for
… private data that it must have. Make sure there's not much dependency on Neon."

This site was built that way from the start (public data is only files), and
two remaining touchpoints were tightened:

* `/api/me` (called on every page view by a signed-in visitor) reads a signed
  snapshot of the account (email, tier, admin) from the session cookie, and
  goes to Neon at most once a day per visitor to refresh it. Signed-out
  visitors never cause a query.
* `/go` gives its click-log insert 800 ms at most. A slow or missing database
  costs a log row, never a buy click (Vercel's `buy_click` event still records it).

Neon is used for exactly: accounts and sessions refresh, price alerts and
their daily email run, the affiliate click log (admin dashboard and the eBay
demand signal), contact/newsletter rows and Stripe webhook idempotency. Built
and served with `DATABASE_URL` unset on 2026-10-25, every public page, search,
the sitemap and the affiliate redirect still worked. `tests/no-db-on-public-pages.test.ts`
fails if a public page or component imports the database or session reader.

## Paid plans "coming soon"; the first 50 accounts get Premium free — 2026-10-25

**Owner:** "for the premium features, we'll just say coming soon. And we'll
just give the first 50 accounts that register premium … I can't be bothered to
set up Stripe right now."

Sign-up gives the first 50 non-admin accounts per site `foundingMember`,
`tier: premium` and `premiumUntil: 2100-01-01` (Premium for good). /premium
shows the founding offer with places left (`/api/founding`, one count query
cached five minutes at the edge) and "Coming soon" on Plus and Premium. The
checkout API refuses until `PAYMENTS_ENABLED=1` and a Stripe key are set; the
Stripe code is complete and documented in docs/SETUP.md ("Turning payments
on"). Tested 2026-10-25 against a local Postgres: accounts 1–50 founding
Premium, 51–52 free, the counter at 0, checkout answering "coming soon".

## Google is the only sign-in method — 2026-10-25

**Owner:** "I want Google OAuth … just like how we did it for Rift Compare …
That's the only sign-in method."

`/api/auth/google` → Google (authorization-code flow, random `state` in a
10-minute httpOnly cookie, scopes openid/email/profile) →
`/api/auth/google/callback`, which checks the state, requires a verified
email, finds the account by Google id or email (or creates it; the first 50
non-admin accounts become founding members, as before) and signs in with the
same session cookie. Email/password sign-up and login were removed with
bcrypt; `passwordHash` stays as an unused nullable column so the schema
change is additive. `next` only accepts same-site paths. Setup:
docs/GOOGLE-OAUTH-PROMPT.md (one Google Cloud project, one web client per
site, `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` in each Vercel project).

## Price comparison only: accounts, Premium, alerts, email and the database removed — 2026-10-25

**Owner:** "I don't care about the sign-in feature anymore … get rid of the
sign-in features. We don't need the user accounts at all. Get rid of the
premium … just have it in an archive … get rid of anything that we need to send
as an email to users. We don't need Resend … it's just a website that helps you
compare the price of cards, monetized through affiliates and in the future,
potentially ads … make it more minimalistic."

Removed from the build and moved to `archive/accounts-premium/` (README there
explains how to restore): Google sign-in and sessions, the Prisma/Neon
database, Free/Plus/Premium and Stripe, founding members, price alerts and
their email run, Resend and owner notifications, the contact form, the
newsletter and /admin. The full price history is now public on every card
page. Contact is a mailto link to the public address. Clicks are recorded only
by the Vercel `buy_click` event, so the eBay prioritiser ranks by value,
rarity, sealed type and set age (its demand input is an empty map). The ops
monitor fails its workflow run instead of sending email: GitHub notifies the
owner. This supersedes the account, Premium, founding-member, Google sign-in
and Neon entries above. The eBay Marketplace Account Deletion endpoint stays
(eBay requires it, and it stores nothing).

## Rift Compare's Premium tools are free here; new logo and link thumbnail — 2026-10-25

**Owner:** "a lot of the features that we have on Rift Compare, like Deal
Finder, Rising Cards, Demand Finder … let's just make it all free … any users
can use it for free."

`/tools` hosts them, free and account-less, all computed from the daily
summary (`src/lib/tools.ts`):

* **Deal Finder:** every in-stock store or eBay offer 8–60% under TCGplayer
  market, in every market (converted to USD for the comparison), capped at the
  1,200 biggest savings. Filters are client-side. `/deals` 308s here.
* **Rising Cards:** up more than 2% in 7 days and not down over 30, weighted
  by the size of the rise, the 30-day trend and how few stores still have stock.
* **Demand Finder:** cards listed at 10+ stores, ranked by the share sold out.
* **Best Basket:** paste a list and get the cheapest in-stock price per card
  in your market (US TCGplayer/eBay as fallback), plus the stores that can
  fill most of it. A plain name matches the base printing; add the number for
  a variant. Postage is not included (Rift Compare's measured postage was not
  ported).
* **Trade Calculator** and **Selling Fee Calculator** (TCGplayer 10.75% +
  2.5% + $0.30; eBay 13.25% + $0.40, labelled as estimates).

Not ported: Box EV (no reliable pull rates yet, and a wrong EV misleads
buyers) and the pull tracker (it needs accounts).

**Logo:** original marks, not trademarks. Lorcana is a faceted hexagonal ink
crystal with an ink drop and sparkles. Gundam is a mecha head with V-fin, eyes
and red chin. `src/content/logo.tsx` is the source; `icon.svg`, `apple-icon.png`
and the header use it. **Link thumbnail** (`opengraph-image.jpg` /
`twitter-image.jpg`, 2400×1260) is built like Rift Compare's: headline, logo
and bullets on the left, real screenshots of a card page's price table and a
set page in browser frames on the right. Blog posts set it explicitly, because
their own `openGraph` would otherwise drop it.

**eBay matching tightened** after the first production runs put a Japanese
"Set of 3" and PSA/TAG-graded slabs on English raw cards: graded and
non-English listings are rejected, the price floor rose from 40% to 50% of
market, and each import re-checks saved results against the current rules,
so a tightened rule purges old matches without spending calls.

## eBay is highlighted, and its coverage was raised before launch — 2026-10-25

**Owner:** "make sure that eBay prices are highlighted, and all the eBay
prices are on the websites … the API keys are working before we make these
posts."

Every card page now opens its price comparison with an eBay call-out: the
cheapest Buy It Now in the visitor's market (eBay US as the fallback), with
shipping where eBay gives it, an eBay-blue "Buy on eBay" button and an "All
eBay listings" search link. Both go through /go, so the affiliate tags and the
`buy_click` event apply. eBay rows in the table carry the eBay wordmark, a
tint and the same button.

The keys were confirmed working (a token was issued and the live remaining
count read) and the first production runs were audited. Three matcher gaps
were fixed:

* Promos numbered "14" on TCGplayer but "14/P3", "14/D23" or "6/CC1" by sellers
  now match on the numerator.
* Sealed queries no longer contain an apostrophe ("Illumineer's" found nothing).
* Bracketed qualifiers ("Store Tournament Winner Pack 01", "SDCC 2026") must
  be at least half present in the title, so a participation card or a magazine
  promo never takes a winner card's price. Numbers in brackets don't count,
  and NTC / WCS are expanded.

`scripts/ebay-recheck-misses.ts` re-queried only the products without a match,
inside each site's daily share: about 1,060 calls in total.

Result on 2026-10-25, cards worth $20+ with a live eBay price: Lorcana 407 of
493 (82%), Gundam 274 of 362 (75%), across eBay US, UK and AU. The rest had no
matching English, ungraded, single-copy Buy It Now listing. Most are event
promos and serialized cards.

## eBay: cards from $10, every sealed product — 2026-10-25

**Owner:** "all the sealed products also must have … the eBay quota … change
it to cards that are $10 or more … all the sealed products should have it as
well."

`SITE.ebay.minPriceUsd` 20 → 10, and it now applies to cards only: every
sealed product is eligible whatever its price. Pre-orders with no TCGplayer
price rank as a $50 product and are searched with no price window. Sealed
refreshes at least every 48 hours. The planner still spends from the top of a
value × demand × staleness ranking inside each site's 2,500.

Sealed matching was the weak side (cases matched 0 of 29). Three fixes:

* Sealed searches use eBay's whole Collectible Card Games category (2536).
  Cases, decks and gift sets are listed outside "Sealed Booster Boxes" (183456).
* "Boxes", "packs" and "decks" in a title count as the singular.
* Pack fillers TCGplayer lists as sealed products (inserts, lore cards,
  tokens) are typed "Insert". They never get an eBay call and don't appear on
  /sealed.
* A "Bonus Pack" product never takes a listing that says "deck only" or "no
  bonus pack".

Result on 2026-10-25 after re-checking every eligible product without an eBay
price on eBay US. Lorcana: cards $10+ 406 of 411, sealed 145 of 217 (booster
boxes 14/16, Troves 14/15, collections 17/18, starter decks 38/47, cases
24/59). Gundam: cards $10+ 396 of 458, sealed 77 of 134 (booster boxes 7/7,
booster packs 25/26, cases 7/29). Cases are the weak spot: there are few
English Buy It Now case listings.

## 2026-10-25 — SEO hygiene: www is canonical, hub pages, breadcrumbs

- **Canonical host is `www.`** (`SITE_URL` in `src/lib/site.ts`). Canonicals,
  og:url, the sitemap and robots.txt all use it. The apex → www 301 is a Vercel
  domain setting (Domains: www primary, apex "Redirect to www", 301), not code:
  a code redirect would loop while Vercel still sends www to the apex. If
  `NEXT_PUBLIC_SITE_URL` is set in Vercel it overrides this; keep it unset or www.
- **og:url follows the canonical.** The layout used to set og:url to the site
  root, so every page shared the homepage's. `canon(path)` sets both.
- **Hub pages:** `/cards/rarity/<rarity>` and `/sealed/<type>` (`src/lib/hubs.ts`),
  only for rarities/types that have products, so the sitemap never lists an
  empty hub. "+" becomes "-plus" in slugs (LR+ and LR++ must not collide).
- **Breadcrumbs** (`components/Breadcrumbs.tsx`, with BreadcrumbList schema) on
  card, set, hub and guide pages; set pages link to neighbouring sets.
- The sitemap was already clean (only 200, self-canonical, no parameters);
  checked with curl over every non-card URL and a sample of card pages.

## eBay: 1,500 calls a day, shared three ways with YGO Compare — 2026-10-26

**Owner:** "we can also split the eBay API keys that we use for Gundam and
Lorcana with Yu-Gi-Oh compare, you can use like 1,500 of that each."

`SITE.ebay.dailyBudget` drops from 2,500 to 1,500 here, in the other sister
site, and in YGO Compare (`Specifxx/ygocompare`): 4,500 of the app's 5,000,
leaving 500 for retries and the live-remaining reserve. Run hours: Lorcana 06,
YGO 12, Gundam 18 UTC, so each eBay day (midnight Pacific) still holds one run
of each site. The planner already spends from the top of value × demand ×
staleness, so the cut removes the least valuable re-checks first.

Engine changes made for YGO Compare, ported here unchanged in behaviour
(every new option is off unless `site.config.ts` sets it): `numberStyle:
"ygo"`, `slugStyle`, `catalogMinCardCents`, `extraAttrs`, `sealedTypes`,
`rarityMustAgree`/`rarityAliases`, and 1st/Unlimited editions in
`printingOf`. Two small changes do apply here: a Shopify product whose
variants each name a printing no longer turns its damaged variants into
offers of their own, and a store title carrying a Yu-Gi-Oh!-style number
(e.g. "[14HPC-132]") is never treated as sealed.

## One family of sites — 2026-10-26

Owner, after the strategy review: "execute on all the recommended items". One of
them: one family of sites people recognise, without moving any domain. The
footer's sister-sites block now names the Compare Empire family, and every live
sister site is in it (Gundam Compare and Lorcana Compare joined MTG Compare's and
DexCompare's lists the same day). YGO Compare joins once it is public.

## One engine, three repos — 2026-10-27

**Owner** chose, on the "which direction for the other sites" card, "Shared
engine + polish, no Pro": the three no-database sites keep one engine, get
RiftCompare's look, and get no accounts or Pro until a site passes about 50
Google clicks a day and RiftCompare Pro has 10 paying members.

The engine was already copied by hand into three repos, and had drifted by
three files in a day (the family footer, the ops monitor's not-yet-live
warning, YGO's store probe). Merging the repos into one was rejected: each
Vercel project, its secrets, its daily data commit and its `[deploy]` gate
point at its own repo, and moving them is owner work in three dashboards for
no visitor-facing gain. Instead `engine.json` names the engine's files,
`scripts/engine-sync.sh` copies them (keeping each repo's `package.json`
name), and `scripts/engine-drift.ts` compares git blob ids with the sisters'
`main` through the GitHub API (one tree call per engine directory, never the
whole repo: `data/` is too big for a recursive listing). On a pull request it
only reports, because the first of three PRs is always ahead of the other two;
the Tuesday run fails, so GitHub emails the owner, when drift has outlived a
release. `scripts/probe-stores.ts` is YGO research, not engine.

## RiftCompare's buy path on the card page — 2026-10-27

Second step of the owner's "Shared engine + polish, no Pro". The engine
already used RiftCompare's colours and buttons; what it lacked was
RiftCompare's buy path. At 390px wide, the card image filled the first screen
and the price table started about 1,000px down, below the image and the
attributes.

- Phones get the name, price and a "Cheapest in <market>" block with its Buy
  button first, with a small thumbnail beside the name. The big image and the
  details come after the prices. Once that block and the table have scrolled
  away, a sticky "$X at store · Buy" bar shows (RiftCompare's
  `CardMobileBuy.tsx`). Both links go through `/go` with `from=card_top` /
  `card_bar`, so `buy_click` counts them separately from table clicks.
- `lib/price-rows.ts` is the one row order (in stock, cheapest item price
  first; then the US references; then out of stock). The table, the top block
  and the bar all read it, so they can't name different "cheapest" rows.
  Before this, a store's out-of-stock row could sit above a cheaper in-stock
  one. Out-of-stock rows now fold behind "Show N out-of-stock listings".
- "Prices checked N hours ago" sits beside the table. It's relative in the
  browser, because the page is cached for six hours. The in-stock count in the
  header now says "worldwide", because it counts every market.
- The phone header fits at 390px (market picker shows the code only, theme
  toggle shows the icon only), and phones get the search box.
- `scripts/engine-sync.sh` now copies new, not-yet-committed engine files too.
- Not ported: accounts, watch buttons, Pro (owner's choice) and store codes
  (`STORE_PARTNER_DEALS` is still empty on RiftCompare; port it when a store
  signs).

## The phone Cheapest block names eBay or TCGplayer — 2026-10-27

Owner: more eBay and TCGplayer clicks, visible on a phone and clicked because
they are worth it. Below md `CardTopBuy` showed one row, and when a store is
cheapest its link earns nothing. `priceRows` now returns `paidAlternative`: the
market's cheapest in-stock eBay or TCGplayer offer when a store is cheapest and
it is within 20%, with how much more it costs. The block names it on a second
muted line ("or $13.78 on TCGplayer (+3%) →", Paid link tag) through `/go` with
`from=card_top_alt`, so its clicks count separately from `card_top`. A real row
at its real price: never called cheaper, never reordered, the Buy button stays
on the cheapest. Outside the US the converted US references never qualify.
Same change on RiftCompare and OP Compare that day (engine change, all three repos).

## Cards TCGplayer has no photo of — 2026-10-27

Every tile in YGO Compare's "newest set" was a broken image. TCGCSV fills in
`imageUrl` for every product, but when `imageCount` is 0 TCGplayer's CDN
answers 403: a whole reprint set (Legendary Dragon Decks, 2020 Date Reprint)
and about one Yu-Gi-Oh! product in twelve. The import now stores no image for
those, and a card without one takes the photo of another printing with the
same number and name (same rarity first), never a looser match: a missing
photo is better than the wrong card. A tile with no image says "No image yet".
Engine change, all three repos.

## Old sets TCGplayer re-dated to today — 2026-10-27

TCGplayer moved 18 old Yu-Gi-Oh! groups' `publishedOn` to 2026-10-25 (2004
promos up to a 2025 reprint), so a 2020 Date Reprint became the home page's
"newest set" and every card in those sets skipped the catalogue floor.
Product ids only grow, so the import (`fixRedatedSets`) dates a set by its
lowest product id: a date in the last 60 days more than a year after the
median date of the five sets with the nearest ids takes that median. Older
dates are never touched (promo groups gain products for years). On the
2026-10-26 catalogues it moves 7 YGO sets and nothing in Gundam or Lorcana.
Engine change, all three repos.

## eBay and TCGplayer lead every price table — 2026-10-27

Owner: eBay and TCGplayer at the very top of every price list, even when they
are not the cheapest. `priceRows` returns `display` and `pinned`: the market's
cheapest eBay offer, then its cheapest TCGplayer offer (a local row, else the
US reference, "≈" converted), then the other live rows, then out of stock.
`PriceTable` draws that order with a "Shown first" tag on the two pinned rows
and "+N% vs cheapest" when one is dearer; "Cheapest" stays on `cheapest`, which
the phone buy block, sticky bar and metadata still read. Their clicks go
through `/go` with `from=<page>_pinned`. `/about` says so. Engine change, all
three repos; same change on RiftCompare and OP Compare that day.

## Every site links the whole family — 2026-10-27

The owner, once YGO Compare existed: "our website should all have all of our
compare websites now in the suite of websites … just try to backlink all of
it." Every site's footer now links the other eight: RiftCompare, OP Compare,
DexCompare, MTG Compare, Gundam Compare, Lorcana Compare, YGO Compare
(ygocompare.com), CamCompare (www.camcompare.app) and Compare Empire
(www.compareempire.com, Australian tech prices), each on the host it already
uses (no apex or www change). Plain followed links, never sponsored: they are
our own sites. The link text says what each compares ("Yu-Gi-Oh! card prices",
"Camera and lens prices"), with the site's name after it, rather than the
brand alone. MTG Compare is sealed-only since 2026-10-21, so its anchor now
says "Magic: The Gathering sealed prices" everywhere.

Footer only. In-page blocks ("Compare other TCGs" on card and product pages,
the article blocks) keep to card games, and the two sites that are not card
games are labelled as the wider family, so nine look-alike sites linked from
every page body never read as a link network.

Engine change, all three repos: `SisterSite.anchor` (optional) is the link
text in the footer and the blog's "Also from us" line, the name after it;
`tests/sister-sites.test.ts` pins eight others, once each, never this site.
Each site's list is in its own `site.config.ts`.

## Vercel cost: no prefetch, a day per page, fewer bots — 2026-10-27

**Owner** (for YGO Compare): "we gotta make sure ygocompare is also optimised
to cost less on vercel." Engine change, so it lands here too; YGO Compare has
~16,700 card URLs, so it gained most. Already lean before this: no
database, no middleware, image optimisation off, nothing prerendered at
build, one build a day. What was still spending:

* **Link prefetch.** In production every visible `<Link>` to an ISR page
  fetches its whole RSC payload, and a card nobody has opened since the
  release renders and writes to the ISR cache on that prefetch alone. A set
  page shows hundreds of tiles; scrolling one cost up to hundreds of renders
  and writes. `src/components/Link.tsx` wraps `next/link` with
  `prefetch = false` (as MTG Compare and Rift Compare do), and every file uses
  it. A click still navigates client-side.
* **ISR timers that could never show new data.** `data/` ships inside the
  deployment and each daily release starts with an empty ISR cache, so a card
  re-rendered six hours after the release showed exactly the same prices and
  wrote them again: up to four renders and writes per crawled URL a day for
  nothing. Card, set, rarity and sealed-type pages and the list hubs now
  revalidate every 86400 s. Freshness is unchanged: the release, not the
  timer, brings new prices. The home page ("Prices updated N hours ago") and
  preorders (filters by today's date) stay at 21600. Nothing goes under 21600
  (`tests/vercel-cost.test.ts`).
* **Crawlers.** robots.txt now blocks Rift Compare's list of bulk scrapers
  (Bytespider, MJ12bot, DotBot, PetalBot…) that render the long tail and send
  nobody, and `Disallow: /*?` (no sitemap URL carries a query; Allows keep
  `/_next/`, share images and icons). Google, Bing, the AI answer engines,
  AhrefsBot and SemrushBot are untouched; the test pins it.
* **Search CPU.** `/api/search` tokenised all ~17,000 product names on every
  keystroke (~40 ms of CPU); the tokens are now built once per instance
  (~5–10 ms a query). The box waits 250 ms instead of 150 and sends the query
  lower-cased so different casings share one CDN entry.

**Not done.** CDN-cached `force-dynamic` card pages (OP Compare's move):
with one render per card per release left, ISR is close to break-even, and
the CDN cache is per region. Revisit if Vercel's ISR writes line still leads
the bill. Skew Protection (a project setting, ~15% of each write) is the
owner's call.

Engine change, all three repos.

## The cheaper marketplace leads the pinned pair — 2026-10-27

The pin above put eBay over TCGplayer whatever their prices. In the US
TCGplayer is the cheaper of the two on most products, and it pays about 2.5
times more per click than eBay (30 days to 2026-10-26, across the family), so a
dearer eBay row sat on top of it. `pinnedOrder` (`src/lib/price-rows.ts`) now
puts the cheaper of the two first, TCGplayer on a tie, when both are this
market's own rows; a local TCGplayer row goes above a US eBay reference;
otherwise eBay leads as before. Measure `/go?from=card_pinned` by retailer a
week after release against the week before. Same change on all five card sites.

## Rift Compare's search playbook, ported — 2026-10-27

**Owner:** take Rift Compare's SEO and apply every best practice to the other sites.

Rift Compare's search clicks come from pages whose titles say what people type:
"<set> card list" (its set pages lead with "Card List: All N Cards + Prices"),
card titles that fit Google's ~60 characters with the price word kept, and a
homepage that leads with "<game> Card Prices". This engine now does the same:

* **Titles fit 60 characters** (`src/lib/seo-title.ts`): every page offers a
  ladder of candidates, most specific first, each tried with " | <site>" and
  then bare. Card pages: "<card> <number> Price — <game> <set>", stepping down;
  a number already in the store's name is said once. Set pages:
  "<game> <set> Card List: All N Cards + Prices"; `/sets` owns "<game> sets in
  order"; `/cards` owns "<game> card list"; the homepage "<game> Card Prices —
  Compare N Stores".
* **Structured data:** `ItemList` on set pages and `/sets`, `Organization` on
  the homepage (the WebSite names it as publisher), an image and logo on every
  Article.
* **Internal links:** a set page lists the guides that name it (`postsAbout`,
  whole-word, three characters or more); every guide ends with "More guides" and
  "Free price tools".
* **`/llms.txt`** maps the site for AI answer engines (Rift Compare has had one
  since September), built from the same data as the pages.

Not ported: Rift Compare's author pages and Person bylines (its byline is the
owner's statement about that site only), and its news sitemap (no news posts here).

## One family page and "Searching another game?" instead of a hub domain — 2026-10-28

The owner asked whether a separate hub site (tcgcompare.app or "TCG Empire")
should proxy all the compare sites to win generic queries like "compare TCG
card prices". Not built. A proxy that shows the same card pages would copy
the sister sites and split their rankings (the split-query problem fixed on
RiftCompare the day before). A link-only hub on a new domain has no authority
and no card pages to rank with. TCGPriceEmpire, a full multi-game site, was
built once and never launched (archived in CompareEmpire on 2026-10-27).
Buying the domain is the owner's call and is on hold.

What shipped instead, at no cost:

- **"Searching another game?"** Under a search on each of the seven
  card-game sites, a line links the same words to every other card-game site's
  own search (its SearchAction target). Someone typing "Charizard" on
  RiftCompare is pointed to DexCompare instead of a dead end. These are search
  links, so they're `nofollow`: a results page is noindex everywhere. Nothing
  is fetched from the other sites.
- **One `/tcg-price-comparison` page, on RiftCompare only.** It lists every
  game we compare, has a search box that sends the words to that game's site,
  and is linked from RiftCompare's "Compare other TCGs" footer heading. One page
  on the strongest domain, never a copy per site, so the family never competes
  with itself for the generic query.
## Partner tags by site, eBay calls to YGO, and two price-row bugs — 2026-10-28

**Owner:** "we haven't generated any sales from those tags yet"; every affiliate
link must say which site it came from.

* **Tags.** `/go` tags `<site>-<market>-<placement>-<product>` in EPN's
  `customid`, Impact's `sharedid` and `subId1` (Rift Compare's earnings digest
  reads SharedId first; with only subId1 these sites' TCGplayer sales read as
  "No tag"), and Amazon's `ascsubtag`. Store links get
  `utm_source=<domain>&utm_medium=referral` so a store sees what we send it.
* **eBay budget.** Gundam and Lorcana spent ~1,000 of 1,500 a day covering every
  eligible product; YGO's 3,407 hit the cap. Lorcana 1,150, Gundam 1,150, YGO
  2,200: still 4,500 of 5,000.
* **TCGplayer's "low" is not trusted below half the market price** (US$3+
  products; `src/lib/import/sanity.ts`). Lorcana's Hyperia City booster box
  showed TCGplayer at US$1.00, market US$150.67, as the cheapest price.
* **No eBay row without a reference.** TCGplayer's price, or for a product it
  doesn't price yet the cheapest in-stock store price; outside 0.25x-4x of it the
  row is hidden (the store rule). Stardust Trails booster packs showed booster
  boxes at US$83-129.
* **Pack inserts out of the index.** Lorcana's 157 puzzle inserts and ink drops
  (a few cents each) were 12% of its sitemap; now out of it and noindex.

## eBay pushed harder on the card page's phone buy block — 2026-10-28

The owner asked for more eBay clicks across DexCompare, MTG Compare and the
engine sites: most buy clicks go to stores that pay nothing. On the engine's
phone buy block, the "or $X on eBay/TCGplayer (+N%)" line now shows a paid row
up to 50% dearer than the cheapest store (was 20%), and when there is none, an
"or check listings on eBay →" search (`from=card_top_ebay_search`). Both are
real rows or a plain search, labelled "Paid link"; nothing is reordered and no
price is estimated: the owner floated showing an estimated eBay price that
"happens to be cheapest", which was not built because it would mislead buyers
(Australian Consumer Law, eBay Partner Network rules).

## Card ad strips: real cards on eBay and TCGplayer, on every page — 2026-10-28

**Owner:** "we need more ads everywhere … more TCGplayer ads and more eBay ads",
like the eBay banner of real cards that earns on Rift Compare, and noted that
TCGplayer is back in Australia.

* **What.** Two ad strips (`src/components/CardAds.tsx`, tiles chosen in
  `src/lib/card-ads.ts`): a row of real cards with their photos and the cheapest
  live eBay Buy It Now in the visitor's market (eBay US where that market has
  fewer than four), and a row with TCGplayer's market price linking to the
  product on TCGplayer. Each strip is labelled "Ad", ends in a "Shop eBay" /
  "Shop TCGplayer" tile, and carries its own disclosure line. Clicks go through
  `/go` with `from=<page>-ebay-strip` / `<page>-tcg-strip` (and `-all` for the
  shop links), so they show in the tag reports by placement.
* **Where.** Homepage (replaces eBay Picks, which was US-only), set pages (eBay
  after the top cards, TCGplayer after sealed), card pages (eBay below the price
  history, TCGplayer after "More from"), and every other page above the footer
  (`FooterCardAds`), except the policy pages. Never above or between price rows,
  never a pop-up.
* **No extra eBay calls, no hosted creatives.** The listings are the import's
  own results: `summary.json` gains `e`, the cheapest in-stock (not pre-order)
  eBay listing per market. `scripts/rebuild-summary.ts` wrote it from the
  committed shards so the strips work before the next import. Impact's hosted
  TCGplayer banners are seasonal and expire; ours are always today's cards.
* **Ads, not price claims.** A strip's tile never feeds a "cheapest" line, a
  sort, structured data or the sitemap.
* **TCGplayer Direct in Australia.** Since 2026-10-07 TCGplayer Direct ships
  Magic, Pokémon and Yu-Gi-Oh! singles to Australia. `tcgplayerDirectMarkets`
  (site config, off by default) lets the strip say so: YGO Compare sets `AU`;
  Gundam and Lorcana say "US marketplace · prices in US$" outside the US.

## Gunpla: model kits compared by barcode — 2026-10-28

**Owner:** add Gunpla to Gundam Compare for r/Gunpla (392k members), then post it
there. Built as an engine option (`SITE.kits`, off unless set), so Lorcana and
YGO Compare carry the code but show nothing.

* **Matching is by JAN barcode only.** Every box carries one EAN-13; shops put it
  in the SKU or the description (Shopify's public `products.json` has no barcode
  field). Many shops key kits by Bandai's own item number instead, which maps
  one-to-one: item 50NNNNN ↔ JAN 4573102NNNNN + check digit (HG Aerial 5063030 ↔
  4573102630308, MG Barbatos 5058222 ↔ 4573102582225; checked across shops that
  print both). Written as `5063030`, `G5063030`, `MK63030`, `BANMK63030` or
  `BAN630308`. Bandai America's own codes (2478111, BNDAI-…) do not map and are
  ignored. A listing with neither is skipped, never matched by title.
* **Guards.** A listing read from an item number whose grade disagrees with the
  kit's, any listing under 0.4× or over 2.5× the kit's median price (three or more
  listings), and an item-number listing more than 3× apart from the only other
  one are dropped (30 of 13,500 on the first run). A kit needs two shops to get a
  page.
* **Stores.** A probe of 285 Shopify shops (the 189 card stores plus ~95 hobby
  shops) on 2026-10-28 found 29 whose kits carry a JAN or item number: US 6,
  UK 8, AU 8, CA 7, no EU. Big Gunpla shops without either (Robot4Less, Hobbies
  Online, Tokyo Toys, Gundam Place Store, Metro Hobbies) are left out; Newtype,
  HLJ, BBTS, Mighty Ape and AmiAmi are not Shopify. First import: 1,843 kits.
* **Pages.** `/kits` (grades, search), `/kits/grade/<grade>`, `/kit/<slug>`
  (price table, the phone buy block, eBay and Amazon search links through `/go`
  with the site's tags). A day's cache, nothing prerendered, in the sitemap. No
  card ad strips on kit pages. Slugs never change once given.
* **Cost.** One more step in the daily `refresh-prices.yml` (about two minutes,
  two shops at a time; `continue-on-error`, so it never holds back card prices),
  one 1.6 MB file, `data/public/kits.json`. No eBay API calls: the shared eBay
  quota is untouched. The ops monitor checks kit data age, count and stores.
* **Affiliates.** eBay and Amazon search links only for now; HobbyLink Japan's
  programme (3%) needs 1,000 followers, so not yet.

## Store audit: 49 stores added, 11 that matched nothing out — 2026-10-28

**Owner:** check every site's store health and make sure the latest stores
are on it.

* **Health.** Every store the last import read with two or fewer matches, or
  none in stock, was re-probed from a GitHub runner in its market with the real
  matcher on page one of each Gundam collection. The 11 that still matched
  nothing are removed. Obsession Gaming and Kuma Cards started
  blocking on 2026-10-27 on every sister site and stay for now.
* **New stores (189 → 227)** come from every store on the
  eight sister sites' registries and the official Riftbound store registry's
  Shopify game stores, probed the same way: added only when at least five
  products match, three are in stock, the store charges its market's currency,
  and it is not a second address of a store already listed. Fetch TCG stays
  out (a marketplace, not a store).

## Small eBay + TCGplayer pair near the top, and the Gunpla pages get ads (2026-10-29)

Owner: on card, sealed and other product pages the eBay and TCGplayer strips should "also show up … near the top, but much smaller so it's not intrusive", and the Gunpla section should carry the ads like every other page. `CompactCardAds` (CardAds.tsx) is one slim box of 56px tiles, an eBay row and a TCGplayer row (side by side from `lg`), each with an "All →" link, one "Ad" + disclosure line, placed under the page's price and Buy block: on `/card/[slug]` (singles and sealed, the same tiles as that page's big strips) and `/kit/[slug]` (the game's top cards). Its `/go` tags carry `-mini` (`card-mini-ebay-strip`, `kit-mini-tcg-strip`…) so the two placements are measured apart. The kit pages and hubs now also get the footer pair (`FooterCardAds` no longer skips `/kits` and `/kit/`). The full-size strips stay where they were.

## Kit pages carry eBay ads of the kits, not card ads (2026-10-29)

The card ads that went onto the Gunpla section earlier today were a poor fit beside a model kit. Kit pages now show the
kit's own box photo, then its grade's popular kits, as eBay tiles: a slim row under the Buy button and a full strip
below the page; `/kits` and each grade page carry the full strip of their popular kits. Each tile is a tagged `/go`
eBay search for that kit's name in the visitor's market (`from=kit-mini-ebay-kit`, `kit-ebay-kit-strip`,
`kits-…`, `kit-grade-…`), so it costs no eBay API call. The card footer pair no longer shows on kit pages
(`FooterCardAds` OWN_STRIPS). Engine code: only a site with `SITE.kits` renders it.

## Gunpla: Frontline Hobbies and Gundam Extra; Metro Hobbies left out — 2026-10-29

The owner asked for three shops. Gundam Extra (Canada) is Shopify with Bandai's
item number as each SKU, so it joined like the others. Frontline Hobbies
(Australia) runs Neto, not Shopify: the importer now reads a Neto shop's public
category pages (`platform: "neto"`, `lib/import/kits-neto.ts`), where each
card names the item number (`itemprop="mpn"`, "G5066295"), price, currency and
an In Stock / Out of Stock sign; robots.txt allows it, two seconds a page.
Metro Hobbies (metrohobbies.ca) runs Square Online and its pages carry no SKU,
item number or JAN, so it stays out under the barcode rule rather than being
matched by title. Bandai's newer kits carry JANs under 4580886 (seen in Gundam
Extra's barcodes, e.g. item 5084493 ↔ 4580886844937), now a kit prefix. The
first run: 2,138 kits (from 1,909); Frontline 1,235 kits matched, Gundam Extra
1,229.

## One pre-order page per release — 2026-10-29

Rift Compare's most visited page is a single release's pre-order page
(/radiance-preorders, 2.2K visitors in 14 days to 29 October); OP Compare's
/eb05-preorders (593) and MTG Compare's Star Trek page (302) repeat it. This
engine had one generic /preorders page whose title changed with the next set,
so it could rank for no release. Each release now has its own page,
`/preorders/<set slug>` (`lib/preorders.ts`, `app/preorders/[slug]`): "<game>
<set> Pre-Order Prices: Booster Box Compared", the set's sealed products with
every store's price, its facts and FAQ (`content/preorders.ts`, keyed by set
slug; a set without copy still gets a page from its data). /preorders is the
hub listing them and names no set, so it never competes with them.

A set has a page while upcoming with any sealed product, and for 45 days after
release if it has a booster box (then "<set> Booster Box Prices"; release week
is when most people shop for a box). After that its URL 308s to the set page,
so no stale page competes with the card list. The soonest release is linked
from a one-line strip under the header on every page, the homepage's
"Pre-orders and new releases" block, the set page and the sitemap. Six hours,
nothing prerendered at build. Family links now point at dexcompare.app and
compareempire.com, the canonical hosts (their www names lost DNS on 2026-10-26).

## 2026-10-29: set chase posts

Owner, 2026-10-29: RiftCompare's Google traffic comes from its blog and guides,
and the smaller sites need the same, aimed at set and chase-card searches. Six
posts in `src/content/blog/set-chase.ts`: "<Set> Most Valuable Cards" for GD01
to GD05 and EB01. Cross-set rarity lists were written and then dropped the same
day: `/cards/rarity/<slug>` already ranks every LR++, LR+ and Legend Rare, and
a blog post with the same list would split the query with it (the
consolidation lesson from RiftCompare's set galleries). The posts link those
hubs instead. They are
written from the 28 October data by a script, so counts are typed with that
date, but every table and `{{price}}` is live. They never say "card list",
which is what `/sets/<slug>` ranks for, and they link each set page.
GD06 keeps its existing post. Edition Beta has no post: its TCGplayer market
prices come from a handful of listings (an LR+ at US$15,000), not a market.
Content only; no engine file changed.

## DexCompare's buy layout: market bar, one loud button, buy rows on set pages — 2026-10-29

Fourteen days to 29 October (Vercel): DexCompare turned ~44% of visitors into
a store click, Gundam 12%, Lorcana 25%, YGO 4%. YGO's visitors came from a
Reddit post that linked a set page, which listed sealed only as tiles: no
price in the visitor's currency and no button. Three things ported from Dex:
the price table opens with the market its prices are for, its in-stock store
count and a one-tap market switch (the header picker alone went unnoticed);
only the best price gets the solid "Buy now" button and every other row says
"View deal" (Dex's red-button rule); and a set page opens with its booster
boxes and sealed, each with its cheapest price in the visitor's market and a
"Buy now" through /go (`SealedQuickBuy`, from=set_quickbuy) before the card
list. Measure buy_click per visitor again around 12 November.

## 2026-10-30: One eBay campaign for every Compare site, hard-coded

**Decided (owner).** Every Compare site now sends eBay clicks to ONE EPN campaign, 5339155912 (RiftCompare's,
already set up), hard-coded in the code: no variable overrides it any more, so a forgotten secret or Vercel
value can't split the sites again. The sites are told apart by the `customid` prefix alone, which comes first
in every tag; this site's is `gundam-<market>`. The eBay import's affiliate header uses the same constant, and /go re-tags stored listing URLs, so listings saved under the old campaign earn on the new one at once.
Replaced: 5339155911 (WargameCompare, FigureCompare, Compare Empire, K Young), 5339231473 (Lorcana),
5339231474 (Gundam), 5339234013 (YGO). Old secrets/variables (`EBAY_AFFILIATE_CAMPAIGN`,
`NEXT_PUBLIC_EBAY_CAMPAIGN_ID`, `EBAY_CAMPAIGN_ID`) are no longer read and can be deleted.

## 2026-10-30: quick view on every product tile (from K Young); Amazon second

Owner: "I really like the kaeyoung quick view pop ups, can we do that for … all the other sites". A plain click on a
card or sealed tile (`ProductTile`) now opens K Young's quick view at once with what the tile shows (art, name, set),
then draws the card page's own `PriceTable` (same rows, same order, same market picker) from `/api/quick/<slug>`, a
function response the CDN keeps six hours like the pages (`Cache-Control: s-maxage=21600`); it is fetched ahead when
a mouse rests on a tile. The tile is still a real link, so crawlers, new tabs and modified clicks reach the card
page, whose server HTML keeps every price. Amazon's row on sealed tables moves from the top to just under the first
eBay row (owner, 2026-10-30: eBay first, Amazon second), or stays first when there is no eBay row. Engine change,
identical in Gundam, Lorcana and YGO Compare.

## 2026-10-31: wrong-price reports and store suggestions go to a private GitHub repo

**Owner:** "for all of these websites … we must have the ability to report any prices that are wrong, for users to
suggest a store … it's just stored within the GitHub … a daily job that checks for that."

* Every Compare Empire site now has the same two forms: **Report a wrong price** (a quiet link under the price table
  that opens in place, never a pop-up) and **Suggest a store**. Both POST to `/api/report`
  (`src/lib/reports-github.ts`, `src/components/ReportForms.tsx`: the same two files in every site repo).
* They are filed in ONE **private** repository, `Specifxx/compare-reports`: one new JSON file per report at
  `inbox/<site>/<day>/…json`, created through GitHub's contents API with `REPORTS_GITHUB_TOKEN` (a fine-grained token
  with Contents read/write on that repo only, Vercel only). Private because the site repos are public and a note is a
  stranger's free text; the K Young reviews branch is public because reviews are meant to be read.
* Nothing about the visitor is stored: no email field, no IP, no hash of one (the per-visitor limit, 6 an hour, lives
  in the function's memory), and email addresses, IP addresses and phone-like numbers in a note are blanked before
  the write. A honeypot field swallows bots.
* Each write creates a new file (no read, no sha), so reports never race, and the commit subject never carries
  `[deploy]`/`[preview]`. The route is POST only: no page view or crawler runs it, so it costs nothing at rest.
* A daily job in that repo (`triage.yml`) keeps one issue per site listing what is still open, flags repeat
  reports of the same product and store, and warns before the token expires. A handled report is moved to
  `done/<site>/`. Until the token is set the route answers 503 and the form says to email the site's address.

## Visitor reports live on each site's own `reports` branch, not a private repo — 2026-10-31

**Owner:** "we don't need a private repo for this … just build it into each site … inside the public GitHub, it's
fine. As long as it's not reflected on the front end." This replaces the private `Specifxx/compare-reports` repo
of the entry before it; everything else in that entry (the forms, no email/IP, redaction, new file per report,
POST only, 503 until the token is set) still holds.

* Each site writes its reports to **its own repo**, on an orphan branch named `reports` (`SITE_REPOS` in
  `src/lib/reports-github.ts`): `inbox/<site>/<day>/…json`, moved to `done/<site>/…` once handled. The branch is
  never merged into `main` and never deploys: `git.deploymentEnabled.reports = false` in `main`'s `vercel.json`
  (pinned by `tests/reports-github.test.ts`) and the branch's own `vercel.json` turns deploys off as well.
* Nothing on any site reads the branch, so no report ever shows on a page. The branch is public with the source,
  which is why nothing about the visitor is stored and notes are redacted before the write.
* One token, `REPORTS_GITHUB_TOKEN` (fine-grained, Contents read/write on the twelve site repos only), set in each
  Vercel project for Production.
* The daily triage moved to RiftCompare (`Specifxx/TCGEmpire`): `.github/workflows/reports-triage.yml` reads all
  twelve `reports` branches through the API and keeps one issue per site there, plus a once-a-day "Reports digest"
  comment. Those issues are public, so they link to each report's file and never quote a note. It fails (and
  GitHub emails the owner) when a site has no `reports` branch, or the token stops working or expires within 14
  days (checked only when the token is also a TCGEmpire Actions secret). The ops monitor's job list watches it.

## 2026-10-31 — Every card and sealed link opens the quick view

Owner, 2026-10-31: "Whenever I click on any item … I want a quick view open like K Young." Only `ProductTile` carried
`data-qv`, so the other links to a product (home lists, movers, set tables, blog posts, search) went straight to its
page. `QuickView.tsx` now opens for any plain click on a link to `/card/<slug>`, reading the slug from the href when the
link has no `data-qv`, and `/api/quick` also returns `name`, `sub` and `img` for those. Links inside the quick view and
on the product's own page, and modified, middle and new-tab clicks, navigate as before. Engine change, identical in
Gundam, Lorcana and YGO Compare.

## 2026-10-31 — Featured creators page (/creators)

Owner, 2026-10-31: add the Gundam Card Game creator phixtcg (Instagram and YouTube) to "our creators page", as
MTG Compare has. The engine now carries MTG Compare's `/creators` pattern: types and helpers in `src/lib/creators.ts`,
each site's hand-curated list in `src/content/creators.ts`, round avatars in `public/img/creators/` (cut to a circle
from the creator's own profile picture), a spotlight for the newest, a homepage strip (`CreatorsTeaser`, under the
top ad slot), a footer link and a sitemap entry. A site whose list is empty (Lorcana and YGO Compare for now) has no
page (404), no strip and no links. Static data, server HTML, `revalidate = 86400`. Creator links are followed and keep
the referrer (`rel="noopener"`, no `noreferrer`); nobody pays to be listed and a listing never touches store order.
Engine change, identical in Gundam, Lorcana and YGO Compare.

## eBay: local sellers and stated postage only (2026-10-31)

A WargameCompare visitor's feedback (the owner passed it on for every sister site): eBay rows from overseas sellers
carried postage that made "a lot of wasted clicks". The Browse search now asks for items located in and delivered to
the market's own country (`itemLocationCountry`, `deliveryCountry`) and sends the buyer's country and a central
postcode as `contextualLocation`, so eBay quotes real postage. `pickBest` keeps only a listing whose postage eBay states,
in the market's currency, and still picks the cheapest delivered. A stored eBay row without a stated postage (the older
any-seller search) is no longer shown (`decodeOffer`); the rest are searched again on their usual rotation. Same change
in Lorcana Compare and YGO Compare (engine).

## Christmas theme (engine): 1 November to Boxing Day (2026-11-01)

Owner, 2026-11-01: every Compare site gets a Christmas theme after the Halloween one, each its own take. Engine change, same in Lorcana Compare and YGO Compare: snow over the home hero, the corner art on the right (the hero text is left-aligned), a Santa hat on the header icon, and a gift pill whose words come from `SITE.christmas` (Gundam "Operation Christmas", Lorcana "A Christmas wish upon a star", YGO "Holiday Duel").

The season window is fixed in `src/lib/season.ts`: 1 November to 26 December, every year, by the visitor's own
date, stamped on `<html data-season>` by an inline boot script before first paint. `?season=christmas` previews it out
of season and `?season=off` hides it in season. Every decoration is CSS-gated on that attribute, `aria-hidden`,
`pointer-events: none`, painted under the content (never over a price or a button), animated with `transform`
only, and stopped under `prefers-reduced-motion`. The page's content and links stay in the server HTML; the season
adds no request, no script beyond the boot line and no database or data read. The shared rules sit between
`xmas-common:start` and `xmas-common:end` in `globals.css` (identical on every sister site); this site's colours sit in
the `xmas-site` block after it. Art is eight small SVGs in `public/xmas/`. To end it early, move the `to` date; after
Boxing Day it switches itself off.

## 2026-11-01: A beta community forum, no accounts, posts in this repo

The owner asked for "user forums ... you don't need to be able to sign in ...
put your name down ... it'll save your name ... all of this is public data ...
keep it within each website's repository", on every site, to give the sites a
reason to come back that search rankings alone don't. `/forum` (docs/forum.md):

- **Storage:** `forum.json` on this repo's public orphan branch `forum`
  (never deployed: its own vercel.json, plus `deploymentEnabled.forum: false`
  here). Written only by `POST /api/forum` with the visitor-reports token;
  a write reads the file's sha and retries when two posts race.
- **Cost:** pages read the file from raw.githubusercontent.com inside their
  normal cache life, never per visit; the browser fetches the newest copy from
  GitHub directly, so a new post shows in minutes with no deploy, no function
  and no database. Rebuilding pages for posts would have meant a build per post.
- **Spam:** honeypot, a 2.5 s minimum on the form, per-visitor limits (4 per
  10 min, 20 a day, 4 threads a day) and a per-instance cap, all in memory; no
  IP, email or hash is stored, and emails/IPs/phone numbers in posts are
  blanked. Links to other sites and slurs or strong profanity are HELD (filed
  under `held/` and flagged in the daily reports triage), never published.
- **Not dead when empty:** the site's topics with a line and a few prompts;
  never an invented post.
- **SEO:** threads are in the server HTML; a thread is noindex until it has a
  reply, the forum page until any thread has one; indexed threads carry
  DiscussionForumPosting JSON-LD.
- **Moderation:** the owner asks Claude; a post is removed by an edit to
  `forum.json` (`removeFromForum` in `src/lib/forum/core.ts`).

## 2026-11-01: Creators, "How to work with us"

Creators kept asking the owner how we'd like the site promoted, so /creators
now answers it in a "How to work with us" section (`#work-with-us`). Owner's
terms: flexible, low expectations, no contract, script or quota; any one of
three is plenty: link the site (plus their creator code where the site has
codes, RiftCompare only), a shout-out in their normal content, or a
walkthrough/review of the site. They call us their **partner**, never
"sponsor": we don't pay them for a mention. On our own pages they stay
"featured creators" ("partners" here still means affiliate links). The
section asks them to say it's a partnership (FTC/ASA), lightly. The
owner's ready-to-send replies live in the project's creators playbook, not
in the repo.

## 2026-11-01 — Attribute hub pages (/cards/<facet>/<slug>)

Bill asked for more SEO-indexable hubs on every site. The engine now builds a
price list per value of a card attribute named in `SITE.cardHubs` (off by
default): Gundam's colours, card types and traits; Lorcana's inks, franchises
(the Disney film), classifications and card types; YGO's attributes and monster
types. Each facet also gets an index at `/cards/<facet>` with live counts,
median and top card. Only values with `minItems` cards (default 12) get a page,
so the sitemap never lists a thin hub; catch-alls ("Standard Characters",
"Lorcana") and a data typo ("Warior") are excluded. Pages are `revalidate =
86400` with an empty `generateStaticParams` like the rarity hubs. Card pages
link each attribute to its hub, and the `{{attrstats:FACET}}` blog token draws
the comparison table, so posts link the hubs instead of repeating them (a post
never lists the cards a hub lists: [[seo-split-pages]]).


## Contact address: compareempire@gmail.com — 2026-11-01

The owner: "the sites that they don't [have their own email], just use compareempire@gmail.com", and visitors "can
just email us directly". `supportEmail` moves from riftcompare@gmail.com (another brand's inbox) to the Compare Empire
family inbox, shown in the footer and on `/contact`. No mail service is added.
## 2026-11-01: eBay and Amazon rows look like the other price rows

The owner: "the ebay and amazon links should blend in and look exactly the same as the other price rows … reflect that
change on the other sites that require it." Paid marketplace rows (eBay, Amazon, and TCGplayer where it is pinned) keep
their place and their "Ad"/paid-link label, but lose their brand tints and brand-coloured buttons: they use the same row
and the same button as a store. They are still never counted as a store and never re-ranked by commission. This
reverses the 2026-10-30 "bright, catchy colour" pinned rows; eBay ad strips and panels outside the price rows keep
their own look.

## 2026-11-01 — The US comes first in the eBay plan

Owner, 2026-11-01: "the eBay API for all websites should also prioritise the US." The plan already gave the US 75%
of the day's calls; two gaps remained. Slots the UK and Australia could not use (everything there checked in the last
12 hours) were simply not spent, and nothing pinned the US to run first. `planEbayRefresh` (engine, all three sites)
now plans every US call before any other market's, so a quota stop mid-run cuts the UK and AU, never the US, and hands
the other markets' unused slots to the US's next-ranked products. Shares, floors and intervals are unchanged.

## A fourth engine site, and two options it needed — 2026-11-01

Cyberpunk Compare (`Specifxx/cyberpunkcompare`, cyberpunkcompare.com) runs this
engine too; `engine.json` lists four repos and every footer links it. Two
options were added for it, both off unless a site sets them: `setEditions`
(one set printed as Beta and Retail under identical names: a title counts for
an edition only when it names it, the default edition otherwise, and never
when it names two; store matching and the eBay pass both apply it,
`tests/set-editions.test.ts`) and `rarityNames` (TCGplayer rarity codes
spelled out at import). A fourth number style, `plain` ("001", "B001"), is its card numbering.
`markersAgree` now also accepts a title word that is
one word of the product's rarity ("Iconic" for "Iconic Legend"). It uses its
own eBay app (owner); this site's eBay budget is unchanged.

## 2026-11-02 — Self-updating price report

The owner wants growth that runs without him ("a more passive, working in the background solution"): no daily Reddit
posts. Links are the passive lever, and outreach needs a page worth linking to. `/price-report` is that page: one URL
for good, rebuilt from the committed data every release (`src/lib/market-report.ts`, pure, tested), so nobody writes
it. It says how often a US store undercuts TCGplayer's market price on cards from $5 and sealed from $10 (USD against
USD, never converted), lists the most valuable sealed products a US store has in stock (cases left out: almost none
are stocked), counts products in stock per market, shows the 30-day movers (7-day until a month of history exists) and
ends with a citation line. `revalidate = 86400`, in the sitemap and footer. The daily outreach task offers it to
writers and creators.

## 2026-11-02 — Black Friday page

`/black-friday` lists today's in-stock US store prices 8–60% under TCGplayer's market price (the same
`deals()` as the homepage and Deal Finder, stores only: eBay and Amazon rows are left out), sealed first, then cards, one row per product. One URL kept
every year so links and rankings carry over; it must be indexed weeks before the day (27 November 2026),
so it ships now. The homepage links it from 1 November to a week after Cyber Monday; the footer and
sitemap always do. Never a "was" price, a countdown, "ends soon" or an invented sale: we only know what a
store asked when we last read it. Dates and the split are pure (`src/lib/black-friday.ts`, tests in
`tests/black-friday.test.ts`). Part of the passive-growth plan (owner, 2026-11-02: no daily Reddit posts).

## 2026-11-02 — Free price widgets

`/embed/card/<slug>` is a live price badge any blog, deck guide or store can put in an `<iframe>`: the cheapest in-stock
store price in the chosen market (`?market=`, US by default; never TCGplayer, eBay, Amazon or a pre-order), else
TCGplayer's market price labelled as such. `/embed` lists the snippet (the iframe plus one plain text link, the only
part search engines credit) and a plain-HTML badge for the stores we compare. The daily outreach offers the widget
instead of asking for a link (owner, 2026-11-02: growth must be passive). The badge is a route handler reading only
`src/lib/data.ts`, noindex, cached a day by its CDN header; a missing slug answers 404 with a 5-minute cache.
RiftCompare has had the same widgets since 2026-09.

## 2026-11-02 — The monitor reports to Empire HQ; only red mails

The owner asked for one Monday email instead of a mail per site (the control tower, approved 2026-11-02). The ops
monitor now writes every result to `ops-status.json`, and its workflow force-pushes it as `status.json`, one orphan
commit, to this repo's public `ops-status` branch (never deployed, `vercel.json`). RiftCompare's ops monitor reads it
every three hours for Empire HQ (riftcompare.com/admin/hq) and the one Monday report, and mails the owner itself if
the file goes quiet for a day (a stopped monitor cannot mail). Only a FAILED check fails the run, which is GitHub's
email to the owner; warnings wait for HQ and Monday. The file carries status and the monitor's own sentences only,
the same as the public Actions log.


## 2026-11-02 — An announced set with written copy gets its pre-order page before any store lists it

`/preorders/<slug>` already built itself for every upcoming set with a sealed product. The gap was the months between
an announcement and the first store listing, when "<set> pre-order" is already searched: Gundam's GD07 Blazing Fist
had copy in `src/content/preorders.ts` but no page. `preorderSets` now takes a `curated` test, and `preorderSetList`
passes "has an entry in `PREORDER_COPY.sets`": such a set has its page while upcoming even with nothing sealed, saying
plainly that no store lists it yet. Promo groups and placeholders have no copy, so they still need a sealed product.
The header strip ("pre-orders are open") still waits for a real listing. Engine change, the same in all four repos.

## 2026-11-02 — Seasonal sale pages

`/boxing-day`, `/january-sales` and `/lunar-new-year` (owner-approved growth plan, 2026-11-02): one URL
each, kept every year like `/black-friday`, built weeks ahead so Google has indexed them before the day.
Dates, the year a page is about (it rolls over a week after the event) and the homepage window are pure
in `src/lib/sale-seasons.ts` (tests in `tests/sale-seasons.test.ts`); Lunar New Year is a published-date
table to 2040 (6 February 2027). The site covers several countries, so no page reads as one country's:
the opening sentence names every market we have stores in, and the page has one section per market,
in that market's own currency, never converted. Each section lists `storeDealsIn(market)`: the cheapest
in-stock store at least 10% (and at most 45%: past that it is likelier a wrong match than a sale) under
the median of three or more stores there, stores only; the US section also keeps the Black Friday
page's under-TCGplayer `deals()`. Never a "was" price, a countdown or an invented sale. The footer and
sitemap always link them; the homepage only from a few weeks before each event to two days after.

## 2026-11-02 — Price alerts through RiftCompare's shared service

The owner chose "Yes, one shared service" for email price alerts on the sister sites. This reverses part of
"No accounts, no database, no email" (2026-10-25): the site still has no accounts, no database and no mail key, but
the card page now has an "Email me when the price drops" form.

- **The form** (`components/PriceAlertForm.tsx`, the same file on every sister site; `PriceAlert.tsx` picks the
  visitor's market) posts `{site, productId, region, email, targetCents}` straight to
  `https://riftcompare.com/api/sister-alerts`. RiftCompare keeps the address (its own Neon project, private tables),
  sends one confirmation email (double opt-in), then checks daily. This site stores nothing and holds no key.
- **The prices** come from this site's own static `/alert-feed.json` (`lib/alert-feed.ts`), built with each deploy
  from the same files the pages read: per product, the lowest in-stock store or TCGplayer offer in each market, in
  that market's currency, never eBay, never converted; plus up to five of the site's own deals (store price under
  TCGplayer market) that another card site's alert email may end with. Served from the CDN (`revalidate` 86400),
  so it costs no function call.
- **Behind `SITE.priceAlerts`** (on for Gundam, Lorcana, YGO and Cyberpunk); the site's `key` must be registered in
  RiftCompare's `lib/sister-alerts/sites.ts`. The privacy page says what the form sends and links to RiftCompare's.
- RiftCompare's `sister-alerts.yml` fails (and its ops monitor reports it) when a site with alerts serves no fresh
  feed, so a broken feed here shows up there.

## Share buttons and shared lists (2026-11-02)

The owner wants word of mouth to drive growth. Every card and sealed page and
the quick view get a Share button (`components/ShareButton.tsx`): the phone's
own share sheet, else the link copied, no pop-up, no reward, no account. The
message names the real price gap in the visitor's market (`priceGap` in
`lib/share.ts`: cheapest and dearest in-stock item price from two different
sellers, never converted). The card page's share image
(`card/[slug]/opengraph-image.tsx`) draws the same gap for the US, the page's
baseline market; it is drawn on first request and kept a day (empty
`generateStaticParams`), so only cards someone shares cost a render.

Best Basket results get "Share this list": `/list?i=<id>*<qty>.<id>…` carries
the list in the URL (nothing stored), and `/list` is one static, noindex shell
that prices it in the visitor's market through `/api/basket`.

Every shared link carries `utm_source=share&utm_medium=<card|sealed|list>`.
The button sends a Vercel `share` event and `ShareArrival` one `share_visit`
event per tab when a shared link brings someone; RiftCompare's growth report
counts both per site. robots.txt allows `/*utm_source=share` (it blocks other
query strings) because X's and Reddit's preview fetchers obey robots.txt.

## Sites that grow each other: the family feed, cluster blocks and short footers (2026-11-02)

Owner, 2026-11-02: "We need each site to help each other grow as a team effort", and the
footer family lists were "a bit convoluted … I'm wondering if it actually helps". Plan:
"Sites that grow each other" in the consolidation doc (https://claude.ai/artifact/QjrWGrfBqH4sKctwdjwptK).

- **Three clusters** (`src/lib/family-network.ts`, the same file in every repo): card games
  (Rift, OP, Dex, MTG, Gundam, Lorcana, YGO, Cyberpunk), hobby (Wargame, Figure, Gunpla on
  Gundam Compare) and tech (Compare Empire, CamCompare). KaeYoung stays out.
- **The family feed.** Each site's own daily data job writes `family-feed.json` (its best real
  deals and pre-orders today, per region) beside the data it already commits, and copies its
  cluster sisters' feeds from raw.githubusercontent.com into `family-cluster.json`. Pages read
  the committed file: no database of another site, no request-time fetch, no new function. A
  feed older than four days, from the wrong site, with a link off its own host or a saving that
  isn't the arithmetic of its two prices is dropped (`validFeed`), so a block shows less, never a guess.
- **One block per page**, on the deals, Black Friday and pre-order pages: one tile per sister with
  its best item in the visitor's region, else the US price in its own currency. Labels never name
  a country. Plain followed links inside a cluster.
- **Footers: one short line.** The sites of our own cluster by name, then one "A Compare Empire
  site" link to https://compareempire.com/network, which lists every site. Why: nothing counts
  footer clicks, footer links get few, and Google gives little weight to sitewide links between
  one owner's look-alike sites (12 sites all cross-linked in every footer is the pattern it can
  read as a link scheme). Cross-traffic should come from the price blocks, which people have a
  reason to click.

## 2026-11-02 — Amazon Associates: following the Operating Agreement's Dos and Don'ts

The owner sent Amazon's own "Operating Agreement: Top Dos and Don'ts" page (2026-11-02: "make sure you
are following these instructions for all amazon affiliates"), and every site was audited against it.
The rules we keep, on every Compare Empire site:

- **Disclosure beside every Amazon link** ("Ad" / "Paid link"), and Amazon's statement "As an Amazon
  Associate I (we) earn from qualifying purchases." in the footer of every page.
- **Amazon's trademark notice** in the footer of every page: "Amazon and the Amazon logo are trademarks
  of Amazon.com, Inc. or its affiliates." No Amazon logo, screenshot, review or Amazon's own colours
  (its orange): the page "Don't use style or color of Amazon site which may cause confusion".
- **Links lead to a specific product** (an ASIN, or a search for that exact product's name), never a
  category or generic search: "All the links or buttons on your site should take customers to specific
  products on Amazon."
- **No Amazon link in a pop-up or layer**: the quick views show none; product pages carry the row.
- **Never Amazon prices in price tracking or alerts** ("Don't track prices or set price alerts"), and no
  Amazon link or trademark in any email, SMS or printed material.
- Every link tagged, rel="sponsored nofollow"; no incentive (cashback, discount) for buying through it.
- Engine: the footer carries the exact statement and trademark line; the quick view API sends no Amazon
  search; the Amazon row's button says "Check price" (not "View deal"); /go answers `no-store`.

## 2026-11-02 — Region switcher in the hero, with drawn flags

Owner: "the region switcher must be more prevalent on all sites, on the main home page hero, and have the
flags as well". The homepage hero now has a "Prices for" row of every region (flag + name, code on phones;
`MarketChooser`), the header menu shows the flag and code of the region in use (a native select laid
invisibly over them, so it stays keyboard- and screen-reader-friendly), and the price table's region pills
carry flags.

- **Flags are inline SVG (`src/components/Flag.tsx`), not emoji and not image files.** Windows draws a flag
  emoji as two letters ("US"), and image files would be new requests and hosting. No ids or clip paths, so
  a flag works inside a closed menu and many times on a page. The same file is in every Compare Empire
  repo that has a region switcher; keep the copies identical.
- Wording stays region-neutral: "Prices for", "Choose your region", never one country's spelling or name.

## 2026-11-02 — At most one production build every 12 hours, and no branch but production deploys

**Why.** The owner capped Vercel spend at $5–6 a day across every site. 1 November cost $11.82 (normally
$2–4), and Build CPU was the largest line ($4.26), followed by CDN requests and ISR writes, which every
build multiplies (a deploy empties the page cache, so the next crawl re-renders and re-writes every page).
The `[deploy]` gate itself held; its premise did not: sessions landed 7–14 `[deploy]` commits a day per site
(manual "release now" runs and `[deploy]` in merge subjects), RiftCompare, OP, MTG and DexCompare alike.
Compare Empire's site built on every push to its production branch (84 commits that day) and CamCompare on
every three-hourly price commit, because neither had the gate.

**What.**
- `scripts/vercel-ignore-build.sh` skips a production `[deploy]` commit when the last production
  deployment (`VERCEL_GIT_PREVIOUS_SHA`, set by Vercel in that step) is under 12 hours old; the commit
  rides the next release. `[urgent]` in the SUBJECT overrides it, and only when the owner says a release
  cannot wait. An unset or unreadable last deployment builds (fail open). `tests/deploy-gap.test.ts` pins it,
  and the file is the same in every Compare Empire repo.
- `vercel.json` `git.deploymentEnabled` starts with `"**": false` and enables only the production branch
  (Vercel: when a branch matches several rules, any `true` wins). No preview is built for any branch or pull
  request, `[preview]` included; the older per-branch `false` entries stay for orphan commits' own copies.
- So "push to prod" means land on the production branch; the release reaches visitors within a day.

## 2026-11-03 — Footers link only card sites to card sites; every other site lists no sisters

The owner asked whether linking every Compare Empire site together helps or is a risk for search and for how the
sites look. Verdict: a sitewide footer link between sites one person owns carries little ranking value (Google
discounts it), and a mesh of unrelated sites (camera, appliance and figure sites in a card site's footer) can read
as a link network and looks odd to a reader. The owner said do it.

- `footerSisters()` in `lib/family-network.ts` (same file in every repo) now returns the other card sites for a card
  site and nothing for any other site. Gundam's Gunpla side no longer pulls WargameCompare and FigureCompare into its
  footer; the engine footer's heading is "Other card games".
- WargameCompare, FigureCompare, CamCompare and Compare Empire show no sister list in their footers, only one
  "A Compare Empire site" link to compareempire.com/network (Compare Empire: its own /network), the one page that
  lists every site. KaeYoung still links none.
- Anchors stay the brand name only, and links stay plain followed links: they are honest links between sites with
  one owner, not paid, so no `sponsored`/`nofollow`.
- Kept: the "Other card games" / hobby / tech price blocks on deals, Black Friday and pre-order pages
  (`clusterSisters`). They sit on a few pages, show real prices a reader of that page may want, and are not sitewide.
## 2026-11-03 — The daily Price Duel: a sharing loop, not another push

**Why.** Every growth lever so far (outreach, posts, hubs, widgets, Bluesky) adds a fixed number of
visitors, so traffic grows in a straight line. The share buttons shipped on 2026-11-02 were tapped 14 times
in their first week across all sites and brought 0 visits: nobody shares a price comparison. People share a
score. A daily puzzle that is the same for everyone (the Wordle loop) gives players something to paste into
Discord, group chats and Reddit every day, and each paste is the invitation for the next player.

**What.**
- `/daily`: ten pairs of cards, tap the one worth more at TCGplayer's US market price (`refCents`, never
  converted, never a store price). Puzzle #1 is 2026-11-03 (`DAILY_EPOCH`, never changed: shared results
  carry the number); a new one at midnight UTC.
- No function, no database, no extra build: the page is ISR (a day, like every tool page) and carries the
  next seven days' puzzles; the client picks today's by UTC date. Cards are chosen by a hash of (day, id), so
  a build that adds or drops a card leaves a day's pairs almost unchanged, and a pair's prices are 1.25 to 8
  times apart, so a day's price moves don't flip an answer. Cards under US$1 or over US$2,000 and token sets
  are left out (`src/lib/daily.ts`, `tests/daily.test.ts`).
- The share text is the number, the score, the emoji grid, the streak and the link with
  `utm_source=share&utm_medium=daily`; it names no price, so it spoils nothing. Progress and the streak live
  in localStorage only. Events: `daily_done { score }` and `share { medium: daily }`, read by RiftCompare's
  growth report like every other share.
- Measure: share taps and share visits with medium `daily` in the weekly growth report. Drop it if it brings
  nothing in four weeks.

## 2026-11-03 — The Price Duel as a widget

**Why.** The growth plan's fourth loop: a widget on a creator's or club's page shows our name to their audience,
so it grows with their traffic. Creators want something that changes daily more than a static price badge.

**What.** `/embed/daily` is a script-free HTML widget: today's puzzle number and first pair (art and names,
prices hidden) and one link to `/daily?utm_source=embed&utm_medium=daily`. A route handler reading the date, so
its only cache is the CDN header, held until midnight UTC (`secondsToUtcMidnight`). It reads the same pool as
`/daily` (`src/lib/daily-data.ts`). The snippet is on `/embed` with the iframe and one plain text link.

## 2026-11-03 — The quick view shows the product's own link

**Why.** Owner: "quickview popup should have a link change as well for all sites, instead of using the same link". The
pop-up kept the list page's URL, so a copied or bookmarked link lost the product, and Back left the page instead of
closing the pop-up.

**What.** Opening a quick view pushes the product page's own existing URL (/card/<slug>) with `history.pushState`
(`src/lib/quick-view-url.ts`, the same file on every site). Back closes it and restores the list's URL, Forward reopens it,
closing it (×, Escape, the backdrop) steps back, so the history never fills with pop-ups. "See price history and details"
only hides the pop-up and navigates to the URL already shown, which Next turns into a replace: Back from the product page
goes to the list. The entry copies Next's own history state (`__NA` and the router tree), so the app router passes the
push through and the page under the pop-up never re-renders.

**SEO.** No new URL exists: the link is the canonical product page, which a reload, a share or a crawler gets in full
server HTML. Never a `?view=` or `#` variant (duplicate URLs, extra CDN copies). Pinned by `tests/quick-view-url.test.ts`.
## 2026-11-03 SEO audit: alt text, homepage title brand, ItemLists (engine)

Bill's network SEO audit (homepages only) found empty `alt` on product photos on every engine site and no brand in
Cyberpunk's title ("Cyberpunk TCG Card Prices — Compare 160 Stores": the long game name pushed " | Cyberpunk Compare" past
60 characters, and `fitTitle` then took the bare title). Every product photo, search thumbnail, ad tile and the logo now
has descriptive `alt` (the name). The homepage title ladder tries every candidate WITH the brand before any without, so
Cyberpunk reads "Cyberpunk TCG Card Prices — 160 Stores | Cyberpunk Compare". The homepage lists its shelf and chase cards
as an ItemList and sealed hubs got one like set pages'. Already in place and kept: Product + AggregateOffer on card,
sealed and kit pages, BreadcrumbList on every deep page, Organization/WebSite/FAQPage on the homepage, llms.txt.
hreflang is deliberately absent: the market is picked in the browser on ONE URL per page, so there are no regional
alternates to declare. `tests/seo-audit.test.ts` pins it.

## 2026-11-03 Sealed hero on the homepage (engine option `homeSealedHero`)

Bill: "if sealed products are driving most of our sales on some of our websites then for those websites we must make it
a big part of the home page and attention grab". The growth report for the week to 2026-11-02 says which: YGO Compare
earned A$39.93, A$38.40 of it from `preorders_pinned` eBay (sealed pre-orders); DexCompare and MTG Compare are
sealed-only and already open on sealed; OP Compare's money came from the card quick view and RiftCompare's from cards
and pre-orders together, so neither changes. On YGO the homepage opened with card ad strips and showed sealed fourth.

`SITE.homeSealedHero` (off by default) puts `components/SealedHero.tsx` straight under a shortened title block (on a
phone the header already has search and market, so the hero's paragraph, market chips, search box and button row are
hidden there): the newest booster box as a spotlight with its photo, cheapest store price, a Buy button through `/go`
(`home_sealed_hero`, `home_sealed_preorder`) and a labelled "Ad" eBay line (`home_sealed_hero_ebay`), then six more
boxes and each set on pre-order with its boxes. It replaces the plain sealed shelf. Built by `lib/sealed-hero.ts` from
the same committed data (a few set shards, no new read on any other page), every market's prices sent and the
visitor's picked in the browser like every price island. Store prices only in their own currency; eBay, Amazon and
TCGplayer are never "the cheapest store". A saving is shown only when real: the cheapest store against the middle
in-stock store of that market (3+ stores, 5–45%), or in the US against TCGplayer's market price (3–45%).
`tests/sealed-hero.test.ts` pins it. On for YGO and Cyberpunk (a sealed-first launch); Gundam and Lorcana have no
affiliate sales yet to say either way, so they keep the shelf. Judge it by `home_sealed_*` tags in the growth report.

## Rate us and "What people say", run by RiftCompare (2026-11-03)

Engine change, in all four repos. The owner wanted RiftCompare's rating pop-up on every site, each site's reviews public, and
every written review approved in RiftCompare's admin; star ratings count at once. The site stores nothing: the corner card
(`components/site-reviews/RateCard.tsx`, in the root layout) posts cross-origin to `https://riftcompare.com/api/site-reviews`
(keyed by `SITE.key`, which must be on RiftCompare's list), and the homepage's "What people say" reads the score and approved
reviews from `https://riftcompare.com/api/site-reviews/<key>` in the browser (public JSON, CDN six hours): no function, no data
read, no build step. The card copies RiftCompare's corner card, not its rating drive: never on arrival, after 4 pages and 3
minutes or on return from a store tab, at most three times 14 days apart, always closable; "Rate us" in the footer opens it.
While no ad script is on the page it says "We don't run banner ads, so if this helped, please leave us a review." (owner, same
day). No email asked for, never review markup. RiftCompare's DECISIONS.md, "Every site's reviews, approved in one queue".

## Amazon is the third pinned row (2026-11-03)

Engine change, in all four repos. The owner wants Amazon on every site "up there with eBay and TCGplayer", as "the third
row out of the three". The sealed product table's Amazon row (a tagged search of the visitor's own Amazon, no price) used to
sit right under the first eBay row, so on a product where eBay led it came before TCGplayer. `PriceTable` now puts it after
the last pinned row (eBay and TCGplayer, the cheaper first), or first when neither is shown. Still sealed only (a single
card's Amazon search finds the wrong thing), still product pages only (no Amazon in the quick view), never ranked, never
the cheapest.
## 2026-11-03 — Engine: several games on one site (`SITE.lines`), "series" numbers, BandaiCompare joins

BandaiCompare (`Specifxx/bandaicompare`, bandaicompare.com) runs this engine for three games at once: Union Arena,
Dragon Ball Super Fusion World and the Digimon Card Game. The engine gained, all off by default: `SITE.lines`
(several TCGplayer categories in one catalogue, each set tagged with its game, a hub per game at `/games/<slug>`,
per-game eBay words and TCGplayer links, ad strips that stay inside a game), `NumberStyle` "series" (Union Arena's
"REZ-1-053" beside the "code" numbers) and `SITE.disclaimer` (a not-affiliated sentence in the footer, /about and
/terms). This site sets none of them, so its pages, slugs and matching are unchanged. BandaiCompare is in the
family registry and in `sisterSites`; the sister-sites test now allows eleven or more. BandaiCompare's
DECISIONS.md has the reasons.

## The engine looks like RiftCompare: left rail, one concise homepage, one small ad pair (2026-11-03)

Engine change, in all four repos and BandaiCompare. The owner: "I kind of don't like the card engine … way too square …
too many ads … the homepage could be sorted much better … way too convoluted, make it much more concise", with
RiftCompare's homepage as the gold standard (minus accounts and Pro). What changed, and why each way:

- **A left navigation rail** (`components/SideNav.tsx`, `lib/nav.ts`) from 1024px up, like RiftCompare's, Dex's and OP's:
  the logo, a feature filter, and every section in three groups (Prices, Free tools, Guides & news). The header keeps the
  search, region and theme and, below lg, the logo and a scrolling row of the main sections. The page keeps
  `--sidenav-w` (15rem) of room (`globals.css`, `tests/sidenav.test.ts`). Every link is server HTML.
- **Rounder** (`tailwind.config.ts`): md 8, lg 12, xl 16, 2xl 20px; pill buttons and chips; cards rounded-2xl. Nothing
  else about the colours changed, so each site's own `src/content/site.css` still rules its look.
- **The homepage in RiftCompare's order**: a centred hero (logo, "<game> Card Prices", the promise, the search, region
  pills, six trending chips, one stat line), then Today's top deals, sealed, the newest set's chase cards, What people say,
  Guides, the FAQ. Gone from the page: the ad strips under the hero, the AdSense slot, the creators card, the Free tools
  grid, pre-orders, movers and set grids (all one click away in the rail). Every URL, title, description, H1 phrase,
  JSON-LD block and FAQ stayed, so nothing indexed moves.
- **Ads only where a visitor is already looking at a product** (owner: "get rid of the ads under the hero … have them
  show up on every card page and quick view open … a smaller section"): the small eBay + TCGplayer pair
  (`CompactCardAds`) under a card page's price and inside the quick view (`/api/quick` now carries six tiles each); the
  full-size strips, the homepage pair, the set-page pair and the site-wide footer pair are deleted. This overrides the
  2026-10-28 plan to measure the strips on 11-10. `/go` tags keep the `-mini` names, so the Monday digest still adds up.
  Never Amazon in the quick view (Amazon's agreement forbids it in a pop-up); nothing here changes that.
- **A living hero** (`components/HeroSparks.tsx`): drifting motes in the site's own colours that part around the pointer,
  a soft light under it, and a burst of sparks on a click or tap. One canvas, aria-hidden, under the content; it stops
  for reduced motion and while the hero is off screen. Sections ease up as they scroll in (`.sd`, `.sd-stagger`):
  scroll-driven CSS view timelines, transform only, never opacity, so no content is hidden from a crawler or a browser
  without them.
- **The creators bubble** (`components/creators/CreatorsBubble.tsx`): a small pill in the hero's corner into `/creators`
  (RiftCompare's), on sites with creators; the big homepage card is gone.

## A card's headline price is what it sells for; empty tools stay off the rail (2026-11-03)

Engine change from BandaiCompare (its DECISIONS.md, same date): `referenceCents` is TCGplayer's market
price only, never its mid or low (a product nobody has sold has only one seller's ask, and a $28,000
ask topped every "most valuable" list there). A product without a market price has no headline price
and ranks nowhere. Deals come from stores only, never an eBay row. Movers, Rising Cards and the monthly
report leave the rail, phone row, footer and tools hub until a week of history exists (`historyOn()`).
`tests/reference-price.test.ts`.

## Zero-data card pages are noindex; a schema price is good until tomorrow (2026-11-04)

From the owner's Gemini SEO research (the 20-action plan, 2026-11-04): a programmatic page with nothing of its
own is what Google's scaled-content and soft-404 rules describe. A card page with no TCGplayer market price AND
no store or eBay listing now carries `noindex, follow` (`src/lib/indexing.ts` `cardIndexable`, used by
`/card/[slug]`): still reachable and still passing links, out of the index. Cards of an upcoming set are kept
(no price because the set is not out; reveal-week searches are theirs), pack inserts stay out as before, and
nothing is deleted or moved (owner, 2026-11-03: narrow, never delete). The sitemap rule (`sitemapMinCardCents`)
is unchanged and stricter, so no sitemap URL is noindex. The card page's `AggregateOffer` also carries
`priceValidUntil` = tomorrow, as RiftCompare's does: prices refresh with the daily import. The rest of the
plan was already in place (Product + AggregateOffer, set hubs with set value, `/methodology`, tiered sitemaps
with lastmod, "Prices checked" times, llms.txt, no sister footers) or declined: EV calculators (no verified
pull rates, and we never invent a number), graded-tier pages (no graded data), footprint "isolation" (one
engine on purpose), /de and /ja editions (not yet). `tests/seo-audit.test.ts`.

## 2026-11-04 — No Product markup without an offer

Search Console (owner, 4 Nov) showed gundamcompare.com with 20 invalid Product
snippets, all "Either offers, review, or aggregateRating should be specified":
cards with a TCGplayer reference price (so indexed) but no in-stock US store
listing, for which the card page emitted a Product with `offers` undefined.
Google treats that as an error, not a thin item. The card page now renders the
Product block only when at least one in-stock US offer backs it, as RiftCompare
has done since its own Product errors; a card with only a reference price has
no Product markup rather than an invalid one. `tests/seo-audit.test.ts` pins it.

## 2026-11-04 — Big-store gap: stores from the per-region research

The owner asked for every big store captured with no gaps, on every site. Research per region named 16 readable TCG
hosts not in `src/content/stores.ts`; `scripts/probe-stores.ts` on a runner read each. Added: **Eclipse Games** (AU, `gundam-card-game`, singles and sealed) and **Magic Traders** (EU, `gundam-card-game`, sealed). Hobbyco (AU) sells only Gunpla kits, no cards; the other
candidates (Cura Cards, Games Paradise, Gumnut, Jenes, Card Chasers, Capybara, Card Arena, Games Haven, Jeux Kingdom,
OBO, Leisure Games) have no collection for this game. Site content only: nothing in `engine.json` changed.
Not addable, and why (the same list every card site hit): the biggest US and UK names run platforms with no public feed or a robots.txt that forbids reading — BigCommerce (Star City Games, Game Nerdz, Game Goblins, ToyWiz, Magic Madhouse), CrystalCommerce stores whose robots.txt disallows everything (Three Kings Loot, Carta Magica, Gamekeeper, The Connection, Card Titan, Collector's Cache, Nerd Rage, Pastimes), bot walls that answer 403 or a Cloudflare challenge (Chaos Cards, Big Orbit, Wayland, Firestorm, Mighty Ape AU and NZ, Gamesmen, EB Games, MTG Mate, Imaginaire, Le Valet, Bazaar of Magic, FantasyWelt, Keepseven, Nedgame, Poromagia, Dave & Adam's, Pro-Play, Pokémon Center, Red Hobby) and custom storefronts (Card Kingdom, CoolStuffInc, ABUGames, CoreTCG, Ideal808, Noble Knight, Miniature Market, Play-in, Parkage, Agora Hobby, Hobby Master NZ). A bot wall is never worked around. A BigCommerce reader would unlock the most (Star City Games, Miniature Market, Game Nerdz, Magic Madhouse, Game Goblins) and is the next adapter worth writing.

## 2026-11-04 — Gundam Compare runs the Dex / MTG Compare engine's look, on its own data

The owner: Gundam Compare "runs at too much of a loss" and should "run on the same engine as MTG Compare and
Dex Compare", then "let's move Gundam Compare entirely to the same engine … let's just do that", with "all the
affiliates on the website", "the new ad change that we had for that MTG / Dex Compare engine", "TCGplayer ads
are also very welcome" and "as much juice out of the eBay API as possible".

What the numbers said first: Gundam's Vercel bill was A$2.42 in the last week (A$2.96 over four weeks), so the
engine swap is not what lowers the cost; the real levers are ISR writes and the ad layout. Done as WargameCompare
was on 2026-11-03: the Dex / MTG presentation layer on Gundam's own data layer, every URL, title, description,
canonical, robots, Open Graph, JSON-LD, h1 and h2 outline unchanged (compared page by page against `main` with
scripts off, 21 pages, identical). The quick view, the market preference, the price-history files, the eBay
plan, the import, the sitemap and the kits section are untouched.

- **Design system.** `globals.css` carries the engine's tokens (`--bg --surface --raised --line --ink --muted
  --brand …`), dark by default, Gundam's blue as `--brand`; `tailwind.config.ts` maps them and keeps the old
  names (`ink-*`, `fg`, `brand-400`, `buy`) as aliases, so the 70-odd files not rewritten still draw right.
  Bricolage Grotesque and Inter are bundled (`src/app/fonts`, OFL); the Google Fonts request is gone.
- **Shell.** One-row sticky header (logo, Cards / Sealed / Gunpla / Deals / Browse dropdown / Guides, a labelled
  eBay search, search box, theme, market), a `<dialog>` phone menu, the sidebar in the flow beside `<main>`
  from xl (its group labels are `<p>`, so the h2 outline is unchanged), the engine's footer with the same links.
- **Ads, the engine's layout.** The eBay + TCGplayer banner under the home hero (`LandingAds.tsx`) and the two
  side rails from 1864px (`SideAds.tsx`: eBay left, TCGplayer right, browser-only, as many tiles as fit, never
  a clipped one), both from the import's own eBay results and TCGplayer prices (`lib/card-ads.ts`): no fetch,
  no extra eBay call, no Amazon. The price table keeps eBay / TCGplayer / Amazon pinned as labelled rows; eBay
  rows get the eBay-blue `.btn-ad`, the cheapest the brand button. The compact pair stays on card pages and in
  the quick view. The 2026-11-03 "no card ads on the homepage or the layout" rule is reversed by the owner's
  2026-11-04 ask.
- **Caching.** The card, kit, set, sealed, hub (facet, rarity, game, grade) and pre-order pages are
  `dynamic = "force-dynamic"` with `Vercel-CDN-Cache-Control: public, s-maxage=86400, stale-while-revalidate=86400`
  from `next.config.js` (`CDN_PAGES`), as MTG and OP Compare: one CDN copy per URL, no ISR write, no data-cache
  entry, nothing prerendered. `/go` and `/api` are never under that header. `tests/vercel-cost.test.ts` pins it.
- **Out of the card-engine family.** `engine.json`, the engine-drift workflow and the sync scripts are deleted
  here, and `Specifxx/GundamCompare` is removed from the four sisters' `engine.json` and CLAUDE.md, so the weekly
  drift check no longer compares against this repo. Future engine-presentation changes are ported by hand.
- **eBay quota.** Gundam already spends its full 1,150 calls a day of the app shared with Lorcana and YGO
  (4,500 of 5,000 allotted). More calls need the owner to re-split the app; the plan itself is unchanged.
- Rollback is one revert of the merge: the data layer did not move.

## 2026-11-04 — HBT Collectables is removed and banned: they asked not to be linked

HBT Collectables (hbtcollectables.com, AU) answered the store outreach email by sending it to their lawyers as
"unauthorised linking" under their site's terms. The owner's call: take them off every site, apologise, send them
no more visitors. Here the store leaves `src/content/stores.ts` (so `decodeOffer` drops any row of theirs an older
data commit still holds) and its rows leave `data/public/` (prices, summary counts, meta) and the research
files. Both hosts are on RiftCompare's `data/store-vetting/banned.json`, so the weekly vetting goes red if any
site lists them again. Not a judgement on the store: it does not want the traffic, so we don't send it. The
change rides the next daily data release.

## 2026-11-04 — List your store: stores come to us

The owner stopped cold email outreach ("not really doing anything") and set the aim: be popular enough that stores
ask us, and encourage the ones that do. Every Compare Empire site now has `/list-your-store` (shared
`ListYourStore.tsx` + the `ListStore` form in `ReportForms.tsx`), linked from the footer, `/contact` and the stores
page: what a store gets (free, no contract, never pays to rank), what we need (a readable shop, own currency,
established), and what happens next (checked within a few days, reply through the store's own contact details).
The request is filed as a `suggest-store` report with `issue: "owner"`; RiftCompare's daily reports triage puts
those first and asks for a reply within two days. No email is asked for (the reports branch is public); no pop-up,
no cold email. RiftCompare and OP Compare keep their `/stores/suggest` page (now the owner pitch) and redirect
`/list-your-store` to it.

## 2026-11-05: Amazon's own price on the sealed pages' Amazon row, from the Creators API

The owner's US Associates account was approved today and he asked for Amazon's API prices as price rows on every site.
Ported from the card engine's change the same day (sealed products only; singles keep no Amazon row), two script-side steps and one reader:

- `scripts/amazon-asins.ts` runs in the daily refresh after the import (`refresh-prices.yml`), in every market with its
  own Amazon and our tag (US, UK, CA, AU, DE for the eurozone; Singapore has none). It searches Amazon for each sealed
  product with an in-stock store offer (most stores first, `AMAZON_SEARCH_BUDGET` a market a day) and keeps a result ONLY
  when the store matcher (`lib/import/match.ts` `matchSealed`) lands on that product: the rule that matches the stores
  matches Amazon, a wrong merge being worse than a missing price. ASINs and misses go in `data/amazon/asins-<MARKET>.json`
  (keyed by product id; ASINs may be stored; a miss is retried after 30 days) and ride the data commit;
  `status-<MARKET>.json` says what the last run did, and the ops monitor reads it ("Amazon ASIN finder": informational
  until access, a warning once a market's finder stops running).
- `scripts/fetch-amazon-prices.ts` runs first in every Vercel build, fetches today's prices for those ASINs (`getItems`,
  ten a call, one a second, `AMAZON_BUILD_CALLS` a market, 30 by default) into the git-ignored `data/amazon-live/`, and
  drops a price under 60% or over 160% of the product's in-stock store median. Prices are never committed: Amazon's
  licence lets a price be kept 24 hours and shown with its time.
- `lib/amazon-live.ts` `amazonCells` upgrades the card page's per-market Amazon searches to the item's own tagged page
  and, while under 24 hours old, its price; `PriceTable` shows it in the Amazon row (still third, under eBay and
  TCGplayer) with "as of <time> <market clock>" and the licence's disclaimer, and the browser hides the price after 24
  hours (`AmazonPrice.tsx`) because the page sits in the CDN for hours. The row stays an ad outside the store order:
  never ranked, never the cheapest, never in deals, movers, alerts, history, the feed, metadata or the quick view
  (`tests/amazon-api.test.ts` pins the reader to the card page and the client to the scripts). Both files are traced into
  the functions (`next.config.js`).

One credential serves every store: `AMAZON_CREATORS_AU_CLIENT_ID` / `_CLIENT_SECRET` / `_VERSION` as GitHub secrets and
Vercel Production variables (the same values on every site; `AMAZON_CREATORS_<MARKET>_*` would override for one store).
Access is per marketplace and opens by itself once that store's account has qualifying sales (about 10 in 30 days); a
refused store is skipped, so the feature costs nothing until then and switches on without a code change.

## 2026-11-06 — Awin: a store that accepts the family pays from the next build, with no step by hand

**Decision (owner: "check if we are making the most of Awin, and if it's not there, just do it"):** the family's Awin
account (Compare Empire, publisher 3144410) is read each morning by Compare Empire's `scripts/awin-sync.ts`, which
publishes the programmes that accepted us, with their tracked domains, in its public `data/awin/programmes.json`. This
site copies it in its build (`scripts/fetch-awin.ts` → `src/lib/awin-programmes.json`; the committed copy is an
empty list). The `/go` redirect's `tagged()` sends a link to a joined advertiser's own domain through its Awin deep link
(`clickref=<site>-<sub>`); every other store keeps its utm-tagged link. Order and prices never change.

## 2026-11-06 — Store thumbs up and down, one tally shared by every site

**Decision (owner: "a little mini area where you can rate a shop … thumbs up a store or thumbs down a store … across all
the sites you can now see that these stores are trusted"):** every store row carries two tiny thumbs beside the store's
name (`src/components/StoreVote.tsx`, the same file on every Compare Empire site), with counts once a store has votes and
a green "Trusted" mark from 3 thumbs up and 80% of the votes. RiftCompare keeps the votes and serves one public tally
(`riftcompare.com/api/store-votes`, CDN six hours), keyed by the store's host without "www.", so a shop listed on several
sites shares its thumbs; this site stores nothing and fetches the tally in the browser only (no function, no build
step). One vote per browser per store, a few per network, marketplaces (eBay, Amazon, TCGplayer…) get none. Votes never
order prices, hide a store or decide the cheapest. RiftCompare's DECISIONS.md, 2026-11-06, has the rules; change the
component there first and copy it.

## 2026-11-06 — Buy links open the store's checkout

**Decision (owner: "for all the sites that we can, send them directly to the checkout page, with the item in the
basket"):** an in-stock Shopify store row opens that store's checkout with the priced item in the cart, through
Shopify's cart permalink (`/cart/<variant id>:1`), as RiftCompare (#340) and OP Compare (#99) do. The engine's Shopify
reader has always stored `?variant=<id>` on every offer URL, so no import change is needed: `goHref` adds `c=1` to an
in-stock store row's `/go` link whose URL names a variant, and `/go` → `tagged(…, { checkout: true })` returns the cart
link with the usual referral tags plus `utm_content=checkout`. Awin stores keep their tracked product link (Awin is
asked first); eBay, TCGplayer, Amazon, sold-out rows and non-Shopify stores keep product pages. `buy_click` carries
`link_type`. `lib/checkout-link.ts`, `tests/checkout-link.test.ts`. Revert by
dropping the `c` flag in `goHref`.

## 2026-11-06 — The phone dock: the side rails' ads on screens too narrow for them

Owner: "how can we have those [eBay and TCGplayer side rail ads] on mobile phone … like I have a Z Fold 7 … but also iPhones.
How do we get those ads to show on phones in the best way that doesn't interrupt user experience, but will also potentially
get a couple of clicks."

**Pattern:** below the rails' width, one bar along the foot of the screen (`AdDock.tsx`, fed by the rails' own tiles in
`SideAds.tsx`), the phone buy bar's size and rules: 64px plus the safe area, slides on transform only (CLS 0), never on the
first screen (only after 60% of a screen is scrolled), hidden while any other ad unit, the footer, a dialog, the menu or the
keyboard is in view, never on a page with the buy bar (product pages keep their own units), ✕ for the visit. On a phone it
shows one tile at a time with a View button, eBay and TCGplayer taking turns: the next tile peeks at the edge and swipes, and
each time the dock comes back it shows the next one (nothing animates on its own). From 640px (tablets) both sides at once.
Nothing is in the server HTML and nothing is requested until the visitor scrolls a third of a screen: no SEO change.
Placements `listings-dock` / `tcgplayer-strip-dock` (or the site's equivalents) so its clicks can be read on their own.

**Why this pattern (viewport simulation, Playwright, a local build):** Galaxy Z Fold cover screen (411×960, ~21:9), iPhone SE,
iPhone 16 (393×852), iPhone 16 Pro Max (440×956), iPad (820×1180); home, browse, a guide and a product page, stopping every
half screen. Without the dock an ad unit was in view at 8–20% of stops; with it 75–90% on the home page and guides, ~70% on
browse, 0% on product pages (by design). Never two units in a phone screen because of the dock, layout shift unchanged, the
bar is 7% of the Fold cover screen and 10% of an iPhone SE (Better Ads' "large sticky ad" line is 30%). Rejected: an extra
in-flow strip (the pages already have one unit per screen at most and in-flow ads are what the visitor already scrolls past),
a corner chip that opens a sheet (an overlay, and a tap before any product shows), a ticker under the header (covers the top
of the page, where searchers land). Split halves (eBay | TCGplayer) were tried on phones first: at 375px each title was cut to
a word, so phones show one at a time.

**Measure:** the dock's placements against the strips' in the ~11-10 / ~11-17 checks. If pages per visit drop on phones,
raise DOCK_ARM or drop the dock from that site first.

## 2026-11-06 — A cart list on every site

**Decision (owner: "I really like the cart feature … all of our websites"; built on RiftCompare first, TCGEmpire
#346):** every store price row gets an "Add to cart" button, and the header a cart with its count on every width.
`/cart` (static, noindexed, out of the sitemap) groups the lines by store with ONE "Check out at <store>" button per
store: Shopify's cart permalink `/cart/<variant>:<qty>,…`, which fills that store's cart and opens its checkout. The
list lives in the visitor's browser only (`localStorage` `ce_cart_v1`): no account, no database, no function. The page
re-checks each line's price and stock from the store's own `/products/<handle>.js` in the browser (Shopify serves it
with CORS open) and leaves a sold-out line out. A line is cartable only when the row's own buy link already is a cart
permalink (the single-click checkout links), so Awin and partner stores, and rows whose variant we don't know, stay
"manual" lines on their own tracked links; eBay, Amazon, TCGplayer and Cardmarket are never lines. Shared files, the
same in every site (port fixes by hand): `src/lib/cart-list.ts`, `src/components/cart/*` (`cart-config.ts` is the
one per-site file; styles imported once from the root layout), `tests/cart-list.test.ts`.

## 2026-11-06 — eBay and Amazon rows are full price rows, on top, outlined

**Decision (owner: "eBay prices and Amazon prices should function exactly like a normal store price row. So you can also
add to cart … if it's in stock … it just sits on the very top. And it has a different colored outline"):** the eBay row
is always the first row, with a green outline, and Amazon the second, with an amber one. Both carry everything a store
row has: the stock line, the store thumbs (one tally per eBay / Amazon domain, `ebay.com.au`, `amazon.com`…) and the
cart button. They are "manual" cart lines on their own tagged links (`src/lib/cart-list.ts`), never a Shopify checkout;
an Amazon line's price is dropped from the visitor's list after 24 hours (Amazon's licence), and the cart then says to
see today's price on Amazon. With no Amazon price the row reads "Also check on Amazon", a tagged link. Unchanged: neither
is counted as a store, "Best price", a deal, an alert price or the reference price; TCGplayer and Cardmarket stay
references (no thumbs, no cart line); no Amazon link in a pop-up.
Here the eBay and Amazon buttons also become the store rows' own `btn-soft` (they had `btn-ad` / `btn-amazon` since the 2026-11-04 port): the outline is what sets them apart now. `pinnedOrder` puts eBay first always (TCGplayer follows).

## 2026-11-06: The quick view carries the tagged Amazon link (owner)

Since 2026-11-02 the quick view showed no Amazon link (or, on KaeYoung and ScentCompare, an "Amazon" row that opened our
own product page), read as Amazon's ban on links in pop-ups. The owner noticed the quick view sends nobody to Amazon and
chose (2026-11-06) to put the product page's own tagged Amazon link there. Amazon's Participation Requirements, item
(o): "You will not post or serve any Special Links … within any pop-up or pop-under windows, transitional page ads, or
layer ads, except for pop-up windows in conjunction with your Site promoting Products closely associated with the
materials on your Site." A quick view the visitor opens for one product, showing that same product, fits the exception;
the owner accepted the remaining risk. The quick view shows the link only (the item's own page where the ASIN is known,
else the tagged search), never Amazon's price: that stays on the product page under the 24-hour licence. Uninvited
overlays (a phone ad dock, a corner card, an exit pop-up) still never carry Amazon, and an Amazon page is never framed
(item (n)).

## 2026-11-07 — The low-traction cull: cheap cards leave the catalogue, culled URLs 301 to their set

Owner, 2026-11-07: apply Compare Empire's focus cull to every site. Search Console (56 days, on this repo's
`demand` branch from RiftCompare's sister-demand job) gives cards under $1 almost no impressions. Same
change as the Lorcana / Cyberpunk / Bandai engine: `SITE.catalogMinCardCents: 100` (≈2,330 → 1,440
products; sealed, kits and sets under 120 days old stay whole), a card page with a click or 10+
impressions stays (`lib/import/demand.ts`), and `data/public/culled.json` 301s a culled card to its set
(`lib/culled.ts`). History keeps every card.
## 2026-11-07 — Black Friday strip and Cyber Monday page (owner: "capture all of the Black Friday SEO")

Black Friday is 27 November 2026 and Cyber Monday 30 November. Three additions, every Compare site:

- **`/cyber-monday`**, its own URL for its own searches ("<game> cyber monday deals"), kept every year like
  `/black-friday`, listing the same real store deals. In the sitemap and footer; the two pages link each other.
- **The holiday strip**: one line under the header on every page, in the server HTML, linking `/black-friday`
  from 1 November to the Saturday after it, then `/cyber-monday` to the day after Cyber Monday, then nothing
  (`saleStrip` in `lib/black-friday.ts`, tested). The same link leads the nav while it shows. A link, never a
  pop-up (pop-up policy: no uninvited interruption on a visit's first page), never a countdown or "ends soon".
- **More on both pages, nothing taken away**: the URL, title and h1 of `/black-friday` are unchanged; below the
  existing rows come each other market's own store deals (its currency, never converted) and four visible
  questions (the dates, whether stores have sales, shipping, how often it updates). No FAQ rich-result markup:
  Google shows those only for government and health sites since 2023, so the text is what ranks.

## 2026-11-07: A case listing must be the case (from the card engine)

An eBay seller wrote to MTG Compare that a 120-pack sleeved case was a six-box case's "best price, 26% below the median"
(mtgcompare #94). The engine audit found the same shape here: an acrylic case for one box, a "Sealed W/ Case" box, a
"Half Case (6 boxes)", an "Open case of 4 … Illumineers Trove" and 48 sleeved packs, each filed as a Booster Box Case.
`wrongCase` (`lib/import/ebay.ts`, inside `listingMatches`, so the next import also purges stored offers without a call)
refuses on any case product: an item in or with a case, a half or open case, sleeved packs unless the product is
sleeved, a case of another product type, and, where `SITE.caseUnits` / `SITE.casePacks` give the count (Lorcana 4 boxes
/ 96 packs, Gundam and Yu-Gi-Oh! 12 boxes: the counts sellers and stores state), a
title whose stated counts are none of it. Only stated counts are read; no count configured means no opinion. The
eBay price never sets a deal or the headline price here (TCGplayer market does), so no outlier guard was needed.

## Black Friday indexing push (2026-11-07)

Owner: get every Black Friday page indexed. The sale pages (`/black-friday`, `/cyber-monday` and the other seasonal
pages) were in the sitemap but not in the daily IndexNow list, which sends only the hubs it names: they are named now.
A blog post, `<game>-black-friday-2026`, lists the newest sets' sealed product with today's prices (`{{sealed:SETID}}`
tokens, so the "prices to beat" stay live) and five checks for a real deal, and links to both pages; the pages link
back to every post whose title or keywords say Black Friday or Cyber Monday (`postsAbout`). No FAQ schema, no
countdown, no "was" price.

## 2026-11-08 — One Our sites page instead of footer cross-links

From the owner's Search Console audit of DexCompare: its only links from other sites were ~9,000 site-wide footer
links from our own sites, all to its home page, with the brand or a keyword as the anchor. They pass no authority,
and a network of same-owner sites linking each other from every page is the pattern Google's link-spam policy warns
about. CamCompare indexes well with more of them, so they are not what holds a site back, but they buy nothing.
DexCompare's footer went first (CompareEmpire #153); every other site now does the same: the footer links one
internal page, `/our-sites`, and that page links each other family site once, by its plain name, from
`FAMILY_SITES` (`lib/family-network.ts`, unchanged; `footerSisters` stays for the shared test). Every other footer
link, page URL and title is unchanged. Cross-traffic still comes from the price blocks on the deals and pre-order pages.

## 2026-11-08 — Christmas is one quiet line, not a costume

Owner: "some of the christmas themes on our websites are a bit too much - the theme must match the domain". The
2026-11-01 Christmas look (falling snow, a strand of lights, trees, presents, candy canes, stockings, a Santa hat on the
logo, candy-cane stripes and seasonal palette swaps) is gone, with its art in `public/xmas/`. The season keeps at most ONE
touch, drawn in the site's own colours: the gifts line in the hero (`ChristmasGifts`, `.xmas-pill`), a plain pill that inherits the hero's text colour, with no gift icon or red glow. (wording still `SITE.christmas`). It still starts and ends by itself (`lib/season.ts`, 1 November to
Boxing Day), and the tests pin that nothing else comes back. Black Friday and Cyber Monday (strip, pages, nav) are
unchanged. The same rule went to every sister site: the site's own identity first.

## 2026-11-08 — Full-width shell and a featured-product hero

Owner, 2026-11-08: KaeYoung and ScentCompare's hero ("feature some products on the hero … uses the full screen") on the Dex / MTG
engine family (DexCompare #154, MTG Compare #104, YGO Compare #125), ported by hand:

- From 1280px the shell takes the window's full width; from 1864px, where the 160px side rails appear, it runs from the eBay rail's
  edge to the TCGplayer rail's (`.max-w-shell` margins of 160px, not a max-width: `100vw` counts a desktop scrollbar), so nothing
  floats in a gap. `.page` 1440px. The rails' own rules (1864px, 160px) are unchanged.
- The homepage hero is two columns from lg: the same eyebrow, h1, paragraph, search, region row and trending chips on the left (now
  left-aligned), the stat line as chips, and two featured sealed products on the right (`components/home/HeroCards.tsx`: the sealed
  shelf's first two with a photo, `featuredSealed`, with TCGplayer's market price and the in-stock store count, as on the tiles).
  Nothing in the cards is a heading; URLs, titles and metadata unchanged. Seasonal decor unchanged.

## 2026-11-08 — The card share image is text only (Vercel cost cap)

Vercel's billing (owner's team, 2026-11-08) showed ISR writes as the biggest line on the team after Compare Empire's
CPU, and Observability put ~90% of this engine family's ISR write units on one route: `/card/[slug]/opengraph-image`.
Each image carried the card's art and came out at ~580 KB, and Vercel bills every cached copy by the 8 KB write unit
(~72 units per image, written again each day and after every deploy as crawlers fetch `og:image`). The image keeps
everything that makes it worth sharing (name, set and number, the US price gap or TCGplayer market) and drops the art:
flat colour and text render at ~49 KB, about a twelfth. `tests/share.test.ts` fails if `<img>` or `imageAt` comes back.
The page itself still shows the art; only the link thumbnail lost it.

## 2026-11-08 — The alert form asks, unticked, for a weekly price drops email

Owner, on the 2026-11-08 competitor scan: "implement all of this" (gap #5, a weekly email of the biggest price drops).
The shared `PriceAlertForm.tsx` (byte-identical on every sister site) gains one UNTICKED box, "Also email me this site's
biggest price drops once a week", sent as `weekly` beside the alert. RiftCompare's alert service does the rest
(TCGEmpire DECISIONS.md, "A weekly biggest-drops email for the sister sites"): it rides the same double opt-in, builds
one edition a week from this site's own `/alert-feed.json`, links only to this site's pages (no eBay or Amazon), and
every email has a one-click stop. This site still stores no address and holds no mail key, and nothing new pops up.

## 2026-11-08 — Store badges, free price data and My collection (competitor scan)

The owner approved the competitor scan's ideas (Collectr and PriceCharting keep people coming back with "what is my
collection worth"; Scryfall grew on free data credited with a link; price sites earn links from the stores they list).
- **Store badge.** `/list-your-store` ends with "Already listed? Add our badge": the site's plain-HTML "prices compared on"
  badge (an ordinary link: no iframe, script, image or tracking) and its code to copy. `ListYourStore.tsx` takes it as the
  optional `badge` prop and stays the same file in every site. Stores see it when they come to us; nobody is emailed about it
  (cold outreach stays stopped).
- **Free price data.** `/prices.json` (`lib/price-api.ts`): every product's cheapest in-stock price per market, in that
  market's currency, with an absolute link to its comparison; never eBay, never converted. Free for any use with a visible
  link back (the licence and an attribution snippet are in the file and on the widgets page). Built from the same numbers as
  `/alert-feed.json` and served as a static file: no function runs for it and only a release changes it. Open CORS.
- **My collection.** "I own this" on the card page (`VaultOwn`, in the visitor's market like the rest of the page) (`components/vault`, `lib/vault.ts`, the same files in every site)
  keeps a list in the browser only (`ce_vault_v1`: no account, no database, nothing sent to us). `/collection` (a static,
  noindex shell) values it from `/prices.json` in the market each item was added in, one total per market (never converted):
  worth today, the change since the items were added, the change since the last look (one total per market and day in
  `ce_vault_days_v1`), and a share line with the real totals (`utm_medium=collection`). Values are the price to buy it again
  at a store, and the page says so. Linked from the footer.

## 2026-11-08 — "Is this a good price?": paste a store link

Owner, 2026-11-08 (the competitor scan's gap #7, "implement all of this"), ported from MTG Compare (mtgcompare #106): a visitor
pastes a store's product link at `/tools/is-this-a-good-price` (`components/LinkChecker.tsx`, `lib/link-check.ts`)
and sees whether it is a good price.

- The browser asks `/api/check/<host>` for that store's listings: our own stored rows, only for a store in `SITE.stores`
  (anything else is a 404), force-dynamic and kept by the CDN for a day, never ISR, built from the committed price files (every shard read once per instance). It never fetches the pasted
  page. Each listed product comes with its cheapest and median in-stock STORE price in the store's market (eBay and TCGplayer never count).
- A link is keyed by host and path (`linkPath`: a Shopify product is `/products/<handle>` from any collection or market prefix); two
  products under one path need the `?variant=` to tell them apart, or there is no answer (a wrong product is worse than none).
- Verdict (`priceVerdict`): within 1% of the cheapest in stock is the best price; under the median fair; within 3% of it typical;
  above it "you can pay less", with the saving. A listing that was out of stock says so instead. eBay, Amazon, marketplaces, stores
  we don't read and unmatched pages fall back to a search from the link's words, each linking to its price table.
- Pasting a link into the header search opens the checker (`#link=` in the fragment, so the CDN keeps one copy of the page).

## 2026-11-08 — Japanese boxes and wrong set codes never match

The 8 Nov data had The Avid Collectors' (SG) Japanese Stardust Trails box (`...-gd06-jpn`, S$70) on the English box's
page: `isForeign` knew "jp" and "japanese" but not "JPN". The replay of every stored sealed row found 11 such rows (The
Avid Collectors and Gundam Lab list every set's Japanese box).

- `isForeign` (`lib/import/match.ts`) now also refuses JPN, JAP, CHN, KOR, Thai, Indonesian, "(kr)" and any Japanese,
  Chinese or Korean script. The importer checks the listing's URL handle for the same words (`handleOf`), for a store
  that says the language only there.
- The handle is read for the language ONLY, never for the set. Stores duplicate a listing and retitle it: Level Up
  Games' `gundam-freedom-ascension-booster-box-gd05-copy` and Northumbrian Tin Soldier's `...-gd05-1` are their real
  GD06 boxes (each store has a separate GD05 row on the GD05 box, at its own price). Those two rows stay.
- A sealed title that names a set code ("[GD05]", "GD-06", "EB01") must name the product's own set, or a set whose name
  the product's set carries (SC01 "Deck Build Box Freedom Ascension" is sold as GD05). "Stardust Trails Booster Box
  [GD05]" is no match: a store's typo loses a row rather than a guess putting it on the wrong page.


## 2026-11-09 — TokyoToys (UK) added for Gundam Card Game

TokyoToys (tokyotoys.com, Shopify, GBP, UK mainland delivery only; vetted for Cyberpunk Compare, see its DECISIONS.md) lists Gundam Card Game sealed through its `trading-card-games` collection (read by hand 2026-11-09, items in stock with tracked inventory). UK market only. Its titles carry a "RELEASE <date>:" prefix. Dex and MTG Compare already list it; One Piece, Pokemon (English) and Union Arena / Digimon / Fusion World sealed are not stocked, so those sites do not.


## 2026-11-09 — Navigation by the game's own dimensions, and a Gunpla scale hub (owner: "navigation is very, very important")

Two audiences share this site and each looks for something different: a Gundam Card Game player thinks colour, rarity, card type
and set; a builder thinks Gunpla grade and then scale; a sealed buyer thinks product type. The header had Cards, Sealed, Gunpla and
one "Browse" dropdown of generic groups, the sidebar a flat "Prices" list. Audit: `/mnt/project-files/nav-audit/gundam.json`.

- `lib/shop-nav.ts` builds one list from the hubs that already exist (`attrFacets`, `rarityHubs`, `sealedHubs`, the set list,
  `gradeHubs`, `scaleHubs`). The header's Cards, Sealed and Gunpla items each open a dropdown (`HeaderNav.tsx`, CSS-only, plain links
  in the server HTML; the panel is sized to its columns); "Browse" became "More" (deals, tools, guides); the sidebar and phone menu
  lead with "Cards by colour / rarity / card type / trait", "Card sets", "Sealed by type", "Gunpla by grade / by scale".
- New: `/kits/scale/<scale>` (1/144, 1/100, 1/60 and 1/72 today). A scale hub exists only with `SCALE_MIN` (20) kits, is in the sitemap
  and the CDN rules, links the grades and scales, and the kit page's Scale row links it. Gunpla series is not in the data, so there
  is no series hub; do not guess one from kit names.
- Hubs, URLs, titles, canonicals and JSON-LD of existing pages are unchanged. The footer's single /our-sites link stays.
- The header search says "Search cards, sealed, Gunpla…" (it finds all three) and finds a product by its set code (GD01).

## 2026-11-09: one mega-menu component for the header dropdowns (owner)

- Bill: navigation like the best modern sites, one shared pattern across the Dex / MTG engine family. `components/NavMenu.tsx` (the same
  file in DexCompare, MTG, Gundam, Wargame, YGO and Bandai; keep them identical) wraps every header dropdown: the panel is always in the
  server's HTML as plain links (closed it is only `invisible`, so crawlers read it and keyboards skip it), it opens on hover with intent
  (90 ms in, 200 ms grace out), a chevron button toggles it for touch and click, focus into the item opens it, ArrowDown/Up/Home/End move
  through the links, Escape closes and returns focus, focus leaving or a press outside closes it, one menu open at a time, a navigation
  closes it (`aria-expanded`, `aria-controls`, `aria-haspopup`). The label stays a real link.
- New: a Deals dropdown (the "Deals & stock" group: today's deals, price movers, pre-orders, stores, the sale page in season). "More"
  keeps the tools, guides and the rest, and the xl-only "Guides" link went into it. Cards, Sealed and Gunpla dropdowns existed. The
  market and currency picker already switches in place.
- No URL, title, canonical, h1 or JSON-LD changed; no read or page added; the phone menu and the sidebar are unchanged.
- Not done: removing the side panel (the menus do not yet cover its deep groups, and it carries the current-section state for the
  deep levels; revisit once the menus have been in use), a phone bottom sheet (the `<dialog>` menu stays), and the side rails and
  footer links, which are the owner's own decisions. Deals is a hover menu: nothing is added to the deploy cadence.

## 2026-11-10: Gunpla first, Amazon on every kit page, the price in card titles (owner: "execute the queue")

The thread "Rethink GundamCompare strategy" (A$0 earned, 23 Google clicks a week). Real numbers, 30 days to 2026-11-10:

- Vercel Analytics: 1,054 visitors; `/kits` alone had 498, the grade hubs another ~200; Reddit sent 397 of them (r/Gunpla), Google 75.
  241 buy clicks: TCGplayer 47, eBay 37, Amazon 6, and about 150 (62%) to hobby shops and card stores we earn nothing from
  (Frontline Hobbies, Gundam Planet, Gundam Lab, Toy Arena…). The site's buyers are mostly Gunpla builders, and their clicks went unpaid.
- Search Console, 28 days: 5,430 impressions, 49 clicks, position 11.7. The searches are GD06 chase cards ("zz gundam lr+" 128
  impressions at 6.0, "argama sp", "gundam bael lr+", "harry ord r+"): pages ranked 4th to 8th and got 0 clicks.
- Stores are not the problem: 227 card stores read, 226 ok (magictraders lists 11 Gundam products and none matched a printing;
  masterset.ca's collection did not load). Neither is the catalogue: 1,441 card and sealed products, 2,141 kits in 31 shops.

What changed:

- **Amazon on every kit page.** `scripts/amazon-asins.ts` searches each market's kits (most in-stock shops first, `AMAZON_KIT_CALLS`
  600 calls a market a day) by the JAN, then by "Bandai <name>", and keeps an ASIN only when Amazon's own `externalIds` carry that
  JAN. `fetch-amazon-prices.ts` prices them at build (`AMAZON_KIT_BUILD_CALLS`, 30 calls = 300 kits a market) within 60–160% of the
  hobby-shop median, and the kit page's `PriceTable` pins the Amazon row (amber, under eBay) with that price for 24 hours, else the
  tagged search. The loose "Check Amazon →" link under the table went into the row. US first: it is the store whose Creators API
  access is open (806 US kits in stock). Three failed calls in a row now end a market, so a store the credential can't serve costs
  three calls, not hundreds.
- **Card titles lead with today's price**: "ZZ Gundam (LR+) GD06-033 Price: $76.28 — Stardust Trails" (`cardTitleCandidates`'s
  `price`), the TCGplayer market price the description already states, within 60 characters; no price, the old title.

Not done, on purpose: no merge into BandaiCompare (it is sealed-only TCG with 2 Google clicks a week, and half this site's visitors
are Gunpla builders it has no page for); no new hobby-shop affiliates (none of the shops our buyers click is on Impact or Awin today;
check again when one joins). Recheck at the late-January review: Amazon kit clicks and earnings, CTR of the GD06 card pages.

## 2026-11-10: Gunpla kit pages get a real eBay row, inside the existing 1,150 calls

**Why.** 318 of Gundam Compare's 388 visitors in the week to 9 Nov opened kit pages, and a kit page's only paid links
were two text searches ("Check eBay listings", "Check Amazon"). The site earned A$0. Card pages, where eBay is a priced
row pinned first, are a small share of visits. (Site review 2026-11-10, task GUN-1; Amazon's kit rows came in #128.)

**What.** `scripts/import-kits.ts` now runs an eBay pass after the shops (`src/lib/import/kit-ebay.ts`): one Browse
search per kit and market, by GTIN (the JAN on the box), New, Buy It Now, a seller in that country with stated postage,
priced inside 60–300% of that market's in-stock shop median (no shop in a market, no search there). Titles reading used,
built, painted, bootleg, no box, a lot or a multiple are refused, unless the kit's own name carries the word ("GM
Custom", "Crossbone X1"). The cheapest delivered listing becomes `kits.json`'s `ebay` row for that kit and market, shown
for seven days at most and only while still inside today's window. The kit page passes it to the price table, buy block
and sticky bar exactly as the card page does: eBay first with the green outline, "Ad", Amazon under it. The prose, JSON-LD,
metadata, tiles and alert feed stay shops only.

**Budget.** No new calls. `SITE.ebay.kitCalls` (450) of the site's 1,150 go to kits: the card pass now stops 450 short,
and the kit pass spends what is left of the day's own count (so anything the cards leave also goes to kits). Kits people
find through Google (the `demand` branch) refresh daily, the rest every three days, most overdue first weighted by
search impressions and how many shops stock the kit, US before UK, AU and CA. Ops monitor: "Model kit eBay rows" (warn
only).

## 2026-11-10: Amazon joins the paid alternative under the cheapest shop on kit pages

The zero-earnings diagnosis (10 Nov) found 229 buy clicks in 30 days, 90 of them to a link that can earn, and nothing
earned. Kit pages already carry RiftCompare's paid-alternative line in the phone's top buy block (`CardTopBuy`, eBay's
row by JAN since #132, within `PAID_ALTERNATIVE_BAND`, 50% here since 2026-10-28). Amazon's own listing of the kit
(matched by the JAN, #128) now counts too: when the cheapest shop pays nothing and Amazon's live price is in the same
currency and within the band, the line names whichever of eBay and Amazon is cheaper ("or $54.99 on Amazon (+6%)",
"Paid link"). Amazon's price is quoted only while under 24 hours old, checked in the browser like the table's
`AmazonPrice`. It is the row's real price, never "Cheapest", never a reorder. Clicks are `/go` `from=card_top_alt`, so
`buy_click` counts them as before. The phone sticky bar stays one line and is unchanged.

## 2026-11-10: Canada becomes an eBay market for cards, at the UK's size (`SITE.ebay.marketShares`)

**Why.** The 30 days to 11 Nov (`/mnt/project-files/strategy/ebay-site-region-split-2026-11-10.html`): 120 Canadian
visitors and no Canadian eBay search for cards or sealed (the kit pass, added the same day, already searches Canada).
The UK had 39 visitors and Australia 246. Bill approved the recommended region split the same day: Canada at the UK's
size, the site's 1,150 and the shared keyset unchanged.

**What.** The option Lorcana and Cyberpunk Compare got the same day, ported by hand: `SITE.ebay.marketShares` (default
US 0.75, UK and AU 0.125, no Canada); `marketShares()` keeps only eBay sites we can search, requires the US and refuses
a total over 1. Gundam sets US 0.625, UK, AU and CA 0.125 each, of the card pass's 700 (1,150 less the kits' 450): US
437 plus whatever the others leave, 87 each for the others. The brief's "about 143" for Canada was written before the
kit pass took 450; at the UK's size inside today's card budget it is 87. A dry run on today's catalogue and state plans
US 439 / UK 87 / AU 87 / CA 87 = 700; only about 165 US products are due a day, so the US loses no due refresh (the rest
of its calls re-check products early). Canada uses `EBAY_CA`: Canadian sellers, CAD, stated postage. `/stores` now
names Canada among the eBay sites.

## 2026-11-11: Fetch TCG's price on Australian card pages (partner feed, never published)

**Why.** Fetch TCG (fetchtcg.com, an Australia and New Zealand card marketplace) agreed to be listed on every site and sent
a partner feed on 2026-11-11 (`https://api.fetchtcg.com/partner-feed/au.json`, `Authorization: Bearer <key>`, once a day).
Its terms: show Fetch's prices with a link back; no reselling or passing the feed on; no building a marketplace or
pricing model from it. Built first on RiftCompare (TCGEmpire #412), then One Piece, then here.

**What.**
- `scripts/fetch-fetchtcg.ts` runs in every build (after `fetch-awin`, never fatal) and keeps only Gundam (`gameId: "gdm"`,
  in-stock cards) in `data/fetch-live/au.json`, **git-ignored** (the feed is 95 MB and publishing it is passing it on),
  traced into the functions beside `data/public`. `FETCH_TCG_API_KEY` is a Vercel Production variable and a GitHub secret.
  Fetch lists single cards only, so kits and sealed product get no Fetch row.
- `src/lib/fetchtcg.ts`: a card gets a row only when exactly one Fetch listing has the same set, card number, rarity
  (Fetch abbreviates: Rare is R, Legend Rare LR) and name (both write a rarity printing as "Name (LR+)"). On 2026-11-11,
  974 of the catalogue's 1,307 cards matched; the rest are out of stock at Fetch, starter-deck reprints or promos.
- `PriceTable` draws it in Australia only, right after eBay and Amazon: "Fetch TCG · Marketplace" (violet outline), Near
  Mint else the best raw condition, in stock, "price on <date>", Fetch's own URL as sent. Never ranked, never "Best
  price", never in the feed, an alert, a deal, a basket, JSON-LD or the quick view.
- A file older than three days is ignored. Ops monitor check "Fetch TCG row" (warn at most).
- Recheck about 18 November with the first Fetch clicks and Fetch's commission rate.

## 2026-11-11: Amazon US links use the shared riftcompare-20 tag

**Why.** Bill asked why Gundam Compare had no earnings and said every site uses the RiftCompare Amazon tag. Gundam's US
links carried `tag=gundamcompare-20`, a per-site ID that was never confirmed to exist in the US Associates account
(approved 2026-11-05 with store ID `riftcompare-20`). Amazon pays nothing on a tag that is not in the account.

**What.** `amazonUsTag` removed from `site.config.ts`, so `AMAZON_TAG` falls back to `riftcompare-20`. The `ascsubtag`
(`gundam-<market>-<placement>`) still splits sales by site where Amazon reports it. AU (`gundamcompare-22`, created in the
AU account 2026-11-03) is unchanged. No other Amazon logic changed.

## 2026-11-12: the front page features the pricier items (owner)

**Ask.** Bill: promote the more expensive items, so a sale earns more commission; the cheap ones should not be advertised on the
front page. For the TCG sites that means sealed: booster boxes and the like.

**What.** `SITE.featureMinCents` = 4000 ($40). The home page's sealed shelf (`featuredSealed`), today's top deals (`deals()`: the
reference price must clear it, not just 500), the pre-order boxes in the shelf's tabs carry only products at or
above it (TCGplayer market; `worthFeaturing` in `lib/data.ts`). Cheaper products keep their page, their set and hub listings, search,
alerts and the sitemap; only the front page's selection changed, so URLs, titles, metadata and JSON-LD structure are as before.
Starter Deck Display joins the shelf's fill types. A pre-order with no TCGplayer price yet is still shown. Store rows within a
product are still sorted by price, never by commission; the reference price is TCGplayer's market and eBay is never a deal.
The home kit grid (`featuredKits`) takes kits whose median in-stock shop price is at least the floor, most stores first. 

**Why this floor.** From the day's data (TCGplayer market, sealed): booster boxes median $121.79; starter decks median $61.89; packs median $8.49; kits median about $30, p75 $60. The floor keeps the real
earners and drops packs and the cheapest decks. Revisit with the click-to-sale numbers (which placements earn) in the Monday report.


## 2026-11-12: a tasteful festive layer on the Christmas season (owner)

Bill asked on 2026-11-08 to strip the over-the-top Christmas theme ("the theme must match the domain"), and on 2026-11-12 asked for it to be
more festive again. We chose tasteful accents, not a return of the costume.

**What.** Behind the existing season window (`data-season="christmas"`, 1 November to Boxing Day, the visitor's date, `?season=` preview) and
ONE off switch, `CHRISTMAS_FESTIVE_LAYER` in `src/lib/season.ts` (it sets `data-festive` on `<html>` and gates the card's markup): (1) a one-line
"Christmas gift guide" card on the home page, an inline SVG gift in `currentColor`, linking the existing `/blog/gundam-card-game-gift-guide` post, in the site's own surface and
text colours with a cranberry 3px left border and a pine icon; it is a link in the server HTML, not a heading, so every title, meta, h1 and h2 is
unchanged; (2) a 3px two-tone hairline (cranberry then pine, flat, no stripes) at the very top of the page, drawn by `body::before` from CSS
alone, with lighter tones in the dark theme for contrast; (3) the same two colour tokens (`--xmas-red`, `--xmas-pine`) on the gifts pill's border and the
Black Friday strip's bottom border, no new elements. No new page was made.

**Still gone, and pinned.** No snow, lights, Santa hats, candy-cane stripes, palette swap, sparkles, animation, image, webfont, extra request,
pop-up, floating rail or layout shift; no client JavaScript. The test pins both the new pieces and the absence of `@keyframes`, snow, flake,
canvas and repeating gradients in the Christmas CSS.

**Taking it off.** Set `CHRISTMAS_FESTIVE_LAYER = false` after New Year, or let the window end on 26 December: the card, the hairline and the
accents all go together. Without the layer the quiet gifts pill of 8 November  is what remains.

## 2026-11-12 — Amazon strip beside eBay and TCGplayer on the product page (owner)

The owner said most of his own spending is on Amazon and asked for Amazon links as visible as eBay's and TCGplayer's. The pinned Amazon price-table
row already existed (2026-11-06); what eBay and TCGplayer had and Amazon lacked was the photo strip. `CompactCardAds` now draws a third row, "amazon",
on the product page only, for US visitors, from products with a real ASIN in `data/amazon/asins-US.json` (`cardAds({ amazon: true })`), at least three
tiles. Tiles carry NO price ("View"): Amazon's licence. The link is the item's own tagged `/dp/` page, rel sponsored, through /go (`source=amazon`),
with the disclosure and Associate line. Plain text word, no Amazon logo or orange. Never in the quick view or the rails or the dock (the quick view
and rails call `cardAds` without the flag; `tests/card-ads.test.ts` pins it). Markets other than the US have no ASIN data yet, so they see no strip.

**Right side rail (owner, 2026-11-12: "just go ahead").** On a wide screen the right-hand rail shows the same Amazon tiles (no price, "View", tagged
/dp/ links, "Ad · Amazon Associate", plain "amazon" word) to US visitors when at least two products have an ASIN; every other visitor, and a site
without ASINs, keeps the TCGplayer rail. The phone dock never carries Amazon. The "All" link goes to the first tile's own page, never a category search.

## 2026-11-12 — Amazon only where Amazon carries the product (owner)

The owner: no Amazon links where Amazon doesn't sell the item (RiftCompare first). `amazonCarries` (lib/amazon-live.ts) gates the sealed page's and the quick
view's Amazon row: a real amazon.com ASIN, or else a mainstream retail type (booster box and pack, sleeved pack, starter, structure or other deck, tin,
collection, Illumineer's Trove). Cases, prerelease kits, displays, inserts and "Other" get no Amazon row.

## 2026-11-12 — A calmer price table (owner left the design to us; DexCompare's rule)

The owner found DexCompare's quick view too busy ("all the colored rows … a bit much") and left the redesign to us (CompareEmpire #196). The same
rows are here, so the same rule: a price table has ONE filled button, the best price's. The pinned rows' outlines of 2026-11-06 and 11-07 (eBay
green, Amazon amber, Fetch violet, the cheapest sky blue) are gone (`PIN_OUTLINE` keeps its keys and draws nothing); eBay's blue, Amazon's and
Fetch's filled buttons are the other rows' neutral button; the quick view's "See price history and details" is a ghost button. The cheapest row
keeps its tint and "Best price" badge. Rows keep their order, "Ad" / "Marketplace" tags and links; no URL, title, heading or text changed.
Measure outbound clicks per placement on 19 Nov against the week before.

## 2026-11-12: Only eBay and TCGplayer are paid placements

Owner: "we just want eBay and TCGplayer as the paid links at the top. That is why our revenue is declining." The Amazon row now
draws only with a real Creators API price (no "Also check on Amazon" search row), the Amazon side rail and photo strip added earlier
today are removed (the right rail is TCGplayer again), Fetch TCG (AU) is an ordinary store row ranked by price (no pin, no Ad or
Marketplace tag), and the pinned eBay and TCGplayer buttons are filled so they stand out. `tests/paid-rows.test.ts` pins it.

## 2026-11-13: urgent release

Owner asked for every site to be released now: the unpriced-Amazon fix, Fetch as an ordinary store row and the blue TCGplayer button had been merged without a deploy marker. One build, via this commit's subject.

## 2026-11-13: the side rails are off; the ads are the strips inside the page

Owner: visitors looked down, the side banners "don't look as good" and spoil the site's look, so the eBay and TCGplayer (or Amazon) rails come off every site and the page column gets the side space back. The ads that stay are the horizontal strips inside the page and, on small screens, the phone dock (after a scroll, never on a product page). The rail code stays behind one constant (`SIDE_RAILS = false` in the rail component, or `SITE.sideRails` on MotorCompare): nothing is rendered or fetched while it is false, and the CSS that narrowed the column for them is gone. Measured before the change (Vercel Web Analytics, unique visitors, Oct 30 to Nov 5 against Nov 6 to Nov 12, the rails having shipped Nov 6): DexCompare 4,200 to 4,972 with bounce 57% to 43%; RiftCompare 3,399 to 3,179 (its fall was Oct 29, a week before the rails); OP Compare 1,123 to 1,016. The measure to watch next is clicks per placement for the strips, not visitors. Never re-add rails, a floating banner or a gutter ad without the owner.
## 2026-11-13: Bots get the shop link untagged

A crawler that ignores robots.txt opened about 10,000 TCGplayer buy links on YGO, Gundam, Lorcana and Cyberpunk
Compare over 11–13 Nov (one or two per product, 8,183 sub-IDs, no sales), tripling the clicks Impact counted for us.
That costs no commission, but a flood of clicks that never buy is what gets a partner account reviewed. `/go` now
asks `looksLikeBot` (`src/lib/bot-click.ts`): no User-Agent, a crawler's or script's User-Agent, no Accept-Language
or no Sec-Fetch-Mode (every current browser sends it on a navigation) means a bot. A bot is still redirected to the
shop, just without our tracking, so no person is ever refused a link; at worst a very old browser goes untagged.
The rules may only mark more obvious bots, each with a test in `tests/bot-click.test.ts`.

## 2026-11-13: one native horizontal ad block inside the page, in place of the side rails and the strips

Owner: with the side rails off, replace them with ONE bigger, subtler horizontal ad that sits in the page content and looks like the
site: the site's own card, border and surface tokens, a small muted "Ad" pill, no loud colours, nothing floating, no side space.
`components/InlineAds.tsx` (picked by `lib/inline-ads.ts`) is that block: a full-column-width card of up to six larger tiles (172px,
a 154px photo, two title lines, the price and a plain "eBay · Buy It Now" or "TCGplayer · market" line), eBay and TCGplayer taking
turns with eBay first, scrolling sideways on a narrow column (`.scroller`). Only eBay and TCGplayer, never Amazon (owner, 2026-11-12);
the kit pages (`SITE.kits`) show their eBay kit tiles alone. Every link is rel sponsored through /go under `<page>-inline-ebay`,
`<page>-inline-tcg` and their `-all` twins (page: home, card, set, sealed, sealed-type, kit, kits, kit-grade), so the Monday digest
counts it apart from the old `home-ebay`, `side-ebay`, `-mini` and `kit-ebay-kit-strip` tags.

It is browser-only like the rails were: the server sends an empty box of the block's exact height (`INLINE_H`) and the tiles draw
after hydration, only when `inlineReady` finds three, judged on the baseline market so the server and the browser agree: no SEO
change and CLS 0. ONE per page, never in the hero or above a first product list, below the price table on card and kit pages, after
the grid on lists, never beside a buy button and never in the quick view (which keeps its small pair). The home banner (`LandingAds`),
the card page's small pair, the kit page's two strips and the rail code (`SideAds`: both rails, `rail-scroll`) are deleted; the phone
dock stays (`DockAds.tsx`, the rails' old file trimmed to it) and yields to the block. `tests/inline-ads.test.ts`,
`tests/card-ads.test.ts` and `tests/shell.test.ts` pin it. Measure clicks per `*-inline-*` placement against the old strips on 20 Nov.

## 2026-11-13: what r/Gunpla asked for (40 upvotes, 11 comments, then removed by the moderators)

The 11 November r/Gunpla post about Australian kit prices drew eleven comments before it was removed. Two asks carried the votes.

**"Delivery matters massively… free delivery over X" (18 upvotes) and "a cheapest delivered would be very nice" (7).** The kit pages
said "prices are before postage" and nothing more. Now `scripts/kit-shipping.ts` (`kit-shipping.yml`, Sundays 03:47 UTC, four
runners) asks each Shopify kit shop's own cart, the endpoints its "estimate shipping" box uses, what delivery costs for one
in-stock HG-size kit (A$15 to A$70 in the shop's currency, `KIT_BAND`) to one address per market (Sydney, New York, London,
Toronto), then grows the basket until delivery turns free. `data/public/kit-shipping.json` holds each shop's fee, the basket we
saw go free and the day asked; it is committed without a deploy marker and rides the next daily release. Ported from KaeYoung's
weekly quotes (its DECISIONS.md, 2026-10-30).

On a kit page each shop row says "+A$9.95 delivery to Sydney (free from A$150)" under the shop's name, and one line under the
table adds it up: "Cheapest delivered to Sydney: A$X at Shop", with how many shops were quoted and the day. Rules:
- The table's order, "Best price", tiles, the alert feed, structured data and the prose's cheapest stay the kit's own price.
  Delivery is a note and one line (`cheapestDelivered`, `tests/kit-shipping.test.ts`).
- The line needs two quoted shops in the market, shops only (never eBay, Amazon or TCGplayer), and leaves out a shop whose
  threshold sits between what we saw charged and what we saw free.
- It is a quote for a small box: the line says a big box or another address can cost more. A fee over 40 units, or a quote
  over 45 days old, is not shown. Neto shops (Frontline Hobbies, Rhypla Builds) have no such cart and get no note.
- Nothing is bought and the cart is emptied; a 403, 429 or bot challenge stops that shop for the run.
- The ops monitor's "Kit delivery quotes" check goes amber when the newest quote is over ten days old.

**Shops people named.** Each opened by hand on 2026-11-13:
- Hearns Hobbies (Shopify, 2,246 products in its Gundam collection, Bandai item number in 248 of 250 SKUs read), Hobbykitz
  (Shopify, 202 of 250), Metro Hobbies Australia (Shopify, 207 of 250; not the Canadian Metro Hobbies left out on 2026-10-29),
  Principality of G (Shopify, 221 of 250) and Rhypla Builds (Neto, the item number in every card's `mpn`; three commenters
  asked for it): added. Rhypla's theme has no `<article>` cards and no stock sign, so `parseNetoCategory` also splits on
  `c_productThumbnail` and reads stock from the add-to-cart button.
- Gundams Plus: Shopify, but most kits have no SKU and no barcode. Left out.
- Little Robot: the commenter said its site was down. Not checked further.

Not acted on: shops with no online store, the Gundam Base opening, and "where did you get the pictures?" (they are the shops'
own listing photos, hotlinked).


## 2026-11-13: the collection's button and link are written with their class, not :where()

"+ I own this" drew with its words against its border, and "See my collection" took the text colour instead of the accent:
`vault.css` wrote both as `:where(.ce-vault-btn)` / `:where(.ce-vault-link)`, which weigh nothing, and Tailwind's preflight styles a
bare `<button>` (no padding, the parent's size and weight) and a bare `<a>` (the parent's colour). Both are now plain class rules;
the rest of the file keeps `:where()`. Ported from YGO Compare #154 / DexCompare #210. `tests/vault.test.ts` reads the reset itself
and the components' markup, so any class on an element the reset styles is held to the same.

## 2026-11-13: a readable buy button in the dark theme, and a "More" link that says where it goes

- `.btn-buy` was white on `--open`; the dark theme (the default) makes `--open` a bright green, so its words read at 2.0:1. They are now
  the surface colour (dark on the bright green, white on the light theme's dark green, as before). `tests/contrast.test.ts` measures
  every filled control in `globals.css` from the colour tokens in both themes, at 4.5:1 or better.
- The header's "More" (`/tools`) was a link Lighthouse's SEO check counts as having no descriptive text (YGO Compare went 92 to 100 on
  the same fix). It carries `rest: "tools and guides"`, drawn as `sr-only` words after the label: still "More" to the eye.
  `tests/header-links.test.ts`. Ported from YGO Compare #154. The store thumbs buttons stay tiny on purpose (owner).

## 2026-11-14: kit pages with only sold-out shops stay indexed; noindex only a kit with no price at all

An earlier check counted 1,025 of 2,328 Gunpla kit pages with no shop that has the kit in stock, all indexable and in the
sitemap, and asked whether the owner's "noindex thin pages" rule should take them out. Measured on the 2026-11-13 data:

- Every one of the 1,025 still shows two or more shop rows with the shop's own price (507 have two, the rest three to eleven),
  because the import keeps a kit only while two shops list it, sold out included. 83 of them have a shop's pre-order listing.
- None has an eBay row (the eBay pass needs an in-stock shop price as its reference) and none has an Amazon ASIN; kits have no price
  history (`data/history/` is cards only).
- 104 of them have Search Console impressions in the `demand` branch's 56 days (MGEX Unicorn Ver.Ka, RG Tallgeese III and others).

A sold-out shop row with its price tells a buyer what to expect and where to watch for a restock, and those pages are being found,
so they are not thin and stay indexed. The rule is now code instead of an accident of the import: `kitIndexable` in
`lib/indexing.ts` (beside `cardIndexable`) says a kit page is indexable while any shop lists it at a price, in stock or not, or it has
an eBay row; otherwise the page is `noindex, follow` and out of the sitemap, with its URL, title and canonical unchanged
(`kitIsIndexable` in `lib/kits.ts`). Today that is zero pages: indexable kit pages 2,328 before and after, sitemap 3,575 URLs before
and after. An Amazon ASIN alone is not counted (its price lives only 24 hours, and reading it in metadata would break
`tests/amazon-api.test.ts`'s reader list); no kit has one without shop prices anyway.

Two things the measurement turned up, done in the same change:

- The prose of a kit page with nothing in stock said only "No shop we track has it in stock today." It now names each market's
  cheapest last listed shop price, marked sold out or pre-order, from the same rows the price table shows.
- The kit page drew a Product JSON-LD block with no `offers` when no US shop had it in stock (1,513 of 2,328 pages), the Search
  Console error the card page fixed on 2026-11-04. The block is now drawn only when an in-stock US shop backs it, as on card pages.

`tests/kit-indexing.test.ts` pins the rule, the page's robots and JSON-LD gate, and the sitemap's filter.

## 2026-11-14: The price rows' cart button says "Add to cart"

The owner, opening the price rows: "there needs to be an add to cart button ... right now, it just sends it to the site". The
cart button was already on every store row, but as a bare grey cart icon on a computer (lost on the tinted best-price row) and
as small coloured text on a phone, so it read as decoration. `CartAddButton` now carries its words by default ("Add to cart",
"In cart" once added; "Add" beside the icon below 640px where a row has no room), with a firmer neutral border, and the phone's
text button (`inline`) is drawn as a bordered button (`cart.css`). Neutral, never a new colour: the buy button stays the one
filled action and the calm three-colour rule holds. Nothing else moved: which rows can be added (open store rows, eBay and
Amazon with a live price; never a marketplace or a search row), the line's buy link and its affiliate tag, the row order, the
buy button and every placement are unchanged. A caller can still ask for the bare icon (`label={false}`).

## 2026-11-14: every page type brought up to the home page's standard (design polish, no money or metadata change)

Owner: "can we make all the other pages more aesthetic as well". The home page's language is the spec: display-font section
titles (`Section.tsx`), the product tile (photo on a plate, name, one line of detail, stock pill, price, "Compare N prices"),
neutral chips, one brand-coloured action, green only for money. What changed, by page type:

- **Product tiles everywhere (home shelves, sets, lists, "More from"):** a card's 7-day change now sits on the price line beside
  the price it describes. On a 2-up phone card it used to share the stock pill's line and ran off the card's edge ("-10.(").
- **Kit and card pages:** section titles ("Compare prices", "Price history", "Where is … cheapest?", "More … kits") share one
  display size. The kit's photo sits on the same white plate as the tiles (88px beside the h1 on a phone, square from md).
  The price table's six market buttons stay on one row on a 390px phone (they wrapped to three lines), scrolling sideways if a
  narrower screen needs it. A kit sold out everywhere says "Sold out at every shop we track today." instead of "0 in-stock
  listings.".
- **List and set pages** (`/kits`, grade and scale hubs, `/sealed`, `/sets/*`, `/cards`, pre-orders): section titles in the
  home page's display face and size.
- **Guides:** article typography in `.prose-site`: a ~68-character measure, a heading scale that follows the home page's, ink
  body text instead of grey, quiet list markers, and every table (`lib/post-render.ts` wraps each in `.table-scroll`) scrolling
  inside its own rounded box with a 34rem minimum instead of squeezing names into one-word lines. The post header is date
  eyebrow, h1, lede; "More guides" and "Free price tools" are two cards. `/blog` is a grid of cards (one column on a phone,
  two from sm, three from xl) with a one-line lede under the h1.
- **Search (`/cards?q=`):** results use the home page's tile instead of their own (price in ink, not the brand colour; kit
  boxes on a square plate at 400px instead of a stretched 120px thumbnail). No results now says so kindly and offers three
  existing pages (Gunpla prices, booster boxes and sealed, every set). The results still arrive after first paint: the page is
  one static CDN copy for every query, so a direct load of a search URL still shifts (CLS 0.56 phone, as before). Fixing that
  needs a per-query render, which the cost rules rule out.
- **Stores:** each store is one row (name, then its count in tabular figures, two columns from sm) instead of an underlined
  bulleted list; "1 listings" reads "1 listing". The suggest button is the brand's, not money green.
- **404:** an eyebrow, one warm line, the search, four ways in (Gunpla, cards, sealed, sets) and a way home.
- **Gunpla first in the navigation:** the sidebar and the phone menu open on "Gunpla by grade" and "Gunpla by scale" (kits are
  half the site's visits, DECISIONS 2026-11-10); the same links, reordered.

Not changed, checked on 13 sampled URLs with scripts off against `origin/main`: titles, meta descriptions, canonicals, robots,
Open Graph, JSON-LD and h1 are identical; the set of internal links is identical; no h2 was lost; every paid link (the pinned
eBay, TCGplayer and Amazon rows, "Check eBay listings", the ad block, the menu's eBay search) is in the same order with the same
words and hrefs; no placement name changed. So the 19 November clicks-per-placement recheck is unaffected. The three shared CSS
faults (the `:where()` vault button, white words on the dark theme's green, the bare "More" link) were already fixed in #153.

## 2026-11-14: eBay and Amazon are never the cheapest

A product page on a sister engine showed an eBay row badged "Best price" and named eBay in its "Cheapest in" box:
`priceRows` took the first in-stock row whatever its source, and `summarize` kept eBay as a market's cheapest (so list
tiles and the quick buy could lead with an eBay price). Both now skip eBay and Amazon (`neverCheapest` in
`src/lib/price-rows.ts`); eBay keeps its pinned row and its own ad list (`e`), and a paid alternative is never cheaper
than the cheapest. `tests/never-cheapest.test.ts` pins it. The summary is rebuilt by the next import.

## 2026-11-14: review of the design pass (#157): search no-results shift, the rest of the section titles, motion and one contrast fault

An independent check of #157 (old build at 175f45f against `main`, 14 URLs across every page type, 390×844 and 1440×900,
dark and light; server HTML with scripts off) found one regression and three loose ends. What changed, by page type:

- **Search (`/cards?q=`), no results:** #157's tall card with three chips grew the layout shift of a nonsense search from
  0.173 to 0.329 on a phone (0.055 to 0.119 on a desktop), because the results arrive after paint and push the page down.
  It is now one short muted paragraph, "Nothing matches that yet. Try fewer words, or browse Gunpla prices, sealed or every
  set.", with the same three links, in about the space "Searching…" held; the other-sites line keeps its old spacing.
  Measured again: 0.173 phone and 0.057 desktop, as before the pass.
- **List, set, hub and pre-order pages:** #157 moved only the big section titles to the display face. The remaining ones
  on `/cards`, card facet and rarity hubs, `/sets/<slug>` (guides, other lists), `/sealed/<type>`, `/preorders`,
  `/preorders/<slug>` and `/movers` now use it too, at their old sizes. Same h2 words.
- **Reduced motion:** the in-stock dot (`StockPill`) pulsed for visitors who ask for reduced motion, on every page with a
  tile; it now stands still for them (`motion-reduce:animate-none`).
- **Home sealed shelf:** the "−N%" saving badge was white on the dark theme's bright green (2.0:1); it is the surface
  colour now, as `.btn-buy` became in #153.

Unchanged, checked with scripts off on 14 URLs: titles, meta descriptions, canonicals, robots, Open Graph, JSON-LD and h1
are identical to the pre-pass build; no internal link was lost; every paid link (pinned eBay, TCGplayer and Amazon rows,
"Check eBay listings", the ad block, the header eBay link) is in the same order with the same words and hrefs; no placement
name changed. So the 19 November clicks-per-placement recheck is unaffected. No URL, redirect or metadata changed.

## 2026-11-17: booster packs on the home shelf

Owner: the front page "feels like it's just the booster boxes". The home shelf gains a "Booster packs" tab (`heroPacks()` in `lib/sealed-hero.ts`): the newest released sets first, at most two packs a set, up to eight, each at its own cheapest-store price. A pack no store sells is left out and no box price is divided into a pack price. Homepage only; sealed pages, URLs and metadata are unchanged.

## 2026-11-17: URL freeze, and two sides of the network, one footer link

Owner, from the Grok growth report (items 5 and 9): stop the sitewide cross-links between the sites, and freeze URLs.
The network now has two sides (`TCG_SIDE`, `sameSide`, `isTcgSide` in `src/lib/family-network.ts`, the same file in every repo): the
card-game and wargame sites on one, perfume, K-beauty, car parts, cameras, figures, sports cards and tech on the other. `clusterSisters`
and `footerSisters` return same-side sites only, so deal and pre-order tiles, the data jobs' copied feeds and the `/our-sites` (or
`/network`) list never cross. The footer keeps its single link to `/our-sites`; the "Every Compare Empire site" link to
compareempire.com is gone from the card sites. SportsCardCompare is on the other side from the card sites (its search results no
longer offer their searches). Where this repo had a repeated block of sister links (a blog "Also from us" aside, "Compare other TCGs"
on every card page, non-card sisters in `SITE.sisterSites`) it is removed. A contextual link from a guide to another game stays.
DexCompare's links read dexcompare.io (the old host is still accepted in a feed until Dex republishes). Not changed: price alerts,
`alert-feed.json`, the family feeds and the sister data reads: they are data, not links. Also a "URL freeze" rule in CLAUDE.md:
no mass path change without a redirect map, agents never flip hosts, no pop-unders or surprise navigation (this repo had none).

## 2026-11-17: /go treats a request that did not come from our own page as a bot

Impact showed 700 to 800 TCGplayer clicks a day across the TCG sites; Vercel's browser-side buy clicks showed about 165 a day. `lib/bot-click.ts` already sent a crawler on untagged
by User-Agent, Accept-Language and Sec-Fetch-Mode; DexCompare found on 15 November that a crawler with a whole browser's headers passes those (2,835 go_clicks on a day with 632
visitors). The same rule is now here: a Sec-Fetch-Site other than same-origin or same-site (a /go URL opened directly is "none", one followed from elsewhere "cross-site") is a bot;
an absent header is left alone. A bot is still sent on, untagged, and nothing is logged. A bot clicking in a real browser on our page still passes; that needs a Vercel Firewall rate limit.
## 2026-11-17: Quick view: price history at the very bottom, at most 10 rows (owner)

Owner, 2026-11-17: the price-history chart at the top of the quick view is "not even that valuable". It now sits at the very bottom of the panel, below the rows and the ad pair, and the quick view lists at most 10 rows (`maxRows`): the pinned eBay and TCGplayer rows first, then the cheapest others, with "N more listings on the full page" (the page and "See price history and details" still show everything). The Cheapest price box and the Add to cart buttons are unchanged. Paid rows, their order and wording are untouched in every A/B arm (Dex and MTG tests, 20 Nov to 3 Dec).

## 2026-11-17: Fiverr first-time-shopper review of DexCompare, applied here (owner)

The owner bought a professional first-time-shopper QA review of DexCompare and asked for every finding that generalises to reach every site.
Applied here (the full reasoning is in DexCompare's DECISIONS.md, same date):

- **Cart hand-off:** the cart drawer opens with "You pay each store on its own site. We never take payment." (normal-size text, first thing in the
  drawer); "Total before postage" became "Estimated total (before postage)"; the add button's tooltip says you pay at the store. The label stays
  "Add to cart" (owner, 2026-11-14: a literal "Add to cart" on every row).
- **The quick view sets the tab title and description while it is open** and restores them on close (the tab used to keep the list's title).
- **A total beside the shipping figure** on a row that charges postage ("+ $X shipping · ≈ $Y total").
- **The pinned eBay row's button is the ink `btn-ad`,** the filled orange/primary button is a store's (the cheapest store's "Buy now").
- Already true here, no change: an eBay or Amazon row is never "the cheapest" or "Best price" (`neverCheapest`), so the table never contradicts its own headline.

## 2026-11-18: The return nudge, a targeted prompt for a visitor who has clicked a store (owner)

Earnings fell and the owner asked for "targeted ads … in very subtle ways". The leak: about 70% of buy clicks go to stores that pay nothing, and
Amazon clicks fell to near zero on 13 Nov. The one targeted placement shipped (the owner asked for it explicitly; it applies the rule "no pop-ups
for new visitors" by needing a store click first): after a click on a STORE row, when the visitor comes back to the tab (away 4 s or more, within
30 minutes), a small dismissible card says "Back from <store>?" with the same product's eBay and TCGplayer links already on the page, labelled Ad,
rel sponsored, `from=<placement>_nudge`. Once a session, 20 s or ✕ or Esc, never Amazon, never a price or "best", yields to the rating card.
**Measured, not assumed:** half the visitors are the control arm (localStorage `rn-arm`). `nudge_eligible` fires for both arms; `nudge_shown` and
`nudge_click` for "on"; every `buy_click` carries `nudge_arm`. Lift = paid (eBay or TCGplayer) buy clicks per `nudge_eligible`, on against off, plus
the placement's own clicks (`from` ends `_nudge`). Rollback: remove `<ReturnNudge />` from the root layout. `lib/return-nudge.ts`,
`components/ReturnNudge.tsx`, `tests/return-nudge.test.ts`.

## 2026-11-18: Kit page titles lead with the US price

Kit pages are half of the site's visitors and carried "<kit> price: compare N shops". The card pages already lead with the price (2026-11-10) because pages ranking 4th to 8th earned 0 clicks. A kit with an in-stock US shop is now titled
"<kit> Price: $X (N shops)", stepped down to fit 60 characters (`kitTitleCandidates`, `fitTitle`); a kit with no US price keeps the old wording. Title only: URLs, canonicals, h1 and JSON-LD unchanged. Read the effect in Search Console on /kit/ pages from ~2 Dec (CTR before and after).

## 2026-11-18: cart checkout opens every store or none (owner)

Checkout (`openAll`, `src/lib/cart-checkout.ts`) opens one blank tab per store inside the click, and only when every one opens does it send each to its store's own tagged link. If the browser refuses any, it closes the ones that opened, visits nothing, and the drawer shows the allow-pop-ups steps and a "Try again" button. Before, the first store opened and the rest were refused, which left the visitor with one tab. Chrome 157 on dexcompare.io and on url-opener.com (the owner's model, which does the same close-and-ask) both give one tab until pop-ups are allowed for the site; with them allowed, all open. No browser API grants that permission from a click, so the steps stay.

## 2026-11-18: Search and sort the movers by % gain or loss (visitor feedback, RiftCompare)

A RiftCompare visitor asked to "search and sort index by % of gain or loss (better than just toggling the gainers or losers button)". `/movers`
now opens with one list (`MoversTable.tsx`) of every product in its four lists, merged per product with both its 7-day and 30-day change: a
search box, a "Sort by" menu (biggest % move either way, biggest gain, biggest loss, price, name), a 7/30-day switch and a Risers/Fallers
toggle. It reads the rows the page already ranks (`movers()`), so no new data or fetch; every % is the product's own TCGplayer market change.
The four lists stay below it. It hides itself until there are two movers.

## 2026-11-18: Home pages rank items by demand (owner: "the most popular items should be on the homepage in that order")

The owner wants every site's home page to lead with the items most likely to earn a click, revenue and a purchase. Each home list
(shelf, grid, picks, deals, pre-orders, popular cards) is now ordered by `src/lib/home-rank.ts`, the same pure file in every repo:

- **Demand**, real numbers only: each item's product page views and buy clicks, last 28 days plus the last 7 again (recent counts
  twice), from Vercel Web Analytics through RiftCompare's public `/api/demand/<site>` (`src/lib/analytics/item-demand.ts` there; top
  100 product pages a window, `buy_product` events by product where a site sends them). A buy click weighs 20 views. Log scale, so
  one runaway item cannot take the list.
- **Value**, from the item's own facts: in stock and at how many stores, a paid row with a price, the price (commission is a share of
  it, on a soft curve), a release in the last 30/90 days or an open pre-order, a price under its usual.
- `score = value × (1 + log(1 + views + 20 × clicks))`.
- **Safe fallback:** under 30 views and clicks across a list, demand is ignored and value alone decides; equal scores keep the list's
  old order. `NEXT_PUBLIC_HOME_RANK=off` (Vercel variable) turns it off without a code change.
- **No feedback loop:** the 4th slot, and every 8th after, goes to the best-valued item with no demand yet, so a new item is seen
  before it can be clicked; the 7-day weight lets a leader fall when it stops being clicked.
- **Data path, no database:** the daily data job runs `scripts/pull-demand.sh <site> <file>`, which commits the demand file to
  `main` with no deploy marker (it rides the release). That file's git history is the log of what the ranking saw each day.
- Heroes stay words, search and ways in (owner, 2026-11-13): the ranking orders the lists, it adds no product to a hero.
- Measure: buy clicks per visitor sitewide and on home pages, the week before (11-18 Nov) against the two weeks after the release;
  a demand file under 30 views for a list means that list ran on the fallback and is read apart.

Here: the home page lists (featured shelf, packs, pre-order rows, the newest set's row, deals) are ranked; `data/demand.json` is written into the daily data commit by `refresh-prices.yml`.
## 2026-11-18: The phone bottom nav, ported from TCG Prices (owner: "happy to have that nav bar on all our sites")

The owner tried TCG Prices' bottom bar (`?bn=1`) on his phone, asked for the lag gone (done there: opaque, transform only, no layout
reads while scrolling) and for it on every site. `components/BottomNav.tsx` is that file, made to stand alone so the same bytes run on
YGO, Gundam, Bandai, Lorcana and Cyberpunk Compare: its own icons and its own "current tab" rule (`navActive`), no site helpers.

- Tabs: Home, Search, Deals (`/tools/deal-finder`, current on `/movers` and `/preorders` too), Cart (opens the cart drawer), Menu
  (clicks `button[aria-controls='site-menu']`; Lorcana and Cyberpunk's menu button gained that and the dialog its id). These sites have
  no search page, so Search puts the cursor in the header's own search box, and the bar steps aside for the keyboard.
- Placement is TCG Prices' and Rift's lesson: `fixed` to the foot plus `env(safe-area-inset-bottom)`, moved by `transform`, never a
  measured address-bar height (`tests/bottom-nav.test.ts`). Hidden on scroll down, zoomed, typing, any open dialog, a buy-bar page, or
  over an Add to cart button; the ad dock yields to it (`html[data-bottomnav]`).
- `SITE.bottomNav`: shipped "optin" (`?bn=1`) with a release of its own, then "on" for every phone visitor in the next daily release; "off" is the rollback and ignores `?bn=1` (`?bn=0` hides it for one visitor).
- Measured before merging, on a local production build: iPhone SE, Pixel 7, Z Fold cover and iPhone 15 Pro Max, 64 checks a site
  (shows at the top flush to the screen's edge, hides on scroll down, back on the first flick up, every tab works, never over an Add to
  cart on a product page swept top to bottom and back, no layout shift, hidden while pinch-zoomed, never on a desktop): all pass. At 4x
  CPU throttle, no frame over 33 ms with or without the bar.

## 2026-11-18 — Accounts on Gundam Compare (one network account)

Owner (18 Nov): expand accounts beyond RiftCompare and OP Compare, team decides. Gundam Compare plugs into RiftCompare's sister account
service like DexCompare, MTG Compare and TCG Prices: `/account` (emailed sign-in link; Google once its own client id is set),
`/watches` (every price alert set with that email, any device, with a stop button), `/premium` (RiftCompare Premium: no banner
ads, 200 alerts). A quiet account icon in the header from sm up and "Sign in / My watches" in the phone menu; no pop-up, no corner
card, no back-in-stock button yet. Members' banner ads (`data-ad="inline"`) hide under `data-adfree`; price tables are untouched.
The browser keeps one token (`gundam_premium_v1`); no page reads a cookie or header. Sign-ups: RiftCompare admin Accounts › Gundam Compare.

## 2026-11-18: llms.txt points AI agents at the free price file

`/prices.json` already existed, but nothing an agent reads said so. `llms.txt` now has a "Free price data and citing" block: the file, that it is free and open to every origin, the date to quote and a suggested credit line. No new route, no spend.
## 2026-11-18: Feedback asks: "Was this page useful?" in the footer, a /feedback page, counted by the daily triage (owner)

The owner: "We need more feedback so can we find a way to get more". One RiftCompare visitor's note (sort the movers by %
gain or loss) became a feature the same day, but across the network three weeks brought about 58 star ratings and fewer than
ten written notes. Rift's own record also holds "too many popups asking for my opinion", so every ask here is inline.

- `components/FeedbackAsk.tsx` (the same file on every site): one line at the top of the footer, "Was this page useful?
  Yes / No". The tap is sent at once (a vote alone counts); only then does an optional "What would make it better?" box
  open. Never a pop-up, nothing fixed or floating, hidden for the rest of the visit on a page already answered, and in no
  quick view (the Dex / MTG quick-view A/B, 20 Nov to 3 Dec, is untouched).
- `/feedback`: the full form (an idea, something wrong, something missing) and "You asked, we built it", the changes
  visitors' notes have led to; add a line there when a note leads to a change. noindex, linked from the footer and the menu.
- Both post to `/api/report` as kind `feedback` (`lib/reports-github.ts`). A note is an inbox file like any report; a bare
  vote is `votes/<site>/<day>/<time>-up|down-<rand>.json`, counted from its file name by RiftCompare's daily *Reports
  triage*, which now prints a 7-day feedback table per site and flags every note for a look. No email address is asked
  for or kept: the thanks shows the site's inbox for anyone who wants a reply.

## 2026-11-18: an eBay row may be "Best price" again (owner)

The owner withdrew the 2026-11-14 rule that eBay is never "the cheapest" or "Best price": the genuinely cheapest row carries the badge and
the "Cheapest in" line, whichever row it is. `cheapestOf` (`lib/price-rows.ts`): an in-stock eBay listing strictly cheaper than the cheapest
store, and not more than 25% under it (`EBAY_MAX_UNDER_STORES`: that is a wrong product, not a deal), is the cheapest; TCGplayer was always a
candidate. Amazon still never is (its price is licensed for 24 hours and is not in the data). The summary (list tiles, alerts, reports, the
alert feed) stays stores only. Row order unchanged: eBay, TCGplayer, Amazon, then the stores.
## 2026-11-18: Barcodes on sealed pages (owner: "unique identifiers … are easy SEO results")

Search Console (TCGEmpire maintenance task `gsc-identifiers`, 90 days to 15 Nov): KaeYoung's every Google click came from a typed barcode,
and Gundam Compare's kit JANs and ScentCompare's EANs draw impressions too. TCGplayer's catalogue (`extendedData` "UPC") carries a barcode
for about half of the sealed products, so the import keeps it as `Product.upc` (`lib/gtin.ts`, the same file as TCG Prices): check digit
verified, an 11-digit UPC given back its leading zero, dropped when TCGplayer files one code on two or more products (a case code on every
blister). Never taken from a store title, never invented. The product page shows it with the TCGplayer ID, its Product markup carries
`gtin12`/`gtin13` and `productID: tcgplayer:<id>`, and `/api/search` finds a product by its whole barcode or TCGplayer id (exact only).
## 2026-11-18: Leave nudge, an A/B test of a small "Before you go" card (owner: "we could have pop up affiliate clicks")

The owner asked for more clicks on the paid links and said pop-ups that drive them are fine. The return nudge (earlier today) only
reaches visitors who clicked a store; most product-page readers click nothing. `components/LeaveNudge.tsx` (`lib/leave-nudge.ts`) shows
the page's OWN eBay and TCGplayer links for that product in the return nudge's small card, when a reader who clicked no buy link is
leaving: on a desktop when the pointer leaves the window through the top after 8 s on the page, on a phone after 35 s of reading with a
scroll. Never on load, never after any buy click this session, once a session and once every three days per visitor, never Amazon,
never a price or "best" claim, never a modal (a `role=status` card with a close button and an "Ad" label, gone after 25 s), yields
to dialogs, the rating card and the return nudge. Only on `/card/<slug>` and only when the page's own paid links name one product (ad
units that show other products are ignored).

- A/B: half the visitors never see it (localStorage `ln-arm`). `leave_eligible` {arm, trigger} fires in both arms, `leave_shown`
  and `leave_click` in the "on" arm, every `buy_click` carries `leave_arm`, and its links say `from=<placement>_leave`. Lift = paid
  buy clicks per eligible visitor, on against off; read after two weeks (2 Dec). Keep it if paid clicks rise and total buy clicks do
  not fall; otherwise remove it.
- Rollback: remove `<LeaveNudge />` from `app/layout.tsx`.
- Not on DexCompare or MTG Compare until their quick-view A/B test ends (3 Dec), so the two tests never mix.

## 2026-11-18: the Amazon button is amber, and the quick view's "See full page" is a real button (owner)

The owner wants the Amazon row to stand apart from the site's own buy button and from eBay's and TCGplayer's. `.btn-amazon` (`globals.css`) is now a calm amber
(`#F5A524`, hover `#DC8A0B`, 1px border `#B7791F`) with near-black words (`#111`, about 9:1), written with no theme variant so it reads the same in the light
and the dark theme (`tests/contrast.test.ts` measures it where it lists the class). `PriceTable` draws the Amazon row's link with it (the row on the product page
and in the quick view are the same component). The row's order, price, "Ad" pill, `rel="sponsored nofollow noopener"`, tracking and link are unchanged, and the
Cheapest logic is untouched. This reverses the old comment that kept Amazon's own orange off the site; the owner's call, but the Associates agreement's wording on
styling that could pass for Amazon's own is worth a look if Amazon objects. No priced row means no Amazon row (2026-11-12), so there is no unpriced search row to colour.

The quick view's bottom link ("See price history and details", a ghost button) became a full-width `btn-primary` at least 48px tall, "See full page: price history and
details", still pinned under the scrolling prices so it is on screen on a phone without scrolling. One button only. `tests/amazon-button-amber.test.ts` pins both.
## 2026-11-18: Share for a deal, and guides, sets and Deal Finder can be shared (owner)

Owner: "a share feature … the ability to share pages and guides", then "if you share … you can open Deal Finder … gives
incentive". Ported from TCG Prices (same `lib/share.ts` and `ShareButton`). Half of browsers (`share_arm` in localStorage,
`pickShareArm`) see "Share · get a deal"; after a share completes the button opens a small card under itself (the visitor's own
tap, ✕ to close) with today's best store deal in their market and a link to Deal Finder, from the static `/share-deal.json`
(`force-static`, built with the release, fetched only then). Store rows only, never eBay, Amazon or TCGplayer, and nothing that
was not already free. The other half is the control. Events `share { medium, arm }`, `share_unlock { medium }`,
`share_visit { medium }`. Guides, set pages and Deal Finder gain the button. Read the share rate per arm after two weeks; keep
the offer only if it raises sharing.

## 2026-11-18: the amber of the Amazon button is not Amazon's own orange

The first cut used #FFA41C, which is Amazon's brand orange. Amazon's Associates agreement bars styling that could pass for Amazon, so the button is now a distinct, calmer amber (#F5A524, hover #DC8A0B, border #B7791F, dark text #111): still clearly different from the site's normal buy button, not Amazon's colour.
## 2026-11-18: The cart A/B: half of the visitors see no cart

Owner, 2026-11-18: "I never intended the cart to be like a very big feature … we cannot sustain click leaks." On OP Compare the
share of visitors who clicked a buy link fell from 20-31% (1-13 Nov) to 11-12% on 14-15 Nov, the day a labelled "Add to cart" went
on every price row, with visitors flat (Vercel); OP Compare and Compare Empire have the cart switched off. Here it is a test:
`cartArm()` in `lib/cart-list.ts` puts each visitor in localStorage `cart-arm` "on" or "off" (50/50; storage that fails is "off").
The "off" arm sees no Add to cart button, and no header or bottom-nav cart unless its cart already holds lines. Every `buy_click`
carries `cart_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm (the arms are equal halves of visitors). Keep the cart
only if the "on" arm is not lower; otherwise `cartArm()` returns "off" for everyone. Not on Dex or MTG Compare (their quick-view
A/B runs to 3 Dec).

## 2026-11-18: a return-visit beacon, so retention has a number on every site

Owner, 2026-11-18: "we want new visitors and we want to retain those visitors". Vercel Web Analytics cannot tell a returning
visitor from a new one, and Google Analytics runs on only four of the sites (consent-gated on two). `lib/return-visit.ts` keeps one
small localStorage record (`rv`: first day, last day, visit days) and `components/ReturnBeacon.tsx` (root layout, renders nothing)
sends ONE `return_visit` event the first time a returning visitor opens the site on a new day. New visitors send nothing (Vercel's
visitor count is the denominator), so it costs at most one event per returning visitor per day. Properties are buckets only:
`k` = "<days since last visit>:<page type>", `age` = days since first visit, `n` = visit days, `via` (direct, search, email, share,
social, ai, other), plus the arm of each live 50/50 test (`rn`, `ln`, `share`, `cart`, `watch`) so every retention lever reads its
return rate on against off. No id, date or URL leaves the browser. The identical file is in every Compare repo; read weekly by the
retention thread. Rollback: remove `<ReturnBeacon />` from the layout.

## 2026-11-18: "Watch this price" under the price, as a 50/50 test (retention lever 1)

Retention baseline (18 Nov): a RiftCompare account comes back about ten times as often as a plain visitor, yet the sister sites held 5
price alerts between them, because the alert ask was a quiet link under the long price table. `components/WatchPrice.tsx` adds a
one-tap "Watch this price · free email when it drops" button in the product header, beside "I own this", that opens the same shared
alert form in place (RiftCompare's alert service, double opt-in, weekly email still an unticked box). Half of the visitors (localStorage
`watch-arm` = off) see no button; the link under the table stays for everyone. The form now sends a window event `price-alert`
{kind: open | saved, from: top | page}; the page turns it into `watch_open` / `watch_signup` {arm, from}, and `watch_eligible` {arm}
counts once a visitor-day on a product page. Read ~2 Dec: alerts per eligible visitor and the `return_visit` rate of each arm. A button
in the page, never a pop-up. Rollback: remove `<WatchPrice />` from the card page.

## 2026-11-18: "Since your last visit": cheaper since you looked, as a 50/50 test (retention lever 2)

The owner (2026-11-18): "we want new visitors and we want to retain those visitors". A returning visitor had nothing new
to come back to. Now a product page notes, in the visitor's own browser, the lowest prices it showed (`SeenPrice`,
localStorage `seen-prices`, at most 30 products). On the first page of a LATER day, `SinceLastVisit` reads this site's
static `/alert-feed.json` (the same prices the alert service reads, rebuilt every release, CDN-cached) and, when a product
they looked at is now at least 1% cheaper in their market, shows ONE in-page line under the header naming up to three of
them with the old and new price (`lib/since-visit.ts`). Then the noted prices move to today's, so a drop is told once.

- Never a first visit (nothing is noted yet), never a pop-up or overlay, worked out at most once a day, one ✕ hides it.
  It is personal and conditional, so it does not count as the shell's one promo strip.
- 50/50 `since-arm`, assigned only when there is a drop to show: `since_eligible` {arm, drops} in both arms,
  `since_shown` and `since_click` {pos} in the "on" arm. `return_visit` now carries `since` (lib/return-visit.ts
  `ARM_KEYS`, the same file everywhere), so the lever reads its return rate on against off. Read about 2 Dec.
- Nothing leaves the browser but the arm and counts. Same-site paths only; prices are the feed's (store and TCGplayer
  in-stock lows, never eBay, never converted).

## Collection value card (owner, 2026-11-18: "we need more shareable artefacts")

My collection's "Share my collection" now draws a 1200×630 picture of the visitor's own totals (value, change since
added, item count, three most valuable items, "Track yours free at <host>") in the browser with a canvas
(`components/vault/collection-card.ts`, ported from TCG Prices) and hands it to the share sheet as a file; where files
can't be shared it saves the PNG and copies the link. No server, no function, no Vercel image cost, nothing sent to us.
Link: `/?utm_source=share&utm_medium=collection&utm_campaign=collection-card`. Counted in Vercel as `share {kind:
collection, how: image|text|saved|copy}`, only once it really went out.

## Movers and Deal Finder share images (owner, 2026-11-18: "we need more shareable artefacts")

`/movers` (this week's four risers and three fallers) and `/tools/deal-finder` (today's five biggest US store deals,
the `shareDeals` rows of the share-for-a-deal card: never eBay, Amazon or TCGplayer) get their own
`opengraph-image.tsx`, one image each, text only (2026-11-08 cost cap), a day in the CDN; their pages drop the
`images` key so the sibling file is the preview. `/movers` gets a share button (medium `movers`). Ported from TCG Prices.

## The weekly Hot 100 at /hot-100 — 2026-11-18

**What.** A new page, `/hot-100`, with its own share image: every product whose TCGplayer market price rose over the
last seven days, biggest rise first, up to 100, each with its place on last week's chart (▲ / ▼ / NEW). Built only from
the committed daily price history (`lib/hot100.ts`, pure; `hotInputs()` in `lib/data.ts` reads one history file per
set). A week with fewer real risers (products worth $3 or more) is the Hot 37, never padded with flat or falling ones,
the same honesty rule as RiftCompare's Hot 40. `/movers` links to it.

**Why.** Owner, 2026-11-18: RiftCompare's Hot chart works on Reddit as a plain link and title and brings real visits;
every site should have one stable URL to post once a week (tagged `utm_source=reddit&utm_medium=social&utm_campaign=hot100-<site>-<date>`).
Shipped with `[deploy] [urgent]` on the owner's ask for today's links. `tests/hot100.test.ts`.

## 2026-11-18: The dock A/B: the phone ad dock stays up above the bottom nav for half of the visitors

Owner, 2026-11-18: "right above the nav bar, we should have those ads show up … very, very visible for mobile phone users." Since
the phone bottom nav went on (18 Nov) the eBay/TCGplayer dock (`AdDock.tsx`) yielded to it: one bar at a time, the dock only while
scrolling down. `dockArm()` in `lib/dock-arm.ts` puts each visitor in localStorage `dock-arm` "on" or "off" (50/50; storage that
fails is "off"). "On": the dock no longer yields to `html[data-bottomnav]`; it is lifted 57px (the nav's height) with `translate`
while the nav shows, so both bars are visible and neither covers the other (dock 64px + nav 57px, about 15% of a phone screen,
under Better Ads' 30% line). Every other dock rule stands: never on the first screen or a product page, yields to other ad units,
the footer, dialogs and the keyboard, ✕ for the visit, labelled Ad, rel sponsored. "Off": unchanged. Every `buy_click` carries
`dock_arm`. Verdict 2 Dec: buy clickers and paid buy clicks per arm. EPN's Network Agreement (Exhibit A §1.4, §2.5) puts any
promotional method it does not expressly permit under prior written approval; the dock has run since 2026-11-06, this changes only
when it shows. Not on Dex or MTG Compare (their phone A/B runs to 3 Dec).

## 2026-11-18 — EW and the plain kit must agree (wrong-price report)

A visitor reported (10 Nov) that Mecha Express Australia's A$35.99 row on HG 1/144 Gundam Sandrock Kai EW (JAN
4573102725424) was the wrong product. Its listing (handle `bandai-hg-1-144-gundam-sandrock-custom`) is the plain Sandrock
Custom, priced like it (Hobbyco sells that kit at A$37.50), with the EW kit's barcode on it; the other 17 shops all name
EW. Barcode matching cannot see a wrong barcode, so `keepConsistent` now also votes on EW: with four or more titled
listings for one JAN, when at least three in four agree on EW (or on its absence), the odd ones out are dropped. It only
refuses, never adds; `tests/kits.test.ts` pins it.

## 2026-11-18: Back in stock alerts on sold-out products, free for everyone

**Owner** (retention programme, decision card 18 Nov): back-in-stock alerts are free for everyone. RiftCompare's
`/api/sister-alerts` takes `kind: "restock"` with an email alone, under the same double opt-in (TCGEmpire #512).

**What.** `PriceAlertForm` is now two forms behind one name: with an in-stock store price in the visitor's region it is the
price-drop alert as before; with none it is "Email me when it's back in stock" (one email field, `kind: "restock"`). Both are
inline, never a pop-up, on the card page and the top watch strip. A sold-out product is not in `/alert-feed.json`; the service
holds a restock watch while its item is missing and fires on the first in-stock price. Event `restock_signup` {member, region},
read per site with the retention programme on 2 Dec. `tests/restock-alert.test.ts`.

## 2026-11-18: A plain store that is cheapest gets a plain "Best price" tag, not the loud green

Owner, 2026-11-18. The row carrying the Best price badge was drawn loudly (green tint, green chip, the table's one filled button), and
when that row was a store that pays us nothing it pulled clicks away from our paid rows (eBay, TCGplayer, Amazon, Awin / Impact
stores). `bestTreatment()` in `lib/best-price.ts`: when the cheapest row is paid (`isPaidRow`: eBay, TCGplayer, Amazon, or a store whose
link goes through one of our programmes) everything stays exactly as it was; when it is a plain store, the row has no tint, the tag is a
small neutral chip (`BestPriceTag`), the price stays fully visible, the button is the calm one, and an "i" (title, aria-label, tap to
show a line) says "Prices and stock change: also check eBay and TCGplayer", naming only the rows the list really has and only when it
has one; never that eBay is cheaper. The phone top buy block and sticky bar (`CardBuy`) and the set quick-buy list use the same
test for their button. Not touched: sort order, which row is cheapest, links, rel, tracking, labels, JSON-LD, feeds, alerts, deal and
price-drop badges. Measure: paid clicks per 100 buy clicks (`buy_click`) before and after. `tests/best-price.test.ts`.

## 2026-11-18: The ad-look A/B: half of the visitors see the sponsored units in their brands' colours

The owner (18 Nov): the banner ads "can look more attractive … more decorated and more highlighted so people can actually click on
them". Since 12 Nov the units have been drawn in the calm palette (ink button, no brand colours). Now half of the visitors
(`lib/ad-look.ts`, localStorage `ad-look`, 50/50, storage failure is the old look) see look "b": the inline eBay / TCGplayer block
gets its brand's stripe along the top (eBay's four colours, TCGplayer's blue), a tint, a filled brand-colour button with a slow
shine, a lift on hover and the price in the brand colour; the phone dock gets the eBay stripe and a filled button; the leave
nudge gets the stripe and a stronger shadow. Paint only (globals.css, "The ad-look A/B", under `html[data-adlook="b"]`): no size,
position, timing, label, wording or rule changes, CLS 0, every motion off under reduced motion. `<html data-adlook>` is set when
a sponsored unit mounts, and buy_click carries `ad_look`. Read on 2 Dec: paid clicks per 100 visitors, "b" against "a"; the
winner becomes the only look. Not on Dex or MTG (their phone A/B runs to 3 Dec).
## 2026-11-18 — The bottom nav is a floating pill, and closing the cart gives it back

Owner, 2026-11-18: "after you open the cart and then you close it, the little bottom navigation disappears", and the nav should be
"the little football field kind of shape … floating above the bottom a little bit" (Catchback's), with the eBay / TCGplayer ad dock
sitting on top of it.

- **The bug.** A header that mounts the cart button twice (desktop and phone copies) mounted two `CartDrawer`s. Only one draws, but both
  ran the scroll-lock effect: the second saved the first's `overflow: hidden` as "previous" and put it back on close, so the page stayed
  locked and `BottomNav` (and the ad dock) read it as an open dialog forever. Now only the drawer that draws locks scroll or checks
  live prices (`mounted` in both effects). Sites with one header button never hit it, but carry the same guard.
- **The pill.** Geometry only, colours stay the site's own: 12px from each side (at most 460px wide), rounded ends, a soft shadow, and
  `bottom: var(--bn-gap)` where `--bn-gap` is `max(8px, safe-area − 14px)`, so it floats above the home indicator without the old full
  safe-area band. `--bn-h` (54px) and `--bn-space` (height + gap) are on `:root`; the stacked ad dock, nudges and toasts sit
  `var(--bn-space)` + a small gap up, and the body's bottom padding follows it. Hidden, it slides fully off-screen (transform only, CLS 0).
- **Measured** (local build, dock stacked): Pixel 7 412×915 nav + dock take 129px (14.1%); iPhone 15 393×852 with a 34px safe area
  143px (16.8%); iPhone SE 375×667 129px (19.3%); the old flush bar took about the same plus the full safe area.

## 2026-11-19: Core-update quality pass: stricter indexing, fewer links, ads below content, no pop-up, who runs the site

The November core update took Gundam Compare from ~330 impressions a day to ~2 (10 Nov). Search Console (56 days) showed
people finding 78 of 1,429 indexable card pages and 5 of 2,330 kit pages; a card page carried ~1,900 characters of its own
and 234 links, 208 of them in the sidebar, header menus and footer. Owner, 2026-11-19: noindex the thin pages, cull the
internal and cross-site links, take ads and pop-ups out from above the content, and say clearly who runs the site and
how it makes money.

- **Indexing** (`lib/indexing.ts`): a single asks to be indexed when it is in an upcoming set, Search Console finds it (a
  click or 10+ impressions in 56 days, `lib/search-demand.ts`, copied daily from the `demand` branch into
  `data/public/search-demand.json` by refresh-prices.yml), or it is worth US$5+ on TCGplayer and a store sells it
  (`cardAsksIndex`, ≈695 pages). A kit asks when two shops have it in stock or search finds it (`kitAsksIndex`, ≈938).
  Sealed products keep the zero-data rule. The sitemap follows. Every page stays live, linked, `noindex, follow`.
- **Links**: the sidebar shows 6 links per group and two card dimensions (was 10 and all of them), three tools and the
  tools page, the header dropdowns match; the footer keeps 12 links (was 28: every seasonal sale, tool and side project).
  A card page went from 234 links to 146. The "Also in this cluster" tiles linking our other sites (`FamilyCluster`) are
  off; the footer's /our-sites is the one link between our sites.
- **Ads**: the one native ad block moves from under the breadcrumbs (and under the home hero) to the foot of each page,
  after the price table and the page's own content. The leave nudge (a card on exit intent) is off (`LEAVE_NUDGE_ON`).
  The ad look A/B (`applyAdLook`, the selectors) is unchanged and follows the block.
- **Trust**: `/about` says who runs the site (co-founders Bill and George, no outside owner), that AI tools help write
  it while prices are read by a program, and what the price guides cost to run (about A$790 a month, our books, 30 days to
  15 November 2026). The about page no longer links our other sites in its body.

## 2026-11-19: The dock A/B ends: the phone ad strip sits above the bottom nav for everyone (owner)

The owner, 2026-11-19: "I want it for all the sites, so people have like an ad on their phone right there." The dock A/B of
2026-11-18 (`lib/dock-arm.ts`) ends early with its "on" arm for every visitor: the eBay (and, where the site has it, TCGplayer) dock is
stacked just above the phone bottom nav whenever it shows, instead of taking turns with the nav. Its own rules are unchanged: after a
scroll, labelled "Ad", ✕ for the visit, never Amazon. `dock_arm` on buy_click now always reads "on".

## 2026-11-19: eBay calls go to sealed first, the most popular first; cards get what is left (owner)

The owner, once singles were live on several sites: "we cannot go past the eBay quota … everything goes to sealed
products first, or at least the most in-demand sealed products, and not the least popular ones … they have TCGplayer
prices, and they also have their own store prices … we cannot kill the eBay quota." A card page already shows
TCGplayer's market price and the stores'; a sealed product's eBay price is the one shoppers compare against. So every
eBay plan now searches every due sealed product, ordered by demand, before any single, and a single gets a call only
from what sealed leaves. Measured 17-18 Nov before the change: no keyset ran out, but several shared ones ended the
day at 88-96% of 5,000, and on RiftCompare the singles pass (2,081 calls on 18 Nov) ran before the sealed pass with
no ceiling of its own.

Engine: `planEbayRefresh` ranks every sealed product above every card (`sealedFirst`), the most clicked first, and in
each market a due sealed product goes before a due card. The daily budget (`SITE.ebay.dailyBudget`) and the app's
live remaining count are unchanged. `tests/ebay-plan.test.ts` pins it.

## 2026-11-19: No ads on Premium, account, collection, watches, sign-in or giveaway pages

A production check on a sister site found /premium opening on phones under ad blocks. Premium promises no ads, and these are
conversion and utility pages, so the layout's ad units (DockAds) stand down on them (`lib/ad-free-paths.ts`,
`AdRouteGate.tsx`, `tests/ad-free-paths.test.ts`).

## 2026-11-19 — A calmer home page on a phone

Owner, 2026-11-19: "way too much going on in the mobile version of the home page" (KaeYoung first; the same pass here).
Below sm the hero is the headline, the words and the link to every card; the creators bubble, the market row, trending
chips, counts and the two hero boxes show from sm up (the header already carries the search and the market). The Gunpla
shelf and the chase cards are ONE sideways row each on a phone (`rail` on `KitGrid` / `TileGrid`, `.phone-rail` in
globals.css), and the guide cards show from sm up. Measured on a 390px phone: 9,143 px tall before, 4,973 after. Layout
only: URLs, titles, the h1 and the h2 outline, metadata and JSON-LD are the same, the server HTML is the same at every
width, and the desktop page is unchanged. Before adding a block to the phone home page, say what it replaces.

## 2026-11-19 — Price alerts on Gunpla kit pages

Kit pages are half of the site's visits (`/kits` 498 of 1,054 in the 30 days to 10 Nov) but had no way to ask for an email:
the alert feed listed cards only. `buildAlertFeed` now also lists every kit with an in-stock shop price, keyed by its JAN
(13 digits starting 45/49, so it never meets a TCGplayer product id), at `/kit/<slug>`, shops only (never the eBay row or
Amazon). The kit page carries the same "Watch this price" button (the retention A/B arm) and the alert form under the price
table that the card page has; with no shop in the visitor's market the form is "back in stock". 1,318 kits joined the feed
(about 345 KB in all). RiftCompare's service needs no change: its product id allows any `[A-Za-z0-9._:-]` id. Job C of the
2026-11-18 reassignment; read `watch_signup` / `restock_signup` on `/kit/` pages from 2 Dec.

## 2026-11-19: Search-engine-first audit after the November 2026 core update

Google's core-update guidance asks whether a page exists mainly to help people or mainly to catch a search, and names
content "spread across a large network of sites" and re-dating pages to look fresh as warning signs. What changed here:

- **Seasonal sale pages.** The same template put Boxing Day, January sales and Lunar New Year (and Valentine's Day where
  a site has it) pages on every Compare site, indexed all year, each listing the same deals as the Black Friday page.
  `saleIndexable` in `lib/sale-seasons.ts`: Lunar New Year and Valentine's Day pages are never indexed, Boxing Day and
  January sales only from three weeks before the homepage links them until a week after they end; out of season they are
  noindex, follow and out of the sitemap (`withoutOffSeasonSales`). The URLs stay live all year (URL freeze).
- **Honest sitemap dates.** About, methodology, store-listing and similar prose pages no longer carry a lastmod of the
  latest import: their words do not change with prices.

Black Friday and Cyber Monday pages are unchanged (in season). Judge the effect on 1 to 8 Dec against 3 to 9 Nov.

## 2026-11-19 — Accounts: collection needs sign-in, Sign in and Premium visible, Google and Discord, Collection tab

Owner, 19 Nov: "you can only use my collection if you are signed in and the login/signup button should be visible for all sites",
"premium should also be visible", Collection in place of Menu on the phone bar, and Google and Discord sign-in on every site for
retention. `/collection` asks a signed-out visitor to sign in ("I own this" too); the header's account link shows at every width
("Sign in" in words from 400px), a gold Premium pill from md, and the phone menu opens with Sign in and Premium; the phone bar's last
tab is Collection (the header keeps the menu button). `/account` has "Continue with Google" and "Continue with Discord"
(`OAuthButtons.tsx`, through RiftCompare's sister sign-in and its existing apps: nothing to set up), and signed in it is an account
hub. `/account/verify` lands where the visitor was headed. Browser-only: every page keeps one CDN copy. Same as MTG, Dex and YGO.

## 2026-11-19: eBay's button is eBay blue again

Owner (2026-11-19): "our eBay clicks have still stagnated. We're nowhere near our all-time high … I really need to increase it."
Vercel buy clicks: eBay about 240 a day across the network before 12 Nov, about 170 since; 5-11 Nov vs 12-18 Nov DexCompare 706 to
489, RiftCompare 298 to 165, OP Compare 153 to 61. The fall starts on 12 Nov, when the calm palette made eBay's button ink;
TCGplayer, which kept its own blue button, rose (DexCompare 545 to 779, MTG Compare 160 to 363). So eBay's buttons wear eBay's own
blue again (#3665f3, white ink, fixed in both themes) on every site; nothing else about the rows changes (no outline, tint, order or
label), and the cheapest row keeps its mark. RiftCompare and OP Compare had started a 50/50 the same morning; it ended for
everyone. Read: eBay buy clicks per 100 visitors, the week after release vs 12-18 Nov.

## 2026-11-19: The price history chart draws two lines, OP Compare's look (owner)

Owner: "I really really like opcompare's price history where you have the tcgplayer market price as well as the cheapest
price locally. Can we pls copy it across all our tcg websites?" `components/PriceHistory.tsx` replaces `PriceChart.tsx` on
the card page and in the quick view (which lists at most 10 rows): the cheapest in-stock store price in the visitor's market
(solid red) against TCGplayer's market price (dashed gold, `data/history`, converted at the import's rate outside the US and
labelled "converted"), Now / Low / High / change from the store line, 7D / 30D / 90D / All tabs only where the history is
longer, and a crosshair tooltip with both lines. Either line draws alone where the other has no data. The axis ends on the
import's own day (`historyThrough()`), never the clock, so server and browser draw the same chart.

The store line is new data: the daily import now records the cheapest in-stock store price per product per market
(`lib/import/store-lows.ts`, `data/store-lows/<setId>.json`, change-only points in the market's own cents, 0 = nothing in
stock, never eBay, Amazon, TCGplayer or a pre-order; 730 days kept), the same file TCG Prices keeps. It was seeded once from TCG Prices' own record of the same sealed products (`tcgcompare` `data/store-lows`, kept since 2026-11-16 from this site's published prices), matched by TCGplayer product id; cards start from the next import.
Pure maths in `lib/history-chart.ts`, pinned by `tests/history-chart.test.ts`.
## 2026-11-19 — A graded-slab variant never prices the raw card

A store can sell a raw card and its slabs as variants of ONE Shopify product ("Near Mint" A$344, "Graded - Beckett
9.5" US$115, found on OP Compare). `pickVariant` took the cheapest in-stock variant, so the slab priced the card.
It now drops every variant `isGradedVariant` reads as a slab (PSA, BGS, CGC, SGC, Beckett, TAG/AGS grades, Graded,
Slab, ACE grading) before choosing; a product with only slabs gives no offer. `tests/graded-variant.test.ts`.

## 2026-11-19 — Premium keeps what it promises: a year of collection history and a spreadsheet export

Premium's copy promised "a year of value history and a spreadsheet export" for the collection; YGO Compare and MTG Compare had them
and this site did not. Ported from YGO Compare: a member's collection keeps 365 days of daily value (`MEMBER_HISTORY_DAYS`, free: 60),
drawn as a line under each market's total, and "Export to spreadsheet (CSV)" (`collectionCsv`, formula-safe cells). Everything still
lives in the visitor's browser; nothing is sent anywhere.

## 2026-11-19: Sign in is a filled button at every width, and the sign-in flow never names another site

Owner, 2026-11-19: "there should be a login or sign up button, very visible for new … or non-logged in users … I don't want them to
redirect. I don't want the [RiftCompare] logo to appear on any of the site signups."

- Signed out, the header's account link is a filled button in the site's own colour reading "Sign in" from 340px wide (the icon alone
  below that). Every header was measured at 360, 390, 430, 768, 1024, 1280, 1440 and 1536px: the button is on screen with no
  sideways scroll at each. Where the row was full, other items stepped aside (the Premium pill, a sections row or a sponsored link
  move to a wider breakpoint; the menu carries them), never Sign in.
- Copy on the sign-in, account, Premium, watches, alert and privacy pages says "our shared alert service" and "all our price
  comparison sites", never the name of the site that runs the shared account service.
- `next.config.js` rewrites `/account-service/alerts/(confirm|manage|unsubscribe)` and `/account-service/oauth/(google|discord)[/callback]`
  to the shared service, so alert emails and (once the owner registers the redirect addresses) Google and Discord sign-in keep the
  visitor on this site's own address. A rewrite is not a redirect: the address bar never changes.
## Amazon API allowance: mostly ScentCompare, card sites at zero (owner, 2026-11-19)

Amazon's Creators API limit is per Associates account (one a country), shared by every site on it: 1 call a second and
8,640 a day for the first 30 days (the US until about 8 Dec 2026), then 1 a day per US$0.05 of shipped revenue the API
referred in 30 days. The owner: "be very frugal", no Amazon calls for card sites ("people aren't buying on Amazon"), and
half or more for ScentCompare, the best performer. Each site's daily calls (environment variables can only lower them):

| Site | searchItems a day (US / other) | getItems at build (US / other) |
|---|---|---|
| ScentCompare | 2,000 / 600 | 200 / 100 |
| KaeYoung | 600 / 300 | 100 / 60 |
| DexCompare | 300 | 30 |
| MTG Compare, WargameCompare | 100 | 20 |
| Compare Empire | 100 | 30 |
| CamCompare | 150 (AU only) | about 30 (AU only) |
| Rift, OP, YGO, Lorcana, Cyberpunk, Gundam (and kits), Bandai, SportsCardCompare, TCG Prices, Figure, Motor | 0 | 0 |

US total at most about 3,600 calls a day (ScentCompare about 61%, ScentCompare and KaeYoung together about 81%), against
8,640 until about 8 Dec 2026 and a revenue-based limit after it (1 a day per US$0.05 of API-referred shipped revenue).

Here both defaults are 0: no search, no price call; the Amazon row keeps its tagged search link. Raising them is the owner's call.

## 2026-11-19: [urgent] needs eight hours too: a network ceiling of 57 builds a day

[urgent] in a commit subject used to skip the 12-hour gap altogether. On 17 and 18 Nov the network built production 94
and 137 times a day, almost all of them [urgent] (about eight builds per site per day), and Vercel reached $10.27 a day
against the $6 cap: every build rewrites the ISR cache and burns build CPU. `scripts/vercel-ignore-build.sh` now builds an
[urgent] commit only when production last built at least `URGENT_MIN_GAP_HOURS` (8) ago; a plain [deploy] still waits 12.
So one site builds at most three times a day, and the 19 production projects at most 57 a day (normally about 25).
Batch urgent changes into one release instead of one per merge. Pinned by `tests/deploy-gap.test.ts`. The same change
went to every Compare site's gate.

## 2026-11-19: Weekly releases: import daily, build on Mondays

The owner approved the boardroom plan's capacity move ("Let's do it", 19 Nov): Gundam Compare releases once a week. `refresh-prices.yml`
still imports every day (eBay, stores, the alert feed's inputs and the data history keep their daily rhythm), but only
Monday's (UTC) data commit carries `[deploy]`; the other days' data rides it. The fallback in `production-deploy.yml` runs
on Mondays at 22:00 UTC and releases only when nothing has in six days. What visitors see, the alert feed included, is
refreshed weekly. Why: the build budget goes to the sites that earn.

## The Hot 100's share image shows the chart with photos (2026-11-20)

The owner's Reddit snapshot posts (a title and a link, nothing else) live on the link's thumbnail: the Rift "rising cards"
snapshot gets about 2,000 views a day each. Our Hot 100 image was a text list. It now draws the #1 riser large with its
TCGplayer photo and #2 to #6 beside it with theirs, each with its real 7-day rise and price, from the same `hotChart` the page
lists. The photos (TCGplayer's 200-pixel images) are fetched when the image is drawn, once a day (ISR, a day), each with a
six-second timeout and kept only as PNG or JPEG (`src/lib/og-photo.ts`); a photo that fails draws a plain tile. Every other
share image stays text only (the Vercel cost cap, 2026-11-08): this is the one a link post lives on.


## 2026-11-20: The Hot 100 share image shows rises AND drops (owner)

A Reddit reply to a Hot 100 link post asked for "the biggest drops. I just want to rip and play"; the owner: every snapshot
thumbnail is half biggest rises, half biggest drops. `hotDrops` in `lib/hot100.ts` is the chart's rule the other way (the same
seven days and $3 floor, biggest fall first, from the same history); the share image draws the week's top rises beside its top
drops, and `/hot-100` lists up to 20 drops under the chart. Nothing new is read. `tests/hot100.test.ts`.

## 2026-11-20: A Santa hat on the logo and lights under the header

**Owner, 2026-11-20:** "change the logo for all of our websites so that it's Christmas themed now. Put a Santa hat on top
of the logos … and add some decorations here and there, like some Christmas lights … and yeah, Santa Claus." The owner
asked for hats and lights by name, so they come back after the 2026-11-08 tone-down, kept to the header.

- The logo mark wears a Santa hat (class `xmas-cap` on its wrapper), a string of lights hangs under the sticky header
  (`xmas-garland`), and the home page's gift-guide line, where there is one, gets a small Santa. All of it is the
  `xmas-logo` block in `globals.css`, the same block on every Compare site (RiftCompare's DECISIONS has the history).
- CSS only: three inline SVG data URIs (~2.5 KB of stylesheet), no request, no script, no animation. Every piece is
  `position: absolute` and `pointer-events: none`: no layout shift, no tap caught, nothing in the server HTML changes
  but two class names, so titles, metadata and structured data are untouched. Favicons and share images are unchanged.
- Off switch: `CHRISTMAS_FESTIVE_LAYER` (`lib/season.ts`, the `data-festive` attribute on `<html>`); the Christmas window
  also ends it on 27 December by itself. Remove after New Year: delete the block and the two classes.
- Off switch: `CHRISTMAS_FESTIVE_LAYER` (`lib/season.ts`, the `data-festive` attribute on `<html>`); the Christmas window
  also ends it on 27 December by itself. Remove after New Year: delete the block and the two classes.

## The Hot 100 sells, not just ranks (2026-11-20)

Reddit link posts land on `/hot-100`, and those visitors almost never clicked buy (13–19 Nov, across the network: Rift's
Reddit visitors 0.7%, MTG's 2.9%, MTG's Hot 100 0 of 732, against 12–23% from Google; the buy-clicks boardroom, move 2).
The page now has a "Shop the top risers" strip in the first screen (the top three, `SealedQuickBuy` with
`from=hot_quickbuy`), and every row carries the cheapest in-stock price in the visitor's market and a Buy button
(`HotBuy.tsx`) that opens the quick view, whose table puts eBay and TCGplayer first. Both read only `summaryOf(id).best`,
already in memory for the page: no new data read, no fetch, the page's day-long cache unchanged. Read on 27 Nov and
4 Dec as buy clickers among visitors with a reddit.com referrer; the target is 8% or more.

## One-tap price and restock alerts for anyone signed in (2026-11-20)

As MTG Compare (2026-11-19; boardroom: one-tap restock and price-drop alerts, free for all, alerts stay free). Signed in with any
account (free or Premium), the card page's alert (`components/PriceAlert.tsx`) is one button: "Alert me under <10% below today's
lowest in-stock price in the visitor's market>", with "Pick my price" beside it, or, sold out there, "Tell me when it's back in
stock". The account's token names the address (no email field; no confirmation when the address is verified). Signed out, the
ordinary form, unchanged; the server HTML is that form. Nothing saves or opens by itself.

## 2026-11-20: A "keep up" strip on the Hot 100 (owned audience)

The Hot 100 is where Reddit posts land, and Reddit visitors rarely buy (about 2.3% click a buy button, against about 19% from
Google), and a Reddit visitor who does not buy is gone. Under the first buy cards, before the chart, the page now offers two ways
to come back: the week's biggest price drops by email (the existing weekly email on RiftCompare's shared alert service, kind
"weekly", double opt-in; this site keeps no address) and the Discord hub through this site's own invite code
(`components/KeepUpStrip.tsx`). Inline, never a pop-up, no heading, a fixed minimum height so nothing moves. It is not an A/B
test: it is on for everyone. Measured as `weekly_signup` with placement `hot-100` (an existing event, no new event name) and
the invite's uses in Discord. The email promises the week's drops, which is what the weekly email sends, not the Hot 100 chart
itself.

## 2026-11-21: Kit page descriptions lead with the price, its market, and the grade and scale

The kit title has led with the US price since 2026-11-18 (#177); the description still opened with the kit's name and named a
price only for a US shop. It now says, in this order: the cheapest in-stock shop price and the market it is in ("from £18.99
in the UK" when no US shop has the kit, which gives 501 of 2,344 kits a price in the result they did not have), how many shops
there have it in stock today, then the grade and scale spelled out ("High Grade 1/144 model kit") and the JAN match. A kit
sold out everywhere says so and that a back-in-stock email is free. Shops only, never eBay or Amazon, as for the title.
Candidates step down to fit 160 characters (`kitDescriptionCandidates`, `tests/kit-title.test.ts`). It ships in the same
release as the title change, so the ~2 Dec Search Console read of /kit/ CTR covers both as one before/after.

## 2026-11-22: Bot rules never untag a real person

The owner (22 Nov): "make sure that there are literally zero false negatives when you filter bots, and false positives are okay."
A buy link sent untagged to a real person is a lost sale; a bot sent tagged costs nothing we can see. `lib/bot-click.ts` had
untagged anything with no Accept-Language, no Sec-Fetch-Mode, or a Sec-Fetch-Site of "none" or "cross-site". Real people
send all of those: iOS before 16.4 and some in-app browsers send no Sec-Fetch-*, and a link opened from Discord, an email, a
pasted URL or a translate proxy is "none" or "cross-site". "yandex" and "baidu" also matched real browsers' UAs (YaBrowser
builds, baiduboxapp). Now `looksLikeBot` (the one thing that untags) is only an empty User-Agent or a self-named crawler or
script; the header checks moved to `suspectClick`, which at most leaves a click out of the server-side click log, never the tag.
The 10-14 Nov crawler with full browser headers will reach the networks tagged again: accepted by the owner's rule.

## 2026-11-22: Six more US Gunpla shops (US-first)

The owner's US-first push (22 Nov) found the kit section had 6 US shops against Australia's 16. `scripts/probe-kit-stores.ts`
(dispatch-only `probe-kit-stores.yml`, read-only) read 467 candidate US Shopify stores (TCG Prices' US list and the US
shops of the 2026-10-28 probe) from an Actions runner and ran every kit listing through the import's own `janOf`. A shop
is added only when it matches 20 or more kits on half or more of its kit listings: Galactic Toys (695 of 862; 522 in stock
and already in the catalogue), Mox Valley Games (585 of 591), Unplugged Gaming (83 of 83), Nerdzoic (65 of 125), Retrofix
Games (57 of 58), Shall We Play? (30 of 31). The many card shops that list Gunpla with their own SKUs or Bandai's older
seven-digit numbers (Flipside, Gamers Guild, Impact, Sweets and Geeks: 0-1% matched) stay out on the existing rule: no
JAN or item number, no listing. Matching is unchanged.

## 2026-11-23: "Share this deal with your group chat" on the product page

`components/DropShare.tsx` (ported from DexCompare) sits under the price header: the phone's share sheet, else one line copied with
the cheapest in-stock STORE price in the visitor's market (`dropText` in `lib/share.ts`: never eBay, TCGplayer or Amazon, never
converted, "Pre-order: " when that offer is one) and this page's link tagged `utm_source=share&utm_medium=drop`. A separate component,
so ShareButton's share-for-a-deal A/B test is untouched; event `share { medium: "drop" }`.

**Why.** On 22 Nov a CA$89.99 Delta Reign ETB pre-order at Cardboard Hero took ten referral orders in 41 minutes, almost none through
a click we tracked: the store link had been pasted into a restock chat. People share drops anyway; this makes the link they paste ours.
Owner, 2026-11-23: "apply all these learnings to all the other sites". Read `share` medium `drop` and `share_visit` a week after release.

## 2026-11-23: Robot4Less and Gundam Place Store join the kit comparison (US-first)

Both are big US Gunpla shops that the 2026-10-28 probe left out because their kits carried no JAN or item number. The
2026-11-22 probe run (`probe-kit-stores.yml`, job log) found they now print it on many kits: Robot4Less matched 816 of 1,751
kit listings (743 already in the catalogue, 85 of them in stock), Gundam Place Store 315 of 1,424 (301 in the catalogue,
83 in stock). The 22 Nov entry's "half or more of its kit listings" bar was a probe shortlist, not a matching rule: a shop
under it is fine when the listings that do match are read by the JAN, as Union Gundam (35 of 2,359) has been since
October. The unmatched listings are skipped, never guessed; only Bandai's JAN prefixes match; `keepConsistent` still drops
an odd grade, EW mismatch or price. Matching is unchanged. US kit shops 12 → 14.

## 2026-11-23: "Is it worth it?" and the set pages are written from each product's own data (SEO quality pass)

A live audit of the sitemap's pages on 23 Nov (random pages per type, `<main>` text without header, footer, nav and forms;
5-word shingles shared by more than a fifth of the sample counted as template) found the product pages of this engine thin:
a median of 57 words of a page's own on YGO Compare, 69 on TCG Prices, 105 on Gundam Compare's card pages and 83 on its kit pages (10 of 20 under 80), against 653 on DexCompare. The
"Is it worth it?" section was one templated sentence on every product page.

`lib/buyer-read.ts` (pure, the same file as YGO Compare's and TCG Prices'; `tests/buyer-read.test.ts`) now writes it from
the product's own data: each market's in-stock store count, cheapest and dearest and what the gap saves; the cheapest
US-dollar store against TCGplayer's market price (never converted); one store versus many, sold out, pre-orders only;
TCGplayer's lowest listing and the cheapest US eBay Buy It Now (never counted as stores); TCGplayer's price since we started
recording it, its tracked range and where today sits; the set's release and age, the product's rank among the set's priced
sealed products and how many of its cheapest pack it costs (a price ratio, never a claim about contents). `setRead` adds
"<set> prices at a glance" under each set page's grid the same way. The kit page's "Where is it cheapest?" uses it too, shops only (never eBay or Amazon), with the cheapest US shop price's own history, where the kit's US price sits among its grade's kits, and the day a shop first listed it; the JAN sentence stays. Nothing is said without data on the render to back it. Judge on 1 to 8 Dec against 3 to 9 Nov.


## 2026-11-23: The hubs and the deal finder fit a phone

Owner, 23 Nov ("we spend so much time on the landing page that we forgot the database pages, the filters, the guides, the hubs").
Measured on a 390px phone: `/sealed` was 23,800 px and `/kits` 29,100 px of two-column tiles, `/stores` 21,800 px of one flat
list with Australia first, and the deal finder table put the price and the Buy button off the right edge.

- `/sealed` and `/kits`: each type or grade is one sideways row on a phone (`TileGrid`/`KitGrid` `rail`, the home page shelf), the
  grid from `sm` up. Same products, same links, same server HTML. 5,500 px and 8,700 px.
- `/stores`: the US first, then the countries with the most stores (US-first, owner 22 Nov); each country by listings matched,
  twelve showing and the rest behind "Show all", with a find box (`FoldFinder.tsx`). Every store is still in the HTML with
  the same link; without scripts everything shows. 9,200 px.
- Deal finder: below `sm` the Where, Market and Under columns fold into the name and price cells, so a row is name, price, Buy.

No URL, title, heading, prompt, banner or ad changed.


## 2026-11-23: Clicks that feel instant, on the real URLs (NavBoost)

Owner, 23 Nov: "I want the sites to be very, very fast to use ... clicking all the tabs". Ported from TCG Prices (its DECISIONS.md,
same date). `components/NavBoost.tsx`, one delegated listener mounted once in the layout, nothing in the server HTML: a same-site
link starts loading on touch-down, on a 65 ms hover and on keyboard focus (`router.prefetch`, once a visit); the main tabs are
fetched once when the browser is idle (skipped on Save-Data and 2g); and a tap draws a line on the top edge until the new page is
in. The viewport prefetch `components/Link.tsx` turns off for cost stays off (`tests/nav-boost.test.ts`). Never `/go`, `/out`,
`/api`, a sponsored link, a new-tab link or another host. Measured on TCG Prices (emulated phone, tap to first paint): a warmed
tab 871 to 567 ms. Rollback: remove `<NavBoost>` from the layout.

## 2026-11-24: The owner's UX review, ported from DexCompare (no interrupting prompts, honest price age, sort and filter, typo search, one promo line, stores first, Shortlist)

The owner reviewed DexCompare on 2026-11-23 and asked for the fixes site-wide, urgently (DexCompare DECISIONS.md, "The owner's UX
review", P0 to P2). What fits this site:

- **No interrupting prompts (P0 1).** The rating card, the return nudge and the leave nudge ask `visitorBusy()` (`lib/visitor-busy.ts`:
  a focused text field or a key in the last 5 s) at the moment they would open, and take the visit's ONE prompt slot
  (`claimPrompt`, sessionStorage `prompt-slot`): a second self-opening card in the same visit stands down. Pinned by
  `tests/ux-review.test.ts`.
- **Honest price age (P0 2).** The import runs daily but the site releases weekly (owner, 2026-11-19), so the live prices are up to a
  week old by design. "Prices checked …" turns amber past 12 hours and says stores may have changed since; the FAQ and the card page
  say "read every day, published weekly" instead of "updated every day". The ops monitor's new "Live prices age" check reads the live
  `/prices.json` and fails red past 8 days (a missed weekly release); the daily import keeps its 30-hour check. A 12-hour alert as
  DexCompare has would be red every day on a weekly-release site; daily releases again are the owner's call (cost, 2026-11-19).
- **Sort and filter on every listing (P0 3)** of 8+ products (`GridControls`, `lib/grid-sort.ts`; sealed by type, card facets and
  rarities, kit grades and scales): recommended (the page's own order), price both ways, % under TCGplayer (the cheapest in-stock US
  store against TCGplayer's market), newest set; set (or the kit's other facet), price band and in stock only. Browser only: the server HTML keeps one order (P0 4), and the ads stay under the grid.
- **Typo-tolerant search (P0 5).** `/api/search` drops a word of the game's own name that stops every match, then swaps each word the
  catalogue does not know for its nearest catalogue word (`lib/fuzzy.ts`: 1 edit for 4-6 letters, 2 for 7+, a swap counts once), and
  says "Showing results for …". "BB" means booster box. Nothing at all: the most widely stocked sealed products, labelled as popular,
  never a dead end. `search_zero` and `search_fixed` events record it (item 24).
- **One promo line above the title (P0 6).** The sale line OR the pre-order line, never both, and the sale line closes with ✕ for 7 days.
- **Stores first, marketplaces below (P1 10)** on the product page: the store rows lead, cheapest first, and eBay, TCGplayer and Amazon
  follow under one "Marketplaces · Ad" line; a marketplace that IS the best price still leads. The eBay call-out moved under the table. This reverses the 2026-11-17 pinned-at-top order
  for the product page only; the quick view keeps it.
- **One primary action per row (P1 11):** the thumbs are hidden on phones. **The cart is the Shortlist (P1 12):** every label says
  Shortlist / Save, and the drawer says "Prices you saved. We sell nothing: you buy at each store on its own site." every time; the
  empty one points to today's deals (P2 18).
- **Jump links (P1 13)** on the product page: Prices, History, Facts. **One discount label (P1 8):** the home page's deal rows say
  "% under TCGplayer" with the definition on hover. **Reliable images (P1 15):** a failed image is tried once more after 1.5 s, then
  hidden behind its plate (`ImageRescue`). **Accessibility (P2 21):** a visible focus ring everywhere and a reduced-motion catch-all.
- Not done here: delivered price by default (P1 9: per-store shipping is not in this site's data), visual set logos (P2 17).

## 2026-11-24: Card snippets lead with the store price (page scorecard, Job D)

The 23 Nov page scorecard put Gundam's bottom pages at `/card/` URLs that rank 5th to 8th on Google with no clicks in 28
days (Improved Technique 185 impressions at 6.7, Gundam Bael LR+ 170 at 6.2, Harry Ord R+ 115 at 5.7). Their titles already
carry the TCGplayer price (2026-11-10); the description did not help: "Gundam Bael (LR+) (Stardust Trails, LR+) is worth
about $22.69 today. Compare 27 live prices from TCGplayer, eBay and Gundam stores", the rarity twice and a count that mixed
eBay, TCGplayer and all six markets. It now reads like the kit pages' (#235): the cheapest in-stock store price, US first,
else the first market with stock (named), how many stores have it there, then TCGplayer's market as the reference, then the
set and rarity (said once). Stores only in the lead, never eBay, TCGplayer, Amazon or a pre-order. No "today": data is read
daily but published weekly. `cardDescriptionCandidates` in `lib/seo-title.ts`, pinned by `tests/seo-title.test.ts`. Read
/card/ CTR from ~2 Dec.

## 2026-11-24: Daily releases again (owner)

The owner, asked after the UX review whether weekly releases were worth the stale prices: "we definitely want as much
price recency as possible." So every day's `refresh-prices.yml` data commit carries `[deploy]` again (one build a day,
still under the 12-hour gate in `scripts/vercel-ignore-build.sh`), reversing the weekly release of 2026-11-19.
`production-deploy.yml`'s fallback runs daily and releases only if nothing has in 26 hours. The ops check "Live prices
age" is red past 36 hours (was 8 days), and the home FAQ and card page say prices are published the same day. The amber
CheckedAgo past 12 hours stays. Cost: about six extra builds a week per site, inside the $5–6 a day Vercel cap.

## 2026-11-25 — Fiverr usability review, ported from TCG Prices

A paid tester's think-aloud on TCG Prices (tcgcompare DECISIONS.md, 2026-11-25) asked whether we compare every store or only the
ones that pay us, and found the product page's top too wordy. Ported here: under the price table, "Every store we track is
listed, whether it pays us or not, in price order" linked to /methodology; "I own this" (its hint now a tooltip) and "Share deal"
(was "Share this deal with your group chat") in one row; a long one-word store name wraps instead of pushing the price table
past a phone's edge. Cart and watch wording wait for their A/B verdicts.

## 2026-11-26: The header's string of Christmas lights is removed (owner)

Owner, 2026-11-26: "I don't really like the Christmas lights on the very top." The string of lights hanging under the header
(2026-11-20) is removed on every Compare site: the `.xmas-garland::after` rule is gone from the `xmas-logo` block in `globals.css`
and the class is off the header. The Santa hat on the logo stays, and nothing else of the Christmas layer changes.

## 2026-11-25 — Best Basket prices only what can be ordered today

Ported from Rift Compare (its DECISIONS, 2026-11-25; Lorcana and Cyberpunk Compare have the same rule), where a Premium member was sent for two weeks to a store whose checkout
said the card was sold out. `basketUsable` (`lib/tools.ts`) keeps an offer in Best Basket only when it is in stock, not a
pre-order, and from a store whose last good read (`meta.stores[key].at`, which a failed read leaves at its last success) is under
`BASKET_MAX_AGE_H` (48h). Card pages keep showing a store's carried rows as before; only the plan that tells someone to buy now
drops them. eBay and TCGplayer rows come from their own passes and are not store reads. `tests/basket-usable.test.ts`.

## 2026-11-25: The home ad block moves mid-page, and a TCGplayer column fills the empty right side on very wide windows (owner)

Owner, 2026-11-25: "Why are the display ads at the very bottom of the site? … there's so much space on the left and the right
side of the website." Two changes, ported from YGO Compare (same day):

- The home page's one ad block (`InlineAds`) moves from under the FAQ to mid-page: after the prices, kits and top deals, before
  the reviews, guides and questions. Never under the hero, never above a price. Card and kit pages keep it under the price table.
- `GutterAds.tsx`: from 1900px wide, one slim, labelled column of the import's own TCGplayer tiles sits in the empty space right
  of the page's 1392px content, inside `<main>` (now `relative`), so it never covers the sidebar, the page, the header or the footer
  and ends where the content ends; its card is sticky under the header. Gundam is a light-ad site: TCGplayer only, right only,
  never eBay or Amazon. Browser-only (nothing in the server HTML, CLS 0), never for ad-free members, the app or the ad-free pages
  (`AdRouteGate`), links rel sponsored through /go under `gutter-tcg`. It skips the products the banner already shows
  (`pastBanner`). This is not the old side rail: the page keeps its full width. `tests/card-ads.test.ts` pins it.

## 2026-11-26: the lively look (a cockpit's display in deep space: a hero that moves, tiles that lock on)

**Owner.** "When experiences are very dull people aren't going to be like, wow, I found this really cool site, you should check it
out … it's just dull as hell … we want it to be a very nice experience, because even though it doesn't increase the functionality,
it's like, oh, look, these sites are amazing." YGO Compare got its own look the same day (violet and gold); this is Gundam
Compare's, in its own colours: it stays blue.

**What was wrong.** A neutral near-black page (`15 16 19`) with one blue on it. Nothing glowed, nothing moved but the hero's
drifting motes, and a product tile, a section title and a product photo looked the same as on every other site of ours.

**Decision.** Presentation only: the tokens at the top of `globals.css`, one block at its end ("The lively look"), one small
server component (`components/home/HeroArt.tsx`) and class hooks (`sec-h`, `list-h1`, `pc-plate`, `pp-frame` / `pp-edge`,
`pp-price`, `hud-chips`, `ftr`).
- **Colours.** Dark (the default): a deep navy page, armour white for words, federation blue for what is pressed and what glows
  (`--glow`), the chest's red and a vent's yellow (`--amber`) as small marks only. Light: cool armour white with the same blue.
  `tests/contrast.test.ts` still measures every filled control from the tokens (the dark surface it pins moved).
- **The hero.** A head-up display behind the same words, search and two boxes as before: a targeting reticle of our own drawing
  (rings, a tick scale, arcs, a lock-on square: plain geometry, nobody's logo, mobile suit or character) centred on the two
  featured boxes from lg, a radar sweep turning inside it, a faint panel-line grid that fades out under the words, a gauge along
  the foot, and two streaks of light that cross every few seconds. "Gundam" in the headline is written in light that runs
  across it; the search has a lit edge; the trending chips wear a pip in one of the three colours. The art is under 1.5 KB of
  server HTML, aria-hidden, absolute and clipped to the hero band, which is the page's own column: it never reaches the
  window's empty sides (the gutter ads' from 1440px) and nothing shifts when it paints. No image, no script; the motes
  (`HeroSparks`, 2026-11-03) stay as the stars.
- **Everywhere else.** Soft blue lights fixed behind every page; a thread of light under the header and over the footer; a
  slanted blue, red and yellow panel mark on section titles and a short gauge under a list page's h1; a lit dash on the
  sidebar's group labels and a lit edge on the page you are on; a glow and a lit line on the sealed shelf's chosen tab. A
  product or kit tile under the pointer is locked on: four brackets close in on its plate, a band of light crosses it and the
  tile lifts. On the product page and the kit page the photo stands in a frame whose edge a light goes round, with four
  brackets outside its corners, and the market price is written in light.
- **Motion** is transform, opacity and gradient position only, and every animation sits inside
  `prefers-reduced-motion: no-preference`. `tests/lively-look.test.ts` pins that, the art's size, and that the block loads no image.

**What it does not change.** No URL, title, description, heading text, h1/h2 outline, JSON-LD or order of blocks; nothing new
on a page. No ad's place or look (the sponsored banners keep a flat card; only the `--ad` tokens follow the palette). No price
row, its order or which button is filled. The hero keeps its two featured boxes (owner, 2026-11-08). The Santa hat stays; the
Christmas lights are another change's. The header's thread is drawn on `body > header::before`, so `Header.tsx` is untouched.

**Read:** share-button uses and returning visitors per week from the release; home bounce and buy clicks per visitor must hold
(a fall of 10% means the hero's art goes first: render nothing in `HeroArt`).

## 2026-11-25: Best Basket adds the cheapest split with shipping, its plan for Premium

The owner (2026-11-25): Best Basket "on all the sites as premium". The free tool keeps everything it had: the cheapest price
of each card and one-store orders before postage. On top of that, the answer now carries the cheapest way to buy the whole
list WITH each store's shipping, split across stores only when that is cheaper (`lib/basket-split.ts`). It uses RiftCompare's
solver unchanged (`lib/basket-optimize.ts`), the same port as DexCompare, MTG Compare, YGO Compare and TCG Prices.

- **Shipping is borrowed, never guessed.** DexCompare and MTG Compare measure each Shopify shop's checkout every week, and a
  shop's postage does not depend on the game. `scripts/borrow-shipping.ts` (in `refresh-prices.yml`, never fatal) copies those
  measurements onto our stores in `data/shipping/borrowed.json`. A store is matched by host AND market, never by name. A store
  nobody measured is left out of the split and counted, never priced at zero. The ops monitor's "Best Basket shipping" check
  watches the file's age and coverage.
- **Rows:** the free tool's own rule (`basketUsable`: in stock, not a pre-order, from a store read in the last 48 hours), in this
  market only, and stores only, never TCGplayer, eBay or Amazon.
- **Free vs Premium:** everyone sees the delivered total and the saving. `/api/basket` returns the store-by-store plan (`/go`
  buy links, each store's shipping, the one-store order) only when RiftCompare's sister-premium status says the token is
  Premium right now. It is withheld in the response, not hidden with CSS.

## 2026-11-26: the phone's home page, tidied (one path: the headline, the products, three deals)

**Owner, 2026-11-26:** "we should still tidy up the landing page for our sites a little bit, because I think there's just too
much going on, especially for mobile phone."

**Measured at 390px before:** 5,005px tall. Above the first product: the sale strip, the Christmas gift pill, the headline, the
bold line and five more lines of sub-text, the links, then the shelf's title, a two-line note and its link. The first product began
at about 710px. Further down, "Today's top deals" repeated the strip ("Black Friday deals · Cyber Monday deals") and
listed six deals in one column.

**Now, below 640px only:** the headline and its one bold line, then the most popular row, the sealed shelf with its tabs, the Gunpla row, three deals and the button to the rest, the
ad block (where it was, untouched), the questions. 4,076px, and the first products begin at about 430px, on the first
screen. Hidden on a phone: the gift pill WHILE the sale strip shows (one promo a page; it comes back when the strip is closed
or its season ends, by `:has([data-holiday-strip])`), the hero's kicker, the hero's sentence, each shelf's note (a link inside a note
stays), the Black Friday line above the deals, the deals after the third. The gap between sections is a little smaller.

**Unchanged:** the HTML is the same at every width, so a crawler, find-in-page and a desktop see every block; no URL, title,
heading or JSON-LD changes; no ad moves (the ads thread owns placement); from 640px up the page is pixel for pixel what it was
(checked at 640 and 1280). CSS only, in one block at the end of `globals.css` ("The phone's home page, tidied"); the hooks
are `home-tidy` (the page), `home-more` (what a phone leaves out) and `home-deals`. The page is not 25% shorter because the ad block, the questions and the footer (about 1,900px together) were not
in scope.

**Read:** phone bounce (non-Reddit) and buy clickers per 100 on the home page, the week after release against the week before.

## 2026-11-26: Sealed titles name the game; the guides index names its topics

Page scorecard of 23 Nov (Job D). A sealed product's name already carries its set ("Stardust Trails Sleeved Booster
Pack"), so the card title's "— Gundam <set>" suffix was skipped and the title never said "Gundam", the word searchers
put first. The sleeved pack ranked 6.2 with 26 impressions and no click; the plain pack 15.3. Sealed titles now lead
"Gundam <name> Price: $X" when it fits 60 characters; when only one fits, the price wins over the game word
(`cardTitleCandidates`, `tests/seo-title.test.ts`). /blog (37 impressions, position 16.7) was titled "Gundam guides and
price analysis"; it now names its topics, "Gundam Card Game Guides: Ban List, Rarities & Top Cards", and the description
and intro count the guides from the post list. Read Google CTR on both ~7 Dec.

## 2026-11-26 — Member rewards on the account page

Owner (26 Nov): "we really, really need a loyalty system ... on all of our Empire websites", one that never runs at a loss. The
shared account service keeps one points balance (RiftCompare `lib/loyalty.ts`, `/api/loyalty`, DECISIONS there, "Compounding daily
streaks, and member rewards"); this site draws it in its own name on the account page (`components/account/MemberRewards.tsx`),
posting the member's token as every other account call does. A daily check-in is 1 point on day 1 of a streak, one more each day in
a row, up to 10 a day; points buy 7 days of Premium (300 points, once a month, never for paying subscribers). It loads after render,
opens nothing by itself and shows on no other page (one prompt a visit at most). Points have no cash value and never change giveaway
entries.

## 2026-11-27: The Empire design system on Gundam Compare

A visitor wrote to Compare Empire asking us to "hire a graphic designer so it wasn't giving claudeslop"; the owner asked for a
design agent to lift every site (rules in the project's `design-system/README.md`). Gundam keeps its targeting reticle and its
colours. The `empire-ds` block at the end of `globals.css` takes off the generated-template tells: the headline word and the
product price written in moving light (a price is read, never shimmered), the glow behind the headline, the blurred ring round
the search, pill shapes on cards, buttons and marks (10px and 6px now). CSS only. `tests/lively-look.test.ts` reads the lively
block up to the design block.

## 2026-11-27: Set pages say what this set's cards are worth (page scorecard, Job D)

The 23 Nov page scorecard listed `/sets/eternal-nexus` as "seen but ranks too low" (17 impressions, position 15.6, no
clicks): its only set-specific text was the sealed "prices at a glance". Set pages now carry "About <set> card prices"
(`lib/set-readout.ts`, Rift Compare's set template as Lorcana Compare runs it): how many cards are priced and what one of
each comes to, the share the ten most valuable hold, the middle card, how many are in stock at a store, the dearest and
cheapest card, and the rarity that fills the top ten. The meta description leads with the set's code, its most valuable
card and price, and the set's value. TCGplayer market only; stock counts stores only (never eBay, TCGplayer or Amazon);
a $999 / $9,999 / $99,999 placeholder market is unpriced here, as in the hub snippets. Titles unchanged.

## 2026-11-27 — Black Friday mode for one day (owner)

Owner, 27 Nov: "for one day, have the site turn into Black Friday mode … advertising way more about products and links". For
Black Friday in every time zone (00:00 UTC 27 Nov to 10:00 UTC 28 Nov, `lib/bf-mode.ts`) the promo line under the header becomes
one bold Black Friday bar: the Black Friday deals page, and a labelled TCGplayer sale link (/go from=bf_mode). Same
place as the line, in the server HTML, never a pop-up, fixed or floating; ✕ hides it for the visit. The browser re-reads the
clock, so a cached page reverts on time with no build; the files can go after Cyber Monday.

## 2026-11-27 — Empire design language v2, "Ledger"

The owner (2026-11-27) asked for a rework so the sites look state of the art and expert-designed, not vibe-coded. v1 (`empire-ds`)
took the template tells off. v2 (`empire-v2`, last in `globals.css`; the project's design-system/README.md, the same block as Dex
and MTG Compare) gives the look a point of view, a price ledger:
- Geist for words and headings, Geist Mono for prices. Both are bundled (OFL), replacing Inter and Bricolage.
- Near-black neutral greys in dark mode and warm paper in light. Federation blue is still the one accent where you act.
- Photos on the paper plate, mono table heads, and no scroll effects. The reticle stays.
- Buy buttons keep their fill. `tests/contrast.test.ts` pins the new dark surface.
CSS and fonts only: no word, order, URL, heading or ranking changed.

## 2026-11-27 — Penny, the mascot who suggests a first search

Owner, 27 Nov: "cute little things that are smiling, welcoming, inviting … a little mascot saying, hey, search this term
here … people really like being told what to do". Penny, a smiling ginger cat who waves (our own flat SVG, no game or
character art), sits under the home page's search with "New here? Search your first item. Try one of these:" and three
example searches for this game. A tap types the example into the search box and runs it (a plain GET form is sent).
`components/MascotGuide.tsx` is the same file on every card site; only the examples differ.

- Inline in the hero, server-rendered, no layout shift. Never a pop-up, an overlay or a second prompt (one prompt per visit).
- One short wave on load and on hover, none under reduced motion. Neutral bubble that reads on dark and light.
- The h1, title, meta, URLs and order of the page are unchanged; the hero gains one line of text and three buttons.

Released at 09:57 UTC on 27 Nov, once the 8-hour gate opened (the first [deploy] [urgent] merge came within 8 hours of the 01:52 data build).

## 2026-11-27 — Black Friday mode runs to the end of TCGplayer's sale (owner)

The owner asked the same day for "a lot more effort this weekend into Black Friday and Cyber Monday … capture this
opportunity with TCG Player", so the bar (`lib/bf-mode.ts`, `BfModeBar`) no longer stops at 10:00 UTC on 28 Nov: it runs
until 04:00 UTC on 1 Dec, when TCGplayer's sale ends (11PM 30 Nov New York). Its label follows the weekend (Black Friday,
Cyber Weekend from 28 Nov 10:00 UTC, Cyber Monday from 30 Nov 05:00 UTC), and on Cyber Monday it links the Cyber Monday page.
Same place, same ✕, no pop-up; it still switches itself off with no build. Delete the files after the sale.

## 2026-11-27 — "Sale: 10% store credit" on the TCGplayer row while its sale runs (owner)

The first hourly read of Black Friday (27 Nov, 00:00 to 12:00 UTC) had buy clickers up 48% across the card sites, but TCGplayer
was only 9 to 20% of them, and the owner asked to "capture this opportunity with TCG Player". So TCGplayer's own row in every
product price table carries a small chip saying what its sale is (`TcgSaleChip`, 9AM 27 Nov to 11PM 30 Nov New York time,
`lib/bf-mode.ts`). It is drawn only in the browser after the clock is read, so cached HTML never shows it outside the sale. It
ranks nothing and marks no row the cheapest. Delete it with the bar after the sale.
Released at 17:59 UTC on 27 Nov once the 8-hour gate opened: the bar through Cyber Monday and the TCGplayer sale chip.

## 2026-11-27 — TCGplayer's sale card, once a visit, to the end of its sale (owner)

The owner asked for "a pop-up on every single website" for TCGplayer's Cyber Weekend sale, naming the 10% store credit and
"some items to get started". `TcgSalePopup.tsx` (drawn by `HolidayStrip.tsx` beside the Black Friday bar) is a small labelled
Ad card in the corner, or a short sheet along the bottom on a phone: no backdrop, nothing blocked, ✕ or Escape closes it for
good. It opens only while the sale runs (`tcgSaleOn`, 14:00 UTC 27 Nov to 04:00 UTC 1 Dec), nine seconds into a page, never
while a text field has focus or a key was pressed in the last five seconds, and only when it can take the visit's one prompt
slot. Its three links are this site's own tagged TCGplayer searches; no eBay and no Amazon (pop-ups are TCGplayer only). It
is off by itself when the sale ends. Not on Compare Empire, KaeYoung or ScentCompare: TCGplayer sells nothing they compare.

## 2026-11-27 — The rating card no longer asks on its own

Owner, 27 Nov: "make sure that users have a good experience … not too many pop-ups … the feedback pop-up on Rift Compare
can be taken down a little because we already have enough feedback". The rate-us corner card never opens by itself any
more (`AUTO_ASK = false`); a "Rate us" link still opens it. During Cyber Weekend the visit's one prompt goes to the sale card.

Released at 22:41 UTC: TCGplayer's sale card, owner asked for urgent releases.

## 2026-11-28 — Owner override of the deploy floor

The owner (28 Nov, 00:38 UTC): "Ignore the deploy limit. Just deploy them urgently." `scripts/vercel-ignore-build.sh` now builds a `[deploy]` commit whose subject also carries `[owner-now]` whatever the gap since the last production build. Only for a release the owner has asked for in those words; every other release keeps the 12-hour gap and the 8-hour `[urgent]` floor. Released at 00:38 UTC for the Cyber Weekend TCGplayer bar and pop-up.

## 2026-11-28 — Rarity hubs and the colour / type indexes get price-led snippets

Page scorecard of 23 Nov (Job D): /cards/rarity/lr-plus-plus (14 impressions, position 10.9), /cards/color (12, 7.8) and
/cards/type (16, 36.8) had no clicks. They now follow the trait hubs' rule of 2026-11-25 (`lib/hub-snippet.ts`): a rarity
hub's title and description lead with its dearest card and TCGplayer market price, then the priced range ("LR++ Gundam
cards: Wing Gundam Zero (EW) $3,910, 16 priced"); an index's title names its values largest first ("Gundam cards by
colour: Green, White, Red, Blue prices") and its description the three dearest cards, each with its value. Placeholder
markets ($999, $9,999, $99,999) are never put in a snippet. The scorecard's "noindex /cards/type" was not taken: it is
the type hubs' index page, linked from /cards, and a better snippet costs nothing; reread its position ~9 Dec. Grids
and tables unchanged.

## 2026-11-28 — The offer calendar: the sale bar and card keep running after Cyber Weekend

The owner, 28 Nov: the Cyber Weekend bar and TCGplayer's sale card brought a record day of TCGplayer earnings, so "keep the
banners going and the pop-ups going" after the sale. From the end of TCGplayer's sale (`BF_MODE.end`, 04:00 UTC 1 Dec) the same
bar, and on the card sites the same card, carry `lib/offer-calendar.ts`: the season in New York time (Christmas from 1 Dec, last
orders from 14 Dec, after Christmas from 26 Dec, the new year 1-7 Jan, everyday deals the rest of the year), a site's own dated
event when it names one, our own page for each, and only a partner offer its own help pages state as standing (TCGplayer: free US
shipping on Direct orders over $50, help.tcgplayer.com "Buying from TCGplayer Direct", read 28 Nov). Never an invented discount,
code, credit or countdown (`tests/offer-calendar.test.ts`). The card keeps its rules: once a visit, the visit's one prompt slot,
never while typing; after the sale its ✕ keeps it away for 7 days instead of for good. Both re-read the clock in the browser, so the
switch needs no build. Change a partner line only after reading its page again.

## 2026-11-29 — Prime Protector is asked for prices as Austria

Prime Protector (primeprotector.at), one of the 62 eurozone shops of the EU sweep (#261), failed the import's currency check
every day since 26 Nov: asked with `?country=ES` (the eurozone default in `countryOf`) its Shopify Markets answers in US
dollars, so the import refused it ("store charges USD, but is configured for EU"). MTG Compare asks it as `AT` and reads its
173 listings in EUR. Its row now carries `country: "AT"`; every other eurozone store keeps ES (`tests/store-country.test.ts`).
The currency check is unchanged: if Austria ever answers in another currency the store is refused again. The same row in
YGO Compare and BandaiCompare has the same failure (noted for those sites; this change is Gundam's only).

## 2026-11-29 — European shops' words for a box, a pack and a starter deck

The 26 Nov EU sweep added shops that read fine but matched nothing: 45 on Gundam. Their titles were English, but
said "Display" (or "Display Box", "Boosters Box") for a booster box, a bare "Booster" for one pack, and "ST07" for
"Starter Deck 07". `sealedTitle` in `lib/import/match.ts` now spells the type out before `matchSealed` reads the
title, and only when the title names no type the catalogue knows: a lone singular "Booster" with no count, box or
event word is a pack; one unlettered ST code adds its number. A card number (`ST05-015`), several codes or a
Gundam Assemble set (`ST07A`) adds nothing, and "Display Case" stays unread (it can be an acrylic case). Every
other check (set, name, code, the price band) is unchanged, so it can only find products the title already
names. On the probe's sample titles: 290 unmatched before, about 190 after, none of the earlier matches changed.
`tests/match.test.ts` carries each format.
The same read found "(DE)", "(FR)" and "(IT)" inside `isForeign`'s `\b…\b`, where a bracket after a space never
matches; `FOREIGN_TAG` reads a bracketed language tag on its own ("(EN/DE)" stays a two-language listing).

## 2026-11-30: LAST CHANCE on TCGplayer's final day (owner: "make it bright and flashy, very urgent")

Cyber Monday in Sydney (owner, 2026-11-30): "a pop-up on all our websites … last day to get 10% store credit for every TCG player
purchase … moving … last chance, last chance". From 2026-11-29T20:00Z (`BF_MODE.lastChance`) to the sale's end (04:00Z 1 Dec) the
existing TCGplayer card (`TcgSalePopup`) turns into the LAST CHANCE card: a red scrolling "LAST CHANCE" marquee, a flashing border, a
"Sale ends in 31h 05m 09s" countdown that ticks off the real clock and removes the card at zero, and TCGplayer's own two or three
tagged links. The bar's chip flashes LAST CHANCE on the sites that carry the sale link. Facts claimed are only TCGplayer's own (10% store
credit, 11PM New York time on 30 Nov, from its Impact affiliate email of 17 Nov and its banners). It keeps every UX rule: once a visit
(the same prompt slot), never while the visitor is typing (opens 5 s in rather than 9), no backdrop, nothing moved, no eBay or Amazon
link, affiliate tags untouched, `prefers-reduced-motion` stops the movement. One deliberate exception to "closed for good": the earlier
✕ does not keep THIS card away, because the final push is a new message; its own ✕ keeps it away for six hours. The offer calendar
takes over after the sale as before. The files can lose the last-chance code after 1 Dec. `tests/bf-mode.test.ts`.

## 2026-11-30 — The offer calendar knows the year's named shopping days (owner)

Bill (2026-11-30): "make sure we are prepared for these". `offerPhase` (lib/offer-calendar.ts, the same file in every site) now
names the shopping days that have a fixed rule: Black Friday to Cyber Monday (from 2027, the day after the fourth Thursday of
November; the year BF_MODE runs TCGplayer's own sale it keeps the slot), Green Monday (second Monday of December), Boxing Day,
Lunar New Year (published dates in `LUNAR_NEW_YEAR`), Valentine's Day (9 to 14 February) and Singles Day (11 November). The
chip and the TCGplayer card's headline follow it; the words still claim only TCGplayer's standing offer. A sale whose dates its
organiser announces each year (Prime Day, Click Frenzy, EOFY, a partner's own promotion) is never guessed: a standing weekly
watch adds it as a site's OfferEvent or a new BF_MODE once it is published.

## 2026-11-30: The sale card sits above the buy bar on phones (Click Integrity)

TCGplayer's sale card (`TcgSalePopup`) is fixed to the foot of a phone screen at z-index 60, exactly where the product page's quick-buy
bar sits, and it stays until ✕: it hid the bar's buy button. On DexCompare, phone store clicks per visit fell from about 0.50 to 0.30
(and 0.18 under LAST CHANCE) from the day the card shipped, while TCGplayer clicks only rose from 0.05 to 0.10. Now, while the bar shows,
the card's bottom edge sits above the bar (globals.css): both stay on screen, and the card's rules (once a visit, never while typing, ✕)
stand. Owner, 2026-11-29: deploy sale work urgently and ignore the deploy limits. `tests/tcg-card-buybar.test.ts`.

## 2026-11-30 — The TCGplayer sale card never covers a bar at the foot of the screen

On phones the sale card (TcgSalePopup) is a sheet along the bottom at a high z-index. On Dex it hid the quick-buy bar from 28 Nov and phone store clicks per visit fell by about a third (Click Integrity). While the card is open it now checks the bottom edge every 600 ms. Any fixed or sticky bar there (a quick-buy bar or a dock) lifts the card above it. The same code is on every card site, because each has its own bottom bars. Rides the next release: the CSS lift (Click Integrity, same day) already shipped for the quick-buy bar, and its !important rule wins where both apply.

## 2026-12-01 — Premium keeps the ads (owner)

The owner found that "no ads" was a Premium perk while most new accounts were on a free pass or the free week, so those visitors saw no eBay or TCGplayer links at all. Those ads are useful to a buyer and are the sites' income, so **members see every ad**. The `data-adfree` flag is never set now (the boot script is empty, the sync only clears a leftover one) and every "no banner ads" / "ad-free" line is gone from the Premium copy. The pop-up rules still hold: one a visit, never while typing, no eBay or Amazon in pop-ups.

## 2026-12-01: The sale bar's paid link is its button

Owner (1 Dec): "make the see the deals underlined and the ad the actual button for all sites". The partner link (eBay Daily Deals or
TCGplayer's standing offer) is the yellow pill with its "Ad" label inside; our own deals page is an underlined link. Released urgently on the
owner's go (decision card, 1 Dec 07:36 UTC).

## 2026-12-02: "Share this deal" button retired

The group-chat share button under the best price (DropShare, 23 Nov) logged 2 shares and 0 visits from its links across all nine card sites from 23 Nov to 2 Dec, including Black Friday and Cyber Weekend. Product & UX rule (24 Nov handover): near zero after Cyber Weekend means remove it to cut clutter (UX guard, Bill 23 Nov). The component and its mount are gone; the text helpers in lib stay (tested, cheap) in case a share idea comes back as a test. The regular Share button is unchanged.

## 2026-12-02: every visitor sees the ads, on every page

Owner: "every single user must be able to see the ads", signed in and Premium included. The layout's `AdRouteGate` hid the gutter column and phone dock on Premium, account, sign-in, collection, watches and giveaway pages, and those pages drew no banner. Removed `AdRouteGate` and `lib/ad-free-paths.ts`. Pages that draw their own banner are listed in `lib/own-banner-paths.ts`; every other page gets the same banner from the layout (`SiteBanner`). The once-a-visit pop-up already lived in the layout. Nothing depends on who is visiting (`tests/every-visitor-sees-ads.test.ts`). Rules unchanged: one prompt per visit, never while typing, no eBay in pop-ups, no Amazon in pop-ups or the strip, never in the app.

## 2026-12-03: eBay, TCGplayer and Amazon lead the one price table again (owner)

Owner, 2 Dec (all sites): "eBay and TCGplayer should behave exactly like the other store prices … except they have an extra best price tag
(if they are), are always shown on top, and have coloured buttons." This reverses the 2026-12-02 "cheapest first, marketplaces in a labelled
block below the stores" (BUG-02, `below` in `PriceTable.tsx`). `lib/price-rows.ts` `display` is again the pinned eBay and TCGplayer rows
first, then a stale marketplace row, then the stores by delivered total, then out of stock; Amazon (a live price from its own API only, never
a non-API number) sits right under the last pinned row. The Best price tag stays on the truly cheapest row, whichever it is. Rows keep the
store layout, cart button, stock age and the "Ad" label; eBay and TCGplayer keep their blue buttons. Links, tags and rel="sponsored" unchanged.

## 2026-12-03: The pop-up advertiser test, TCGplayer's card against live eBay listings

The owner (2026-12-03): "change the pop up ad from TCGplayer to eBay listings across all sites and see if that gives us more
revenue". An explicit, one-off override of the standing "no eBay in pop-ups" rule, for this test only. Only a split can show
whether eBay earns more, so it is 50/50 by visitor, not a switch (RiftCompare DECISIONS.md, 2026-12-03, has the full entry).

- `lib/popup-arm.ts` + `lib/popup-ab.ts`: the corner card (`TcgSalePopup`) is `tcg` (today's) or `ebay` for half the visitors,
  sticky in localStorage `pop-arm`, 3 Dec 03:00 to 10 Dec 03:00 UTC (`POPUP_TEST`), then everyone is back on TCGplayer's card.
  The eBay arm keeps every rule of the slot (once a visit, never while typing, the visit's one prompt, no backdrop) and shows up to
  four live eBay listings from this site's own day-old eBay data (cardAds tiles through /api/popup-ebay): no new eBay call. Labelled "Ad · eBay", rel sponsored,
  its own EPN placement (`from=ebay_popup` on /go), never Amazon. A market with fewer than two listings shows TCGplayer's card and is recorded
  `ebay_empty`. The last-day Cyber Monday card is never part of it.
- Measured with `popup_shown {arm, site, market}` and `popup_click {arm, site, kind}` (3 properties each) and the networks' own
  custom id per placement; read on 6 Dec (first) and 10 Dec (earnings per exposed visitor). Keep eBay: `popupArm()` returns `ebay`.

## 2026-12-03: The Premium trial copy is gone (owner)

Owner, 3 Dec: the Premium card trial converted badly and the free week / 3-day pass already give a taste, so it is off network-wide. RiftCompare's checkout (which this site's Premium panel opens) now charges the plan at once (TCGEmpire, `PREMIUM_TRIAL_DAYS` = 0), so every "14 days free", "Start free trial" and "not charged until day 15" line here is replaced by plain Premium copy (US$4.99 a month or US$39.99 a year, cancel any time). Trials already running are unchanged. Merge with the TCGEmpire change so the copy and the checkout agree.

## 2026-12-03 — Pop-up ads off on every site (owner)

Bill (2026-12-03): "are the pop up ads getting any clicks on our websites? if not then get rid of them as they cause annoyance".
Measured in Vercel Web Analytics and the earnings tags. Since TCGplayer's sale ended (2 Dec 06:00 UTC to 3 Dec 21:00 UTC) the
corner card brought 9 buy clickers across Rift, OP, MTG and Dex together (Rift 0, OP 2, MTG 2, Dex 5) against about 640
buy clickers on those sites; the eBay vs TCGplayer test (from 3 Dec 03:00 UTC) showed the card to about 500 visitors for 5
clicks (1%: TCGplayer arm 3, eBay arm 2), far too few to ever read by 10 Dec. In 30 days, pop-up tags carried 5 TCGplayer
sales (A$52.54, nearly all in the Cyber Weekend sale) and no eBay sale; the deals pop-ups (KaeYoung, Scent, Figure, Compare
Empire, Cam, Motor, Wargame, Wax) and BrickCompare's corner promo send no click event and carried no tagged sale. Threshold:
a pop-up stays only if at least 2 in 100 visitors who see it click, or it earned A$20+ in tagged sales in the last 7 days
outside a sale. None passed, so the switch (`CORNER_CARD_ON` / `DEALS_POPUP_ON` / `PROMO_POP_ON`) is false. The sale bar,
in-page offers and price rows stay. The test ends early with no winner. Turn one back on only for a real sale, and measure it.


## 2026-12-03: Ad placements that get no clicks are switched off (owner)

Bill (2026-12-03): "can we also remove any of the other ads that aren't getting clicks pls", after the pop-ups went the same day.
Measured over 19 Nov to 3 Dec in Vercel Web Analytics (buy_click by placement) and over 30 days in the earnings tags. The banner
pairs, gutter columns, phone docks and strips drew about 1 clicking visitor per 1,000: DexCompare 21 of 20,352 visitors for its
banner pair and 15 for its gutters, MTG Compare 23 of 41,525 and 5, RiftCompare 18 of 6,473 and 4 (dock 3). Their 30-day earnings
across every site were about A$70, most of it in the Cyber Weekend sale; most sites' blocks earned nothing. The bar is the pop-ups'
one: a placement stays only at 2+ clicks per 100 viewers or A$20+ a week outside a sale. None of these passed, so each has an
`*_ON = false` switch at the top of its component (mounts left in place, so turning one back on is one line). What stays: the price
rows with eBay and TCGplayer at the top, the sale bar, the quick view's eBay and TCGplayer pair where it earns (DexCompare: 186
clicking visitors and about A$100 in 30 days), and the heavy-ad test's own placements until it is read on 10 Dec. Ads that stay are
shown to everyone, Premium included.

## 2026-12-04: The offer bar shows only on dated sale days

Owner, 2026-12-04 ("yep lets change it then please"), after the 3 Dec read of the top bar. Over 30 days the bar's paid
TCGplayer button drew about one click per 1,000 visitors (Dex 6 of 9,184 visitors in the sale and 4 of 5,977 after it,
MTG 4 of 4,830 and 1 of 1,914, Rift 4 of 961 and OP 3 of 355 after it). Its tagged earnings were A$0. What the bar was
worth came from sending visitors to the deals pages during the sale (Dex deal pages ~1,100 visitors with 287 buy
clickers, MTG ~950 with 112), and that traffic fell away once the sale ended.

So `offerBarDue` (lib/offer-calendar.ts) now decides whether the bar shows at all. It shows for the site's own event,
on a named sale day (Black Friday, Cyber Monday, Boxing Day), or, on a TCGplayer site, while TCGplayer's Christmas
order-by date is still ahead. Any other day there is no bar. `offerBarPaid` allows the paid button only beside that
order-by date. The TCGplayer sale card (pop-up) is unchanged. This replaces the 28 Nov rule that the bar runs all year.

## 2026-12-05: Paid rows blend in as ordinary price rows

2026-12-05, owner (Bill): paid rows blend in as ordinary price rows at the top; only the Best price tag and a small Ad tag remain; no coloured or larger pinned rows.

The eBay, TCGplayer and Amazon rows keep their place above the stores and wear the store rows' button classes (`btn-primary` for the cheapest, `btn-soft` otherwise). A paid row is never tinted, and the blue TCGplayer and "Ad" buttons are gone from the table. The "Sponsored" labels on the strips near the table are now "Ad".

2026-12-05, owner (Bill), round 3: the leftover paid buttons match the store rows. The card buy bar, eBay and TCGplayer nudges, the eBay callout, the sealed quick-buy and the gutter and inline ads use the store button classes with only the small Ad tag. Paid links no longer take eBay blue or the loud green. Arm CSS and "Sponsored" aria labels are unchanged.

## 2026-12-06, owner (Bill): side rails, two TCGplayer tiles either side of wide pages

The gutter column is replaced by two rails: two TCGplayer tiles on the left and two on the right of a wide window, from the same CDN-held picks as before (no new request, no eBay, no Amazon). Blended into the page (no card, no border, no background), the "Ad" label in 8px print, absolutely placed so nothing moves (CLS 0), browser only (no server markup change), never on phones or in the app. `GUTTER_ADS_ON` is back on (owner, 2026-12-06), overriding the 2026-12-03 switch-off.

The gate stays where the page leaves room: 1900px here (1392px content), not the 1440px asked for, because at 1440px the rails would have to overlap the content.

## 2026-12-07: No left sidebar, one plain home hero, no hover sheen

Owner (2026-12-06, and the 7 Dec ask to bring every non-flagship site to RiftCompare's and DexCompare's simplicity): "very
simple, one big hero … top navigation only (no sidebar), no hover shine, nothing clunky".

- The left sidebar (`SideNav.tsx`) is no longer mounted (`layout.tsx`). The header's menus carried the same places already; they
  now start at `xl` (1280px) rather than `2xl`, so a laptop that lost the sidebar keeps the sections in the top bar. To keep
  Sign in on the row, the Premium pill steps aside between 1280 and 1700px (it is in the menu and on the account page).
- The home hero is one plain column: headline, the sentence, the search, Penny, the region row and six plain ways in (All cards,
  Sealed, Gunpla kits, Deals, Sets, Pre-orders: what the sidebar led to). The targeting reticle, the sparks, the trending chips
  and the two featured boxes are no longer mounted; the products start straight under the hero. URLs, title, description, h1
  and the h2 outline are unchanged.
- The light that crossed a product tile on hover is gone; the small lift stays.
- `tests/shell.test.ts` and `tests/lively-look.test.ts` pin it.

## 2026-12-07: Two blog posts on what buyers are clicking (owner: more guides on every site)

`/blog/blazing-fist-gd07-pre-order-prices` and `/blog/stardust-trails-vs-freedom-ascension-booster-box`, picked from the 7-day buy
clicks in `data/demand.json` (the Stardust Trails and Freedom Ascension boxes lead) and the next release in the catalogue. Every
figure is a price token; the Blazing Fist post claims only the name, code and TCGplayer's listed date, no card list or chase cards.

## 2026-12-07 — Advertise with us: Bronze, Silver and Gold packages for companies

Owner: "an advertise with us page and tiers for companies ... priced appropriately for pretty much all of our websites ...
connected with Stripe". He approved the prices the same day.

- `/advertise` (in the footer and the sitemap) is the companies' page: this site's real 30-day audience, the one ad format,
  the three packages with their prices, the rules and the questions, with FAQPage, Service and BreadcrumbList data. It
  links no other site of ours.
- This site stores nothing and takes no payment: the forms post to RiftCompare's shared service (as the price alerts do),
  which opens Stripe Checkout, holds the card until the owner approves the ad, and publishes approved ads in a feed.
- `components/advertise/` and `lib/advertise/` are copies of RiftCompare's files (`Specifxx/TCGEmpire`,
  `components/advertise/`, `lib/sister-ads/`): prices and audience numbers change there first, then here. The charge is
  always RiftCompare's price, shown again on Stripe.
- One advertisers' box above the footer (`SponsorAds`), drawn in the browser from that feed, nothing while there are no
  ads: Bronze on browse pages, Silver also on the home page, Gold also on product pages and first. Always labelled Ad,
  never in a price table, never a best price or a deal, never changing store order.

## 2026-12-08: TCGplayer side rails show sealed products, most popular first

Owner, 8 Dec: "for the TCGplayer banner ads can we have it all be sealed products instead of cards? And make it most popular first
at the top for both sides." The live TCGplayer ad is the pair of side rails (`GutterAds.tsx`; the banners and the dock are off). The
layout now passes `sealedRailAds(14)` (`lib/card-ads.ts`): sealed products only (no inserts) with TCGplayer's in-stock row, market
price and a photo, ordered by `rankItems` over `productFacts` (lib/home-demand.ts: page views and buy clicks from data/demand.json
times what a click can earn) with exploration off. The rails deal the ranked tiles alternately (`splitSides`): first top left, second
top right, five a side; no tile is held back for the switched-off banners (`pastBanner` is gone). Links (`/go`, `gutter-tcg`), the
tiny Ad label and the width gate are unchanged; the on-page card strips (`cardAds`) are untouched.

## 2026-12-08: TCGplayer side rails rank by strict popularity

Follow-up to the entry above (owner: "most popular first"): the rails' order is now page views + buy clicks × CLICK_WEIGHT from
data/demand.json, highest first. The home-rank value (price, stock, newness) only breaks ties and orders products nobody has viewed
yet, so a dear or new product no longer jumps a more viewed one.

## 2026-12-08: A phone TCGplayer strip where the side rails don't fit

Owner, 2026-12-08: "TCGplayer earnings have dropped and I think it's because the ads aren't showing on mobile phone. We need to find
a way to show more TCGplayer ads on mobile and deploy immediately." He was right that phones saw none: the side rails (GutterAds) draw
only from 1900px, and the in-page banners and the dock have been off on every width since 2026-12-03. (The 8 Dec Impact read puts most
of the drop on the end of TCGplayer's Black Friday sale; this closes the phone gap either way.)

- Below 1900px the InlineAds mount points (already placed below each page's content: never under a hero, above a price table or beside
  a buy button) draw ONE block, `PhoneTcgAds`: sealed products on TCGplayer, most popular first, up to 8, scrolling sideways. The
  tiles are the rails' own list: the layout computes `sealedRailAds(14)` once and hands it to GutterAds and to `PhoneTcgProvider`,
  so both orders are identical. No new page placement, no eBay, no Amazon, no pop-up, nothing fixed.
- Small "Ad" label, rel sponsored through /go under `<page>-phone-tcg` (`-phone-tcg-all` for Browse), so its clicks read alone.
  The server sends an empty box of its height, hidden from 1900px up by CSS (CLS 0, nothing for crawlers). Kit pages get none.
- READ 22 Dec: phone-tcg clicks per 1,000 narrow visitors against the 3 Dec bar (2 clicks per 100 viewers or A$20 a week). If it
  is under the bar, `PHONE_TCG_ON = false` turns it off. `tests/phone-tcg-ads.test.ts` pins it.

## 2026-12-09: Long price lists: the cheapest ten, then the tools (ported from DexCompare)

Owner, 9 Dec: "some items have 100+ price rows … optimise and allow users to filter whilst keeping our eBay, Amazon and TCGplayer ones
visible". DexCompare measured it (88% of its buy clicks on products with 50+ store rows); here 1,094 products (cards and kits)
have 13+ offers across markets (most 125). Same rules as DexCompare's entry (`lib/row-filter.ts`, `components/RowFilter.tsx`),
drawn in `PriceTable`: on the full page only (not the quick view's cap, not compact lists), from 13 store rows the pinned eBay,
TCGplayer and Amazon rows stay untouched, then a tools bar (Find a store, In stock on by default, Free shipping where known, and
"N in stock · low to high"), then the cheapest ten in-stock stores and "Show all N". The In stock chip replaces the out-of-stock fold
on those tables. Paid and stale TCGplayer rows are never filtered; order, Best price and Ad tags unchanged. One `rows_tool` event a
visit per tool.

## Phone ads at the top, in the first screen (2026-12-10)

Owner: "Mobile phone ads for our websites must be near the top … not near the bottom … should appear without having to scroll."
The phone TCGplayer strip of 2026-12-08 sat under each page's content, so phones saw it only after scrolling. Below md (768px) a
compact 116px row now sits at the top of every page, under the header (`PhoneTopAd`): the same rails' sealed picks, most popular
first, small Ad label, rel sponsored through /go under `<page>-phone-tcg-top`, height reserved in the server HTML (CLS 0), never
fixed, TCGplayer only. The lower strip now starts at md, so a phone sees one TCGplayer block. Placement only, no copy or URL change
(Google's spam update runs to about 22 Dec). Read with the 22 Dec phone read: `-phone-tcg-top` clicks per 1,000 phone visitors.

## 2026-12-11: Free listing, paid Store spotlight on all eight card sites

Owner (card, 11 Dec): stores that ask to be listed are listed free (after the usual checks) and asked for a link back; the one
paid extra is the Store spotlight, now on all eight card sites together (DexCompare, MTG Compare, OP Compare, RiftCompare,
TCG Prices, Lorcana, Gundam and Cyberpunk Compare), US$49 per four weeks after four free weeks, same price as before. No
one-time listing fee: "stores pay to be included" would need its own disclosure and would cut coverage. Paying never skips a
check, the box is labelled Ad, sits under the price table, never changes the order and is never called the cheapest. The
List your store page now says so (free listing, three months of trading, a shop we can read, link back within 14 days, the
Spotlight and its form), and the how-we-make-money copy names the Spotlight. RiftCompare's shared service
(`lib/sister-ads/spotlight.ts` `SPOTLIGHT_SITES`) holds the list; every site's box is the same `StoreSpotlight.tsx`.

## 2026-12-11: One-off Premium passes on the Premium page, and no trial copy left

Owner (11 Dec): "once-off premium access, like one day premium access for like $1 … 1 day access, 1 week access … like gym
memberships … on all of our compare websites", and no trials on any subscription. The shared Premium service (RiftCompare
DECISIONS.md, same date) now sells a Day Pass US$0.99, a Week Pass US$2.99 and a Month Pass US$6.99 to every member not on a
subscription: one Stripe payment each, never renewed, time added to the end of what is left. Here `PassOffers.tsx` draws the
passes the service sends (title, price, line), so a price changes only there: signed-in members get their own list from
`/api/sister-premium/status`, signed-out visitors the public `/api/sister-premium/passes` and a "Sign in to buy" button. A
member whose Premium is a pass (`source: "pass"`) sees "Your Premium pass", the end and the time left, no Manage billing
(there is nothing to bill), and can add time; a cached membership stops the minute its end passes (`stillActive`). The plan
notes no longer say "after your 14 free days": checkout has charged at once since 3 Dec. The funnel event keeps its name
`premium_trial_click` so the reads stay comparable.

## 2026-12-11: A pass holder can subscribe from the member card, and a repeat purchase shows its new end

Review of the one-off passes (same day). The shared Premium service always let a pass holder subscribe, but the member card had
no button for it: it now offers "Subscribe for US$4.99 a month or US$39.99 a year" under "Add more time". After paying while
already Premium (more pass time, or a plan), the page reloaded at once on the cached end and could show the old one for up to an
hour; it now waits for the new end or source. A cache written before the `source` field is asked again, as the comment said.

## 2026-12-11: The Premium plan card, its passes and the price-rise note are on the first screen

- **Owner, 11 Dec:** "the actual prices and plan and note that premium is increasing is at the very top so people can see it
  without scrolling … there should also be one off passes - it should look like how riftcompare does it"; "could be another
  tab here that says one off passes, and also have the note that premium is increasing soon there".
- **The card** (`PremiumPanel`): the price-rise note first (`PriceRiseNote`: Premium rises to US$5.99/month or US$49.99/year
  for new subscribers on 1 January 2027, the shared service's decision of 8 Dec, RiftCompare DECISIONS.md; hidden from the
  cutover, 31 Dec 13:00 UTC, on), then the tabs **Monthly / Yearly / One-off pass**, the price, the button, a "or a one-off
  pass from US$0.99" link to the tab, then the features. `?plan=passes` opens the tab (the way back from signing in to buy).
- **The passes** (`PassOffers`) are stacked rows, name and length on the left and one button carrying the price on the right:
  the three side-by-side cards squashed the price into the name and the button into three lines in the card's column.
- **The page** puts the card beside a short title on a desktop and straight under it on a phone; the sentence, features and
  comparison follow it. A member still sees their own card. No trials, passes never renew, Premium keeps ads, the cheapest
  price is never paywalled.

## 2026-12-12: Premium page review fixes (the plan stays on a phone's first screen; the card follows the price rise)

Review of the 11 Dec change that put the plan card, the passes and the price-rise note at the top of `/premium` (owner: "at the very top so people can see it without scrolling"), run at 390px and 1440px.

- **The phone top ad strip is off on `/premium`** (`PhoneTopAd`): at 390px it sat above the plan card and pushed the price and the button off the first screen. Every other page keeps it (owner, 2026-12-10).
- **The plan card shows the new prices from the rise** (`usePremiumRisen`, `PLANS_RISEN`): from 31 Dec 2026 13:00 UTC the shared Premium service charges a new subscriber US$5.99 a month or US$49.99 a year, and the card kept saying US$4.99 and US$39.99 ("−33%") once the note had hidden itself. It now reads US$5.99, US$49.99, US$4.17 a month, "−30%" from the same instant. Still to do before then: the other places that spell the old price (`PREMIUM_PRICE_LINE`, the account hub line).

## No pop-up ads for Premium members (owner, 2026-12-13)

A paying member wrote in, angry that a TCGplayer pop-up kept coming back. Owner: Premium members (plans, passes, lifetime and
granted Premium) never get a pop-up ad. `NoPopupsForPremium` wraps every pop-up surface (the takeover tests, the sale / eBay
pop-up card, the deals pop-up, the floating phone dock) and renders it only once the browser knows the visitor is signed out or
free. Price rows (eBay, Amazon, partners) and the in-content ad block still show to everyone: the 2026-12-02 "Premium sees all
ads" rule now excludes pop-ups. /premium lists "No pop-up ads". Ad test reads (takeovers, pop-up arms) now exclude members.

## 2026-12-14: Fetch TCG is a paid row, pinned under Amazon (owner)

Owner: "Because we can now make money from fetch we should move it higher on the price rows." Fetch TCG opened its referral
programme to us (Dhanish Semar, written terms 14 Dec): one code for all our sites, BCOMPARE, added to any Fetch page as
`?invitedBy=BCOMPARE`; 50% of Fetch's fees on each new customer who signs up through it, for 6 months, capped at $250 a person;
sign-ups and earnings in Fetch's affiliate portal; paid monthly by Wise on request. This reverses the 2026-11-12 "ordinary store
row, we are not getting paid" rule. In Australia the Fetch row now sits with the paid rows, right under Amazon's (or the last pinned
row), with the small Ad tag, outside the price order and never "Best price" (it shows "+N% vs cheapest" when it costs more, like the
other pinned rows). Its button goes through /go (buy_click, source `fetchtcg`), which adds the code and `utm_source=<domain>`,
`utm_campaign=<sub id>` (`fetchAffiliateUrl`, lib/affiliate.ts). Fetch counts sign-ups by code, not by site, so our buy_click events
are the per-site split. `tests/paid-rows.test.ts`, `tests/fetchtcg.test.ts`.

## 2026-12-16: the takeover pop-up on Gundam Compare

Owner, 16 Dec: "apply the optimal recommendation to all our other sites too", "deploy these urgently. All sites should have popups"
(TCGplayer and eBay here), "Turn them on - the core update is not important". The shared kit (`lib/takeover-kit.ts`,
`components/TakeoverKit.tsx`, the same files on every site; DexCompare's "h3" rules: every page, 5 s close lock, once more 45 s after
a close, at most 12 a visit, never while typing, never Premium, never Amazon) through `components/SiteTakeover.tsx`, 16 Dec to 16 Jan
2027. Each browser gets TCGplayer (the rails' sealed products, /go from=takeover-tcg) or eBay (the import's listings through
`/api/popup-ebay?k=takeover`, else a search per product; /go from=takeover-ebay), 50/50, kept. Off: `SITE_TAKEOVER_ON = false`.

## 2026-12-17: boxes first, on the home page and on every card page

Owner, 17 Dec: "Let's use the sealed lever please. Put a lot of focus on boxes and cases and try to make people click those buy
links." ~91% of TCGplayer commission across the sites came from sealed pages; a box order earns several times a single.
- Home: the sealed shelf (booster boxes newest first, then each set on pre-order) now sits straight under the hero, ahead of the most
  popular cards (`tests/shell.test.ts`). Reverses the order of 2026-11-20 for this one section.
- Card pages: under the price comparison, "Chasing this card? Open <set>": the set's booster box and case (`lib/open-set.ts`, never a
  single pack, only products someone sells), each with a buy button. `SealedQuickBuy` `paidFirst` makes that button TCGplayer's when
  it stocks the product and names a cheaper local store beside it; set pages keep the cheapest local store first. Click source
  `card_set_sealed`.
No A/B test: the site's traffic would not read one inside a month. Read `card_set_sealed` clicks and TCGplayer orders on 7 Jan 2027.

## 2026-12-17 — A member still sees the plans on /premium

Owner, 17 Dec: "for all our sites we should still have the prices and page home despite saying you're premium so people have
the option to change plans etc". A member saw only their membership card. Now the plan card (Monthly / Yearly / One-off pass,
today's prices) sits under it, their plan marked "Yours" (read from the shared service's `api/sister-premium/plan`). A member
checkout would refuse never gets a checkout button: their plan reads "Your current plan", a monthly plan gets "Switch to yearly"
(an in-place Stripe update through the same route, never a second subscription), anything else opens billing. A pass holder,
whom checkout accepts, keeps the ordinary buttons and the price-rise note; nobody already paying sees that note. Passes a member
cannot buy show as prices only. `tests/premium-member-plans.test.ts`; RiftCompare DECISIONS.md, 2026-12-17.

## 2026-12-18 — Sealed only, the Dex / MTG Compare way (owner: "switch lorcana compare, gundam compare to the dex/mtg engine")

**Owner, 18 Dec:** "can we also switch lorcana compare, gundam compare to the dex/mtg engine pls - and see how it performs".
This site has had the Dex / MTG Compare engine's look since 2026-11-04; what it still did differently from DexCompare and MTG
Compare was single cards. It stops, as YGO Compare did on 2026-11-06 (YGO's DECISIONS.md) and BandaiCompare on 2026-11-08.

**Why.** In the 28 days to 17 Dec (`data/demand.json`, Vercel `buy_click`), 3 of about 104 buy clicks were on card pages; kits
took 57 and sealed 44. Card pages and card hubs were most of the page views, and the November core update had already taken
their Google traffic: thin card pages are the type it removed here. ~91% of the network's TCGplayer commission comes from
sealed pages.

**What.**
- `SITE.sealedOnly`: the import drops every card after slugs are settled (a sealed product's slug never changes) and writes each
  card to `data/public/culled.json`, so `/card/<card>` 301s (Next's 308) to its set, or `/sealed` (an entry of "") when the set
  has no sealed product. No card URL 404s. Gunpla kits (`SITE.kits`) are untouched.
- A set page is the set's booster boxes and sealed ("<set> Booster Box & Sealed Prices"); a set with no sealed product 301s to
  `/sealed`. The home page leads with "Gundam Booster Box Prices".
- `/cards` stays, as the search results page (the WebSite SearchAction, the sister sites' search links and the search box land
  there), searching sealed and kits, `noindex, follow`. The card hubs (`/cards/<facet>/…`, `/cards/rarity/…`), the four card
  tools and the nine guides that were card price tables 301 from `next.config.js` (`RETIRED`, 16 rules).
- Nav, footer, sitemap, llms.txt, the Price Duel and the search box speak of sealed and kits only.
- Kept as they were: Premium, the takeover pop-up, EPN campaign 5339155912 with `gundam` customids, TCGplayer through Impact,
  Amazon, the ad rules, the daily `[deploy]` price release and live data. eBay: the card pass simply has no cards; kits keep 450.

**Measure** (read 7 and 14 days after the first release with this code): buy clicks and page views from `data/demand.json`
against the 28 days to 17 Dec (104 buy clicks: kits 57, sealed 44, cards 3), the network earnings dashboard's Gundam line, and
Search Console clicks.

## 2026-12-18: Boxes and cases everywhere (owner)

Owner, 2026-12-18: "yes we need boxes and cases everywhere please" (plan `/mnt/project-files/strategy/boxes-cases-plan-2026-12-18.md`,
built across the network in one pass; RiftCompare TCGEmpire #1104 holds the reader and the full write-up).

- `src/lib/sealed-rank.ts` (byte copy in every card repo): popular SET first, then case, box, bundle inside the set; only products
  with a live paid price; a case's box count only from its own title (`caseCount`), never guessed.
- The side rails (`sealedRailAds` in `card-ads.ts`) follow it. Search (`/api/search`) also returns `lead`, that set's case and box,
  which the browser puts first for the programme's "on" arm only: one CDN copy for everyone.
- The holdout: `bx-arm` in localStorage, on 80 / hold 20, from Tue 22 Dec to 16 Jan, then hold 5% (`lib/bx-boot.ts`, set in
  `<head>` before paint with the Vercel Analytics queue so on-load events are not dropped). Event `bx` k=<arm>:seen|sealed|buy|paid|case;
  `buy_tier` {k, placement} beside `buy_click`, which is already at Vercel's property cap. `.bx-only` blocks are hidden for the hold arm.
- Read: TCGEmpire `lib/earnings/experiments.ts` line `bx-all` (sequential); remove anything whose paid clicks per visitor fall.

## 2026-12-18: Advertising prices cut to the rate rule (owner: "way too expensive ... around $50 a month")

The copy in `src/lib/advertise/` follows RiftCompare (TCGEmpire DECISIONS.md, same date): Bronze US$1.50 per 1,000 monthly
visits, ending in 9, min US$19 (Silver 2x+1, Gold 3x+2, all nine 40% off); single listing US$19 a week; Store spotlight US$49;
shops may pay on results through their own affiliate programme. Prices only change in RiftCompare first, then here byte-for-byte.

## 2026-12-18 — The takeover is TCGplayer only

Owner, 18 Dec: "TCG player is our biggest lever … the pop-up ads should be more focused around TCG player." The takeover kit's arms
were TCGplayer and eBay 50/50 (plus the holdout) from 16 Dec. Takeover tags 12-18 Dec across the network: TCGplayer tiles A$191.56 from
14 orders against eBay tiles A$29.98 from 4; tile clicks per browser shown 16-18 Dec, Rift 3.5% against 1.4% and OP 3.2% against 2.6%.
`SiteTakeover.tsx` now offers TCGplayer only. The holdout stays, so the pop-up's net effect stays readable; a browser that kept "ebay"
is dealt again (`kitArm`). No Amazon, the Ad tag, the close lock and the window are unchanged.

## 2026-12-19: calmer pop-ups (owner)

A visitor wrote that a site of ours was "really annoying … mandatory pop up ads, with countdown timers … avoid it". The owner: "make
the pop-ups less mandatory … like 3 seconds". The takeover pop-up now locks its close button for 3 s (was 5), shows at most every
second page, never comes back on a page after it was closed (the 45-60 s same-page repeat is gone), and shows at most 6 times a visit
(was 8-12). Holdouts, Premium exclusion and the window are unchanged. Events carry a new settings version so the old and new periods
read apart.

## 2026-12-19: Ads and pop-ups wait for traffic (traffic gate)

Owner, 19 Dec 2026: "tone it down, the pop-up ads and like even ads in general on our growing websites, until it reaches ...
consistently 100 visitors a day ... the usual ads. And then pop-ups should be like 200 visitors a day consistently. Whereas our
flagship sites ... can have those pop-up ads." Flagships (RiftCompare, DexCompare, MTG Compare, TCG Prices) are not gated.

- RiftCompare's daily job (TCGEmpire `traffic-gates.yml`, `scripts/traffic-gates.mjs`) reads each growing site's Vercel Web
  Analytics visitors, China left out (script-running bot traffic, no market there), and publishes on/off per site (no counts)
  to TCGEmpire's `traffic-gates` branch. "Consistently" = the median of the last 7 full UTC days at or above the line; once on,
  a switch stays on until the 14-day median falls under 80% of the line.
- This repo reads it once per build in `next.config` (`traffic-gate.cjs`) into `NEXT_PUBLIC_TRAFFIC_ADS` /
  `NEXT_PUBLIC_TRAFFIC_POPUPS`; `src/lib/traffic-gate.ts` gives `ADS_ON` / `POPUPS_ON` (pop-ups never without ads), falling back
  to the committed `src/lib/traffic-gate.json`. Every ad switch (strips, rails, in-content blocks, docks, banners) carries
  `&& ADS_ON`, every pop-up switch `&& POPUPS_ON` (`tests/traffic-gate.test.ts`). The gate only turns things off: a switch that
  is false stays false. Paid price rows, buy buttons and Premium are not ads here and are never gated.
- The site switches on by itself at the first build after it crosses a line. Never hand-edit the JSON to force ads on.

## Guides high on the home page, on phones too (owner, 2026-12-20)

Bill: "blogs and guides are our biggest lever to get visitors ... I see a lot of sites putting it on the homepage ... I'll take
your recommendation." On RiftCompare the guides and blog brought about half of all Google clicks from about 5% of URLs during the
September-October boom, while its editorial block sat under the hero. The home page's Guides section (the four newest posts, each
with its real product photos from `content/blog/photos.ts` via `BlogThumb`) now sits right after the product shelves (Most popular,
and kits where the site has them) and before the deals, instead of near the bottom. On a phone it is a sideways row
(`phone-rail rail-wide`) instead of being hidden (the 2026-11-19 phone pass had hidden it). Products stay first (2026-11-13) and
the ad block does not move. The home-order test pins the new position.

## 2026-12-21 — Launch fortnight: GD07 launch alert and launch board

Owner's yes to the launch fortnight (Blazing Fist GD07 out 29 Jan 2027). Every pre-order page carries a launch alert
(`LaunchAlert`) on RiftCompare's shared service for the feed item `launch:<set slug>`, which the feed publishes ONLY after the
street date and for 45 days (`lib/launch.ts`): the cheapest in-stock, non-pre-order booster box per market (stores and
TCGplayer, never eBay or Amazon). A pre-order never fires it. No box MSRP is published for GD07, so it is a back-in-stock watch
and the form says so; a sourced MSRP in `LAUNCH_BOX_MSRP` turns it into a price alert at MSRP. After release the page shows a
launch board (stores in stock / sold out / cheapest per product, per market, from the last run). Events `launch_alert_submit`,
`alert_created` from=launch. tests/launch.test.ts.

## 2026-12-21: the top banner ad is gone, and phones see the products sooner

Owner, 21 Dec: a visitor opened the site on a phone and saw "a search bar and 21 things I could either click or toggle" before any
product, which "made me not want to delve further"; then "The top banner ad … adds nothing … we probably should just get rid of it
completely". The compact top ad strip of 2026-12-10 is switched off for good (`PHONE_TOP_ON = false`, the same switch pattern as the
other ad switches; set it back only with the owner). It is not moved anywhere else: phones keep the price rows' paid links and the
quick views. Where the home hero had extra rows on phones (the season line, Penny's "Try" chips, the market flags, the rating line and
the sister-sites row), they now show from md (768px) up only, so a phone shows the title, the search, one row of ways in and then the
products. The header keeps the market switcher and the search.

## 2026-12-22: Nothing uninvited floats over the page any more (owner: "I want all the intrusive stuff removed")

After the pop-ups (2026-12-20) and the top banner (2026-12-21), a live check of every site still found cards that open on their own
over the page. Off here behind a hard `false`: the return and leave nudge cards (`RETURN_CARD_ON`, `LEAVE_CARD_ON`). What stays: ads inside the page (price-table rows, in-page rows and
strips), the bottom nav, the product page's buy bar, and alerts or sign-in a visitor asks for. Turn any back on only with the owner.

## 2026-12-22 — A page or sitemap that refreshes never answers HTTP 500; type and set lists in release order

Bill: a full SEO and AEO audit, shipped now; page visitors are the first priority. A crawl of every live site found two things here.

- **HTTP 500 on refresh.** `ensureLiveData()` read the live manifest with `fetch(..., { cache: "no-store" })`. When a statically
  prerendered page or a sitemap regenerated, Next threw "Page changed from static to dynamic at runtime", so the first request (often
  Googlebot or Bingbot) got a 500 and the page kept its old prices. It now uses node's own http client, which Next does not patch.
  `tests/live-data-static.test.ts` fails if a `fetch(` comes back into `lib/live-data.ts`.
- **`/sealed/<type>`** opens with a dated answer line (how many, the cheapest US store in stock by name) and lists every product
  oldest set first with TCGplayer's market price and the cheapest US store; above the tiles for up to 20 products, under them for more.
  Its questions (count, where to buy, worth the most) are answered from the same rows and sent as FAQPage. eBay, Amazon and
  TCGplayer are never "the cheapest store". A count is claimed only for a type with one product per set. An MSRP needs a named
  source in `src/content/type-notes.ts`. Titles are unchanged.
- **`/sets`** still described card lists and showed "0 cards" and an empty set value after the move to sealed only. It now shows each
  set's booster box price, the cheapest US store with it in stock and the number of sealed products, and links every type list.

## 2026-12-22: Crawl audit: pages Google can read whole, and reach

Bill: "I want fully optimised for crawling", and visitors first. From a crawl of the network's sites as phone and desktop Google.

- **/embed works and has a way in.** Its example looked for a single card, and the site is sealed only, so it linked /embed/card/CARD-SLUG (a 404). It now shows a real sealed product, and /about links the page.
- **The seasonal pages have a way in.** /boxing-day, /january-sales and /lunar-new-year were in the sitemap with no followed link to them. The Deal Finder links whichever is in season (`salesInSeason`), as one quiet text line.

## 2026-12-21: Measured shipping on the sealed price rows; unknown shipping is never free

Reddit feedback (owner, 2026-12-21: "$95 + $20 shipping must rank behind $105 shipped"; "label unknown shipping, keep it out of
cheapest-delivered claims"). `priceRows` summed `cents + (shippingCents ?? 0)`, so a store with unknown shipping ranked as if it shipped
free. Now (as TCG Prices, tcgcompare 2026-12-21): known delivered totals first, then unknown-shipping rows by item price; a
"Price + shipping" / "Item price" switch (`lib/ship-mode.ts`, default total) re-sorts the store rows; paid rows stay pinned on top.
The sealed page and its quick view add the sister sites' measured checkout quote for one item at the row's price
(`lib/store-shipping.ts` over `data/shipping/borrowed.json`, already refreshed for Best Basket): a free-over threshold only when the
box reaches it, ranges across addresses, under 30 days old, never on eBay, TCGplayer or Amazon, never a guess. JSON-LD, the alert feed,
tiles and kit pages are unchanged (kit delivery stays a note, never the order). `tests/store-shipping.test.ts`.

## 2026-12-21: Stardust Trails (GD06) checked against the Reddit thread; one shop on two domains is one row

The r/GundamTCG post "Stardust Trails boxes are $75.95 at the cheapest US shops" drew a reader linking a cheaper comparison
source (Reddit feedback, item 4). The comment itself could not be read from the build container (Reddit and its archives are
blocked there), so this checks our own data for the box (TCGplayer 710652), import of 2026-12-20 21:37 UTC:

- 54 US store rows. The $75.95 in the post was Gamers Guild AZ, which is now sold out; the cheapest in-stock US shops are
  Double Infinity Gaming $74.99 and Croma TCG $77.18; TCGplayer's cheapest listing $75.00 (market $77.98).
- **Gamers Guild AZ was counted twice**: `gamersguildaz` and `gamersguildusa` are one shop on two domains (same name, same
  listing and variant id on both). `dropMirrorRows` (`src/lib/import/sanity.ts`) now keeps one row per shop name, market and
  product link, the in-stock or cheaper one, so a mirror no longer doubles a shop's weight in the in-stock count and median.
- Two in-stock rows have handles naming Freedom Ascension (GD05): Devastation Store's `freedom-ascension-booster-box-copy`
  ($120; the shop lists its real GD05 box separately at $240, so this is a duplicated listing renamed to Stardust Trails) and
  Dragon Eye Gaming's `freedom-ascension-booster-box-gd06` ($130). Both match by title; neither is near the low. Left in,
  noted here for the next match review.
- Why a cheaper price elsewhere may not appear here (the reasons the importer drops a row): the shop is not one we read
  (`src/content/stores.ts`; suggest it with the product page's "Suggest a store" link, now prefilled); the listing is another
  language or region (Japanese boxes), a case, a pack or another set; a price under a quarter or over four times TCGplayer's;
  the shop charges another currency than the market's; the shop was not read for 72 hours (its stock is then unknown); eBay
  and marketplace prices are one seller's listing, shown in their own rows and never counted as a shop.

## 2026-12-22: An AI assistant that opens a buy link lands on our product page

Owner: "we need ai agents to come to our websites first before going directly to the merchant". In the 24 hours to 02:00 UTC on 22 Dec
ChatGPT's page reader opened 13 of this site's `/go` buy links (721 on DexCompare, 131 on TCG Prices). Each one handed it the shop's page, and a reader that ends on the shop's page names
and links the shop, not us.

- `lib/ai-reader.ts` names the READERS: they fetch a page to write an answer or build an index (ChatGPT-User, OAI-SearchBot, GPTBot,
  Claude-User, PerplexityBot…). `/go` sends one to the product page the button sits on. A browser an assistant drives for one person
  (Google-Agent, Claude-Agent, ChatGPT's own, which looks like Chrome) is not a reader and goes to the shop exactly as before.
- **The redirect picks by visitor, and the owner chose that** (his card, 22 Dec: "Yes, send AI readers to our page", which said the
  link picks by visitor type, that some call this cloaking, and that it holds even when the assistant's user asked for the store).
  The page itself is the same for everyone, with every store, price and link on it. `/go` is disallowed in robots.txt and noindex, so
  no search result changes. A person's click is unchanged. To undo it, delete the `isAiReader` line in `app/go/route.ts`.
- MTG Compare links straight to its stores and is left as the comparison. Read about 5 January: ChatGPT visitors for each page it
  opened (before: DexCompare 2.9%, MTG Compare 2.9%, TCG Prices 3.7%). `tests/ai-reader.test.ts`.

## 2026-12-22: The first line under a release's heading is the answer

Owner: "Im starting to realise how important AEO is so we need to focus". Free ChatGPT answers mostly from OpenAI's own index, which
keeps a page's address, its title and about 200 characters from the heading on, and opens no page in about nine answers in ten. Those
200 characters were "4 sealed products, the cheapest store first." on a set and "Every upcoming Gundam Card Game release…" on the
pre-orders page. Ported from Lorcana Compare's change of the same day.

- `lib/answer-lines.ts` writes one sentence for `/sets/<set>`, `/preorders/<set>` and `/preorders`: the booster box and the next thing
  people ask for, each with its price and store, the country, the day the prices were read, and our name (the titles do not carry it,
  and an answer can only credit a name it was given). `components/AnswerLine.tsx` puts it straight after the heading, in the visitor's
  own market; the longest of the six lines holds the height, so the switch moves nothing.
- Only prices the page already shows: never TCGplayer, eBay or Amazon as the store, never converted, never a stale or sold-out row, and
  a pre-order only before release. With no store in a market it says so, then where it can be had and TCGplayer's market price (Blazing
  Fist today: no US store open, £98.99 in the UK).
- The product page's line now opens with who checked and when, and calls a pre-order a pre-order: Blazing Fist's box and case said
  "in-stock price" for a set that is not out until 29 January. The pre-order questions answer with the same line.
- "Booster box" means the plain one (`boosterBox` in `lib/hubs.ts`). No Gundam set has two today; Lorcana's Collector box showed why.
- Gunpla kit pages, titles, headings, links and robots are unchanged (Google's freeze to 25 December). Read about 5 January: ChatGPT
  visitors for each page it opens, against 22 December. `tests/answer-lines.test.ts`.

## 2026-12-22: Gunpla kit pages answer in their first line, and only Google is told to leave the thin ones out

Same day, same reason as the entries above (owner: "Im starting to realise how important AEO is so we need to focus"). The kit pages are
most of this site: 2,490 of them.

- **First line.** Under the heading stood "4 in-stock listings in United States, Canada." or "Sold out at every shop we track today.", which
  is all that free ChatGPT, answering from about 200 characters after the heading, could know of a kit. Now `kitAnswer`
  (`lib/answer-lines.ts`) says the kit, the country, who checked and when, the cheapest shop and how many have it. One in hand comes before
  a pre-order. With no shop here it says where it can be had; sold out everywhere, the lowest price its shops still list. Never eBay,
  never converted; drawn in the visitor's own market.
- **Robots.** Since 19 November a kit asks to be listed only when two shops have it in stock or search already finds it, a rule for Google's
  core update that `noindex` applied to every engine. 1,449 kit pages were hidden from Bing, Copilot and ChatGPT's own index for it, each
  with two or more shops' prices. `kitListing` (`lib/kits.ts`, `lib/robots-meta.ts`) now says noindex to Googlebot by name and leaves
  them open to the rest, as TCG Prices and DexCompare do since today. The sitemap stays Google's list (1,041 kits), and Google's answer
  is unchanged. To undo it, make `kitListing` return "nobody" for them.
- Titles, headings, addresses and links are unchanged. `tests/kit-indexing.test.ts`, `tests/answer-lines.test.ts`.

## 2026-12-22: Bing hears about a page when it is live, and again when it says something new

- Copilot, Yahoo and most of DuckDuckGo answer from Bing's index, and IndexNow is how a site tells Bing that a page changed (owner, 22
  December: "what about yahoo and bing"). Google does not take it. Same change as TCG Prices (tcgcompare #494), which has the reasons.
- What was wrong here. About the same 36 addresses went every day, changed or not, `/cards` (a noindex search page) and `/tools/rising` (a
  redirect) among them, while 19 of the 25 set pages, the pre-order page, the seven `/sealed/<type>` pages, most products and every one of
  the kit pages were never sent. It also ran before the day's release, so new words were not on the page yet.
- Now (`scripts/indexnow-submit.ts`) the list is the sitemap and the kits held back from Google alone: 2,715 pages, so the first round
  takes three days. Set, pre-order and type pages go again when their first line names another price or shop or is worded anew (its day
  left out), guides when edited, the home page and the lists of the day's prices once a day, products and kits when their cheapest shop
  price moves 5%, and all of them once when the sentence they carry is worded anew.
- `scripts/wait-release.sh` holds the ping until Vercel says this run's own commit is live (at most 25 minutes). Not live: nothing is sent
  or recorded, and the pages stay due. What was sent is `data/state/indexnow.json`. The ops check "Bing ping" is amber after three days
  without an accepted ping. `tests/indexnow.test.ts`.

## 2026-12-22: Released the same day, on the owner's yes

The owner asked for one urgent release of everything merged on 22 December ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is that release; no code changes with it.

## 2026-12-22: An assistant that opens a kit's buy link lands on the kit's page

Follow-up to "An assistant that opens a buy link lands on our product page". Checked on the live site after today's release: a card product's
link did that, but a Gunpla kit's sent ChatGPT to the home page, because its `p` is the kit's barcode and only TCGplayer product ids were
looked up. `/go` now tries the barcode too (`ourPage` in `src/app/go/route.ts`, `kitByJan` in `src/lib/kits.ts`). People go to the shop
as before. `tests/ai-reader.test.ts`.

## 2026-12-22: The quick view's first screen shows a whole shop button

Measured on the live site on 22 Dec (iPhone SE 375x553, iPhone 390x664, tablet, laptop 1366x657) after the "View deal at" button left the quick views: on a phone the first screen of the panel had no whole shop button. Here the big photo, the name and the eBay ad tiles stood above the price rows (on a laptop too). Now on a phone the photo is a thumbnail beside the name and Share, the rows come next and the eBay tiles follow them; from md the tiles stand under the photo, two across, so the rows start at the top of the right column. The paid eBay and TCGplayer rows still lead the table, no button and no ad was added, and the full-page button at the foot is slimmer on phones. Below 360px the row's cells are tighter and the arrow is dropped so the button is not cut at 320px. Measured on a local run at 320, 375, 390, 768 and 1366px: a whole buy button on every one.

Live check 23 Dec: on a 768px tablet (and some laptops) the shop buttons were cut off at the right edge, because the table beside the photo laid itself out for a wide screen. The two-column layout now starts at lg with a wider panel (max-w-5xl); below lg it is the phone layout. Local run: 5 whole buttons on a tablet.

## 2026-12-22: The home page opens with a price

- We counted which pages ChatGPT opens for its users on every site (Vercel's own request counts, 24 hours to 07:00 UTC). The home
  pages lead, about 570 times in the day, and this one said how many stores we read and never a price or a date; an assistant's index
  keeps about 200 characters from the heading on. Same change as TCG Prices (tcgcompare #498), DexCompare (#723) and MTG Compare
  (#610).
- `/` and `/sealed` (`lib/home-line.ts`, `wantedAnswer`): "Cheapest Gundam Stardust Trails Booster Box in US stores, checked by Gundam
  Compare on 22 December 2026: $69.99 at wolcow gaming." It is the booster box people open most that a store in the visitor's market
  has in stock, and that store. Never "the cheapest box": that is often a listing filed as the wrong product. A pre-order row is not
  in stock, a sold-out one even less: neither sets the price.
- On `/` the bold line stays first and the line takes the long sentence's place, so a phone and a short laptop still show the bold
  line only. It is in the HTML at every width.
- The sale pages (`saleAnswer`) name one deal in each of the page's first three countries, for Boxing Day Australia, the UK and
  Canada: the deal people want most, against the middle of five or more stores where there are that many. Never the widest gap, the
  likeliest wrong listing. What the day is and how the page is made moved to "How to read this" at its end.
- Titles, headings, descriptions and links are unchanged (Google's freeze to 25 December). `tests/answer-lines.test.ts`. Read about 5
  January: `ai-reads.json` (TCGEmpire, branch `ai-reads`) counts the opens a day.

## 2026-12-22: Guide photos that exist

Five guides (Black Friday, the Blazing Fist pre-orders, the gift guide, six sets in, where to buy) pointed at the Blazing Fist box. TCGplayer
has no picture of it yet, so its address answers 403: `/blog`, the home page's guides and four link previews showed a broken picture. The
catalogue already knows (`image: null`). They now show the boxes, decks and the card they write about; the Blazing Fist guide shows the
two sets it compares with, until TCGplayer has the box (735345). `tests/blog-photos.test.ts` fails on a product without a picture.

## 2026-12-22: Second release of the day, on the owner's yes

A second release of what merged after the first one. The owner asked for urgent release of the 22 December work ("When all pending tasks are done do an urgent deploys of all
these changes"), rather than waiting for the next scheduled build. This entry is the second release; no code changes with it.

## 2026-12-22: A shop that posts nothing is never the cheapest

DexCompare's and MTG Compare's imports open a page of every shop they read and publish the ones whose own words say no online orders, or
in-store pickup only (`data/public/closed-shops.json`). Such a shop's feed still says "in stock", and nobody can have the box posted. This
import now reads both lists (`lib/import/closed-shops.ts`) and writes those shops' rows as sold out, before the eBay step. By host,
because a shop's key differs between sites. A mention older than 72 hours is forgotten, and a list that does not answer closes nobody.
Four of our shops are on them today (Twin Moons, Common Ground Games, Game Realm, Gamer's Gauntlet): 30 in-stock rows on 20 products, the
cheapest on none of them yet. The other card sites got the same rule today. Kits are not read from these shops. Undo: the
`sellOutClosedShops` line in `scripts/import-all.ts`. `tests/closed-shops.test.ts`.

## 2026-12-22: The first line fits in what an assistant keeps, and agrees with the price table

ChatGPT's own index keeps about 200 characters of a page, counted from the heading. On 40 of 138 product pages the day came later than that, because the price row and the
product's long name stood before it, and on 315 of 2,490 kit pages the price did. One kit is left.

- **Product pages** (`productAnswer`, `lib/answer-lines.ts`): the day, the price and the store come first and the name after them. "Checked by Gundam
  Compare on 22 December 2026: $69.99 at wolcow gaming is the cheapest in-stock price in US stores for Stardust Trails Booster Box. …" In the HTML the
  line follows the heading; on the page it keeps its place under the price row (`order`). The same words for every reader.
- **TCGplayer is a marketplace in it, never a store.** The old line could name it as the seller. A store's price answers, with TCGplayer's beside it where
  that is lower (26 products); where no US store has the product (57) TCGplayer's price answers and the line says so.
- **Kit pages** (`kitAnswer`) say it in the same order: "Checked by Gundam Compare on …: $11.57 at Galactic Toys is the cheapest in-stock price in US shops for …". A kit
  only shops abroad have says where, then that no US shop has it; one sold out everywhere says so first.
- **Set and pre-order pages** leave the set's name to the heading where saying it twice would push the first price out. With no US store in stock, an
  American reads TCGplayer's market price first, because it is a US price.
- **The home page and /sealed** give up "checked by Gundam Compare", then "Gundam", where the sentence would not fit with the store's name (`wantedAnswer`).
- Titles, headings and descriptions are unchanged (title freeze to 25 Dec). `tests/answer-lines.test.ts`.

## 2026-12-22: The price table agrees with the top of the page

Since 21 December the table ranks stores by item + shipping where the shipping was measured. The big price, the first line and the phone's "Cheapest in" block name the
lowest ITEM price, because it is the one figure we have for every shop. On 82 of 243 product and country pairs those are two different shops, and the table put "Best price"
on one while the page above it named the other.

- **Both are marked now** (`bestNote`, `lowestItem` in `lib/price-rows.ts`): "Best price delivered" (or "before shipping" when comparing by item price), and "Lowest item price"
  on the shop the page names. A shop that wins both ways keeps the plain tag. The header says "cheapest at <store> before shipping". No headline changed on any product.
- **eBay's 75% floor is read against the stores' lowest item price**, not the tagged store's delivered total. On 16 products a dear postage made a right eBay price look like
  another product, and the tag went to a store that costs more delivered.
- **The phone's second line** names the cheaper of eBay and TCGplayer. On 11 US products it named eBay over a cheaper TCGplayer price, or nothing.
- The Details column no longer repeats the total that the price column shows. Kit pages are unchanged: their shops' delivery is a note beside the price, never a rank.
- The same rule runs on YGO Compare (#394), Lorcana Compare and Cyberpunk Compare. `tests/price-rows.test.ts`.

## 2026-12-22: A pre-order is not "in stock"

Blazing Fist's booster box said "11 in-stock listings worldwide" and "In stock as of today" beside a Pre-order tag, five weeks before the set is out, and told Google `InStock`. On a phone the
tag is hidden, so nothing said it was a pre-order.
The rule is TCG Prices' and YGO Compare's (#398), `lib/stock-words.ts`: stores that have it and stores that only take pre-orders are counted apart.

- **A set that isn't out can't be in stock**: `priceOf` marks every store row of it as a pre-order, whether the shop's own feed says so or not, and the product page, the quick view and the
  pre-order page do the same with the marketplaces' rows.
- Price table and quick view: "19 stores in stock · 2 stores taking pre-orders"; a pre-order row reads "Pre-order · checked 5 hours ago".
- 9 products already out have a pre-order row too, for a restock: they now say "103 in-stock listings and 3 pre-order listings worldwide". Kits carry no pre-order mark and are unchanged.
- The Product markup says `PreOrder` when nothing ships yet, and a cheaper pre-order never sets the price of an `InStock` range.
- A set page before release says "Cheapest pre-order in United States"; after it, a pre-order row says so.
- The meta description of a product that only has pre-orders said "Sold out at the 48 stores we track" or "in stock at 1 store". It leads with them now: "pre-orders from $143.76 in the US,
  open at 4 stores". A product that anyone has in stock keeps its description. Titles are unchanged (title freeze to 25 Dec).
- "Is it worth it?" counted a shop whose pre-orders have closed as taking them (Blazing Fist's booster box said "14 stores are taking pre-orders"; 8 are). A closed pre-order is sold out (`openness`, `lib/buyer-read.ts`).
- Which price is lowest, the rows' order and the alerts are unchanged. `tests/stock-words.test.ts`,
  `tests/seo-title.test.ts`, `tests/buyer-read.test.ts`.

## 2026-12-22: A single card is not the starter deck it comes in

"Zowort (C+)-Starter Deck 01: Heroic Beginnings-C+-Holofoil" (US$10) was the cheapest Starter Deck 01, a deck that costs US$40. The matcher reads the words a title shares with a product and
only marks down the rest, and since the site went sealed only (18 December) the catalogue it matches against holds no cards, so nothing said "that is a card". Read from every
store's real titles: 221 of 2,991 sealed matches were single cards, from twelve stores, and **25 of 186 lowest prices were wrong** (Starter Deck 01 US$10 → US$40, 02 US$21 → US$40, 09 US$20 → US$36).

- **A title that opens with a card's name is that card** (`lib/import/stray.ts`). The import reads the whole TCGplayer catalogue before the cards leave it, so it knows every card's name, the
  ones with no page too (`cardNames` from `loadTcgcsv`). A name of one word has to be the first word that isn't the game's ("G Generation Eternal: Eternal Nexus" is no "Eternal"); names made
  only of the game's words, or equal to a set's name, say nothing.
- **Other things sold under a product's name**, each found in a real title: a deck "brick only, no promo", a pack in a live break, a spot in one, a price guide, a deposit, an event ticket,
  sleeves, "in store only" and "pick-up only" listings, dented or B-grade copies, a box with an acrylic case.
- **One pack on the box's page** ("Booster Box · Paquet de 12 cartes", C$9.95) is refused by its option. The price band caught it only where TCGplayer has a market price, which an unreleased set hasn't.
- **One deck is not the display**: a title that names no display, or a display at the price of one of its decks (`displayUnits`, `pricedAsOneUnit`, YGO Compare's rule).
- It can only refuse, never match. All 2,991 titles were run through it and every refusal that isn't by a card's name was read. The import's log says how many each store lost.
- The same file runs on Lorcana Compare and Cyberpunk Compare: change it in all three. `tests/stray.test.ts`.

## 2026-12-23: The home page's and the Gunpla pages' link pictures show real products

Reddit, Discord, X and WhatsApp show these with a link to the home page, the Gunpla pages and every page that has no picture of its own.

- The home page's still showed two single-card pages, which the site no longer has. It now shows two booster boxes, a starter deck and two model kits on a white shelf (owner, 2026-12-18: a real product photo, never a text cover).
- The Gunpla one showed a typed price table ("1,900 kits", "29 hobby shops", three prices for one kit) that had gone out of date: there are 2,490 kits and 46 shops with stock today. It now shows five kits, HG to PG, and no count.
- Fixed files, not drawn on request (owner, 2026-10-14). `docs/share-image/` in the tcgcompare repo draws it for all seven sites on this engine; its README says how to draw it again when these boxes are no longer the newest.
- No price on them. The store count is rounded well down: 250 stores have a product in stock today and it says "over 200".
- `tests/home-picture.test.ts`: the declared size, and under the 600 KB WhatsApp shows.

## 2026-12-22: The price charts forget the prices that were never this product's

The chart's "Low" still remembered what the entries above took out: a US$10 single card as Starter Deck 01's low, a deck "brick only", a shop that posts no orders. With the right price back, a US$52 deck would have read
"Low $10 ▲ 400%".

- **Every day since 14 November was worked out again from that day's own saved prices** (`data/public/prices` in git), without the listings today's rules refuse and without the thirteen shops that post nothing, whose
  past prices TCG Prices, DexCompare and MTG Compare dropped the same day. 693 product-days in 35 charts, each one read. A day changed only where the record still said the wrong price.
- **Nothing is filled in.** Every new price is one a shop showed that day; where no other shop had the product in stock the line has a gap. Nine charts had never held a right price (seven
  tournament packs were only ever priced by a single card, in eight markets) and show TCGplayer's line alone.
- `data/` belongs to the import and is never edited by hand. This was a script, run once, merged while no import was going. The next import carries on from the corrected record. To take it back, revert the pull request.
- **23 December, one chart put right again:** where the right price later fell to the very number the wrong one had shown, the script kept the older, higher price up to the next import. Zeon's Rush in Canada is C$50.00
  from 19 December, not from the 22nd.

## 2026-12-22: The daily list of closed shops is read too

The import read only DexCompare's and MTG Compare's own lists of shops nobody can order from, so a shop neither of them reads was still believed here: Kimochi Kardz (pick-up only) had Europe's cheapest Iron Bloom starter deck.

- RiftCompare's daily job opens the home page and the shipping policy of every shop on every card site and publishes the ones that say it (`TCGEmpire` `scripts/closed-shops.ts`, branch `closed-shops`). `loadClosedShops`
  (`lib/import/closed-shops.ts`) now reads that list as well. Kimochi Kardz, Bulwark Games and Atomili Collectables are sold out here from the next import: 15 sealed rows. Bulwark still posts model kits, and kits are not touched.
- Same rules as before: only the shop's own words count, an entry over 72 hours old is forgotten, a list that cannot be read closes nobody. A shop that posts sealed product all the same is not on it for us (`posts`).
- `tests/closed-shops.test.ts`. Undo: the last `try` block in `loadClosedShops`.

## 2026-12-22: A page carries no ad tiles while the gate is closed

The traffic gate (owner, 19 December) hid the ad blocks, but every page still carried their tiles in its HTML for blocks nobody saw. Pages now ask `pageAds()` / `pageRailAds()` (`lib/card-ads.ts`) and `pageKitTiles()` (`lib/kits.ts`), which
hand over nothing while `ADS_ON` is false and exactly the old tiles once the gate opens. The quick view's own eBay tiles are not switched and still read `cardAds()`. YGO Compare has done the same since 22 December; Lorcana and Cyberpunk
fetch their tiles in the browser and need nothing.

- `tests/traffic-gate.test.ts`. Undo: let the three functions return the tiles whatever `ADS_ON` says.

## 2026-12-23: An eBay title is read whole

The eBay row opens every price table, so its listing has to be this sealed product, whole and undamaged. TCG Prices wrote these
rules on 22 December; here they are read against this site's own catalogue. Every saved row they doubt was read by eye.

- **30 of 193 saved rows were not the product.** 24 were a part of it: starter decks sold as "Brick Only" or "No Promo" (the
  deck without its bonus pack), a Deck Build Box as "Only Cards". Two booster boxes were "Unsealed", one Zeon's Rush was the Gundam
  Assemble model set, one Clan Unity the bonus pack, one winner pack another month's.
- **What is refused** (`lib/import/ebay-title.ts`, the same file on the four single-game card sites): a part of the product, an opened, damaged or
  demo copy, a warning to read on, several copies, another year, volume, edition or finish, and a title that names another product or
  another set of the catalogue better than this one. A title that never names the game has to be the product's name and nothing else.
  The rules can only refuse. Counting how many of a name's words a title says is gone where the catalogue's names are loaded: it let
  other products through and turned right listings away.
- `SITE.ebay.titles.kinds`: "Assemble", the model set that comes with the same deck under the same number (ST03A).
- **The price is held to the shops** (`ebayBand`, `lib/import/sanity.ts`): where five or more shops have the product in stock, an eBay
  price under three quarters of the cheapest of them and of TCGplayer's market, or over 1.75 times their median and 1.5 times
  TCGplayer's market (and US$8 of postage), is passed over for the next listing. None of today's 163 good rows is outside it.
- **Same number of eBay calls.** One call now reads the 50 cheapest listings instead of 25, and skips those eBay itself files as used,
  opened or graded. It asks only for listings their seller filed as English (`SITE.ebay.englishOnly`): Bandai
  sells the same boxes and decks in Japanese under the English names and codes, and a title rarely says which.
- A saved row that fails leaves at the next import without a call, and the row is then the tagged eBay search again.
- After changing a rule run `npx tsx scripts/ebay-title-audit.ts --pairs` and read what it prints by eye.
- `tests/ebay-title.test.ts` (real titles), `tests/sanity.test.ts`. Undo: `listingMatches` without the `refusedTitle` line and without the
  line under it, `searchLowest` without its band.

## 2026-12-23: The list pages open with their answer

ChatGPT's index keeps a page's title and about 200 characters counted from its heading. Here the kit lists (19 times a day), the price movers, the Hot 100, the Deal Finder, the set list, the monthly price report and the Black Friday page still gave
no price, or no day, in them: they said how the page works. They open with their own answer now (`lib/home-line.ts` picks the products from the
day's data, `lib/answer-lines.ts` has the words), and the sentence that stood there got shorter, so no page grew:

- **`/movers`**, **`/hot-100`**: the first riser and the first faller of the lists below.
- **`/tools/deal-finder`**: the US store deal people want most.
- **`/black-friday`, `/cyber-monday`**: the Deal Finder's deal, when the page's first table shows it.
- **`/kits` and its grade and scale pages**: what half of the kits in stock cost at most, each at its cheapest shop, and the kit most shops in the
  reader's market have (`kitsAnswer`, `lib/kit-lines.ts`). With fewer than five in stock the kits themselves are named, and with none the country
  that has one. A kit is matched by its barcode, so a shop far under the next needs no second one behind it.
- **`/sets`**: the newest set that has a booster box, and its cheapest prices in the reader's market.
- **`/price-report`**: the booster box people want most, then how often a US store beats TCGplayer.

**The report had said "Not enough US store prices yet to compare" since single cards left on 18 December**, because its answer compared cards alone.
A US store beats TCGplayer's market price on 21 of 40 sealed products, and it says so now. The sale pages' tables about single cards, which could
only say that nothing was under the other stores, are gone for the same reason, and so is the Deal Finder's choice between cards and sealed.
A sentence says the game's name once (`again` in `lib/home-line.ts`): the heading above it has it too.

Two rules came with it, the same as on TCG Prices, where reading every line against the product's own page had asked for them. They hold for the
lines of the 22nd as well:

- **A price no second store comes near is not named** (`lowest`: the next store asks at most a fifth more), and a product only one store has gives
  way to one a second store backs. The home page's line is the same as before in all six markets.
- **A deal is not one where TCGplayer's own row asks less** (`worthNaming`).

`tests/answer-lines.test.ts`. To undo one page, take its `AnswerLine` or `AnswerParts` off.

## 2026-12-23: No deal where TCGplayer asks less

14 of the 24 US shop deals on the sale pages, and 6 of the 15 under TCGplayer's average of recent sales, were "deals" on something TCGplayer itself sells for over 5% less (the Phantom Aria booster pack: US$4.99 at a shop, US$4 on TCGplayer). They were real shop prices, and still nothing a buyer should be sent to first.

- **When a row leaves.** TCGplayer's own row, which stands in the same price table one tap away, asks over 5% less (`tcgplayerBeats` in `lib/data.ts`). Inside a twentieth the two are the same price: a one-cent difference is no reason to hide a shop. The US only: TCGplayer sells in US dollars, and prices are never converted.
- **Rows only leave.** The shop is not swapped for TCGplayer's row: a paid row is never called the cheapest, and these are lists of what shops ask. 10 US shop deals remain.
- **Where it holds:** the Black Friday and seasonal pages' tables, the Deal Finder, the home page's deals and the deals in the alert feed. Gunpla kits are not on TCGplayer, so nothing changes for them. The pages say so under "How we calculate".
- **The first line stays stricter:** it names a deal only when TCGplayer asks nothing less at all (`worthNaming` in `lib/home-line.ts`).

`tests/no-deal-tcgplayer-beats.test.ts`. Undo: `tcgplayerBeats` returns false.

## 2026-12-23: Boxing Day sales take over from Christmas Eve

The owner, 23 Dec: "We need to start re theming the site for boxing day", "I don't think any of the Christmas theme is going to
convert to any money as none will be buying at this time", "We want to leverage as much boxing day promotions as possible".

- **The sale calendar (`lib/offer-calendar.ts`, the same file on every site):** `boxingDay` now runs 24 to 26 December in the
  visitor's own time (Amazon AU and many AU and UK shops open their Boxing Day sale on Christmas Eve), labelled "Boxing Day
  sales"; 27 to 31 December is "Boxing Week" (`afterChristmas`). The bar under the header (`OFFER_BAR_PHASES`) now shows on
  Boxing Day, through Boxing Week and in the January sales' first week (`newYear`, 1 to 7 January), still without the paid button.
  On a site with a Boxing Day page the bar links it on Boxing Day too (`hrefs.boxingDay`).
- **The Christmas look ends on 23 December** (`lib/season.ts`): the hat, the red and green line and the gift card go on Christmas
  Eve, three days early. No palette, snow or new decoration replaces them: the winter look test (wt1, 21 Dec) lost buy clicks.
- Copy says only what is true: Boxing Day sales, our own prices today, TCGplayer's standing offer. No invented discount.
- Undo: `if (d >= 24 && d <= 26)` back to `d === 26`, `OFFER_BAR_PHASES` back to the three sale days, the Christmas window back to
  26 December. Pinned by `tests/offer-calendar.test.ts` and the season tests.

## 2026-12-23: The header fits phones and tablets, and its search shows what you type

A phone's opened search ran off the right edge of the screen, a tablet's kept 2px for the words typed into it, and at 640px 32px of the menu
button was cut off.

- **While the search is typed in, below 1024px, nothing else is in the row** (`globals.css`, `.page:has(.hdr-search input:focus)`), as on TCG
  Prices and DexCompare. The search box must stay a direct child of the header's `.page` row, or the rule does nothing.
- **The site's name beside the logo shows from 900px**; under that the search has its room. Under 380px the row's gaps are halved.
- A new item in the header is measured at 344, 360, 640, 768 and 900px, with and without the shortlist: nothing may lie over its neighbour or
  pass the right edge. Pinned by `tests/header-search.test.ts`.

## 2026-12-23: The sale pages fit a phone, your own country first

The bar on the home page leads to /boxing-day from 24 to 31 December and to /january-sales in the new year. On a phone those pages were tables
520 px wide: the store and the saving lay beyond the screen's edge, and in the UK section the price was cut in half. Ported from TCG Prices
(tcgcompare #525).

- **One row a deal** (`components/SaleRows.tsx`), the same on a phone and a computer: photo, name, store, "middle of 8 stores: £114.50", the
  price and how far under it is. A row opens the product's page, where every store stands.
- **The visitor's own country first** (`components/YourCountryFirst.tsx`). The page is one file for everyone and began with Australia for all.
  A small script marks the visitor's country while the page is still being read and CSS puts that part on top, so nothing moves; the words
  keep their order for search engines. The rule (a link's `?m=UK`, the saved choice, the time zone) is `lib/visitor-market.ts`, which the
  header's market button now uses too. A country with nothing to list is one line at the end.
- **What people open most, first**, 24 a country (`rankBy`), instead of the widest gap in money.
- **Nothing that is not out yet.** Nothing among today's rows was one, but Blazing Fist's boxes would have been listed as soon as a store undercut the others.
- The Black Friday and Cyber Monday page draws the same rows (`HolidayDealsPage.tsx`); its headings and its order are unchanged.

`tests/sale-rows.test.ts`, `tests/visitor-market.test.ts`.

## 2026-12-23: The launch board shows its prices on a phone

The board a pre-order page gets on release day (Blazing Fist, 29 January) was a table at least 480 px wide: on a 390 px screen the cheapest price, the thing
people come for, lay beyond the edge. A phone now gets two columns, the product with "In stock at 5 stores · 2 sold out" (and the MSRP line) under
its name, and the price beside it. From `sm` up the table is as it was. A new column needs a place in both. `tests/launch-board.test.ts`.

## 2026-12-24: Pages that went live empty: a folder shared by the processes of one build

On 24 December `/boxing-day`, `/lunar-new-year`, `/preorders` and `/movers` were live without a product, although the stores had deals.

- **What happened.** A release is built from the import it comes with, but every process of the build still downloaded the published prices
  again, all into one folder of `/tmp` (`lib/live-data.ts`). One replaced that folder while another was reading it; the other kept an empty
  catalogue and drew its share of the pages with it, for a day. Seen again on purpose: with four processes at once, 2 of 160 came up empty.
- **Now.** A build whose own prices are the published ones downloads nothing (`servedAt`), and a manifest that GitHub still holds from
  yesterday no longer replaces the prices of a newer build. A process that does download gets a folder of its own and clears up only that.
- **The Hot 100 had no chart and a product's price history no TCGplayer line** on every process that had downloaded prices, since 16
  December: `data/history` is not part of a snapshot. What a snapshot does not carry is now read from the build (`read`, `lib/data.ts`).
- The publish step takes "built with" for a yes: when the release is live before the purge, no page of it is stale.

`tests/live-data-folder.test.ts`. Lorcana Compare and Cyberpunk Compare share this code and got the same change.

## 2026-12-25: The full-screen hero and scroll motion

Owner, 25 Dec: "I like the old hero was better, where it's just one massive screen, and it filled up the entire screen. And I want
more scroll animations ... whilst keeping our ads there as well". Ported from TCG Prices (its DECISIONS.md, same day). It reverses
the "no glow, short hero" look of 22 Dec.

- The hero fills the window under the header. Same h1, sentence, search and pill; under them a hand of up to five real products, the
  most opened ones with their cheapest price in the visitor's market (`lib/hero-hand.ts`), fanned out by the scroll, and the ways in
  as one bar at its foot. A targeting reticle of our own drawing sits behind the boxes and turns with the scroll. The unused HeroArt, HeroCards and HeroSparks are gone; the page wrapper's bare `header` rule now names the site header only, so a page's own heading block no longer paints a box over the light.
- One block at the end of `globals.css`, `show:start ... show:end`: blue and gold light behind the hero and, softer, behind the top of every
  other page; rows, tiles, guides and price tables settle into place as they come into view. CSS scroll timelines only: no script,
  transforms only, never opacity, so nothing is ever hidden. Reduced motion turns all of it off. Delete the block to undo the look.
- Unchanged: URLs, titles, h1, h2 outline, JSON-LD, ads and paid rows.

## 2026-12-25: Bronze, Silver, Gold and Diamond, and a Premium drop-down (owner)

Bill, 25 Dec 2026: "It should be bronze. Bronze is free tier. Bronze, silver, gold, and then diamond ... diamond is the LGS functionality, and it
should be quite a lot more expensive", "silver should start at our lowest price currently", "a drop-down menu of premium ... for all of our websites".

- **Plans.** Silver is what Premium was (US$4.99 a month or 39.99 a year, 5.99 / 49.99 for new subscribers from 1 January 2027); Gold US$9.99 / 79.99;
  Diamond, for game stores, US$79.99 / 799.99. The shared account at RiftCompare bills them; a member keeps what they pay for. Passes give Silver.
- **/premium** is the shared plan page (`components/plans/`, the same files on every site; `lib/plan-config.ts` is this site's own words).
- **Eleven tools** at `/premium/<tool>` (noindex): Movers Board, Momentum Score, Steady Climbers, Budget Risers, Vanishing Stock, Price Gaps, Floor
  Finder, Set Heat, Store Match-up (Gold), Store Pricing Report, Stock Gaps (Diamond). Everyone sees the first five rows.
- **Data: independent stores' own prices only.** TCGplayer's, eBay's and Amazon's terms do not allow a paid tool built on their data, so their rows
  never reach these files (`NOT_A_STORE`, `tests/gold.test.ts`). `scripts/gold.ts` folds each price update into `data/state/store-history.json` and
  writes `data/public/gold-<MARKET>.json`. The history was seeded from `data/store-lows/` (prices from 16 November) and from the price files in git
  (store counts since mid December). The ops check "Premium tool files" is red when they are over four days old.
- **The header and the phone menu** carry the Premium drop-down with every tool. The cheapest price and every price row stay free.

## 2026-12-25: a TCGplayer price stays in US$ in every region (owner)

Owner: "even let's say if rifcompare is in Australian mode ... you can only buy it in USD and it ships to Australia. We should keep the
USD there. Like we should indicate it like in the native currency." TCGplayer's ad tiles (rails, inline block, phone strips, dock,
takeover, deals bubble) show the US$ price TCGplayer charges, written "US$" outside the US, and say so in the block's note. This reverses
the ≈ conversion of 2026-12-10 (his earlier ask); a price in a currency the shop does not charge is not a price anyone pays. The history
chart's TCGplayer line is still converted, and labelled so: two currencies cannot share one axis. `tests/ad-native-currency.test.ts`.

## 2026-12-25: The sitemap offers fewer, better pages with true dates (owner: "completely redesign the way we get SEO"; "make sure we redesign the other sites too")

- **Pages for shops, partners and lawyers are not offered** (contact, creators, widgets, embed, advertise, list your store, legal), nor the Black
  Friday and Cyber Monday pages outside 1 October to 7 December. They stay live, linked and allowed. One list: `lib/sitemap-rules.ts`,
  `tests/sitemap-rules.test.ts`.
- **A date is the day something changed.** Every address said "changed today", which teaches Google to ignore the date. A product carries the
  day its price last moved (`productLastmod`), a set, pre-order or type page its newest product's, a list rebuilt from the day's prices the
  import's time, and anything with no recorded change no date at all.
- Model kits keep no price history, so a kit page carries no date.

## The sign-in page: a Google button that is there from the start (2026-12-25)

Owner: "continue with Google always takes a couple milliseconds longer to load … it needs to be the same size". Google's script draws its button inside an iframe, late and at most 400px wide. So our own "Continue with Google" link, the same size as Discord's, is in the page from the start and works by itself (the redirect sign-in); once Google's in-page button has loaded it is laid over the link at the same size (`GoogleLayer.tsx`), and nothing moves. `tests/signin-page.test.ts`.

## The product lists: the photo is the tile (2026-12-25)

Owner: "the other pages can be designed so it's much nicer … probably a better one for SEO as well … we got to redesign all the other pages". On
the sealed, type, set and sets pages: a product is its photo on a lit plate, no box around the plate, and the plate's floor takes the colour of the
product's shape (`shapeOf`, `components/list/TypeArt.tsx`). Product types are pills with a small drawing of the shape (ours, never a maker's box). One
slim bar that stays under the header holds the search, the set, the price and the sort. `WallView` switches between pictures and a price list (CSS from
`html[data-wall]`, remembered in the browser). The sets page keeps its table, with each set's
box in front of its name; on a phone each row is a small card. All of the styling is one block in `globals.css`, `wall:start … wall:end`.

On a type page the products now come before the release-order table.

Unchanged: every URL, title, h1, h2 (the type links' heading is now for screen readers) and JSON-LD, the ads and their places, the filters and what they do (the bar gains a search by name).

## 2026-12-25: /premium is a member's dashboard (owner)

Owner: "for users who are already premium ... Can we design the premium dashboard a bit better? And like when they click premium, they
immediately enter the dashboard, and then within the dashboard, they have the option to like change the plan as well."

- **A member's /premium is their home** (`components/plans/MemberHome.tsx`, the same file on every site): their plan and its next date, four
  counts and a board from today's Gold file, their own watches, and every tool their plan opens. A visitor and a free member still see the plans.
- **Premium goes straight there.** In the header the word is a link for a member (hovering still opens the list of tools); the phone menu
  opens with "Premium dashboard".
- **"Change plan" opens the plans in place.** Up to Gold, over to yearly, down from Gold to Silver, and keeping a plan that is set to end all
  happen on the subscription the member already has, behind a second press that says what happens to the money. Never a second checkout.
  RiftCompare's `/api/sister-premium/plan` does the step and says which steps are open; a step it does not offer is not shown.
- A Silver member sees the free top rows of the Gold tools, labelled so. Only shops' own prices and shop counts, as in the tools.

## 2026-12-25: Product, set and guide pages: the photo leads

Bill, 25 Dec: "Now we've got to focus on our other pages ... So yeah, we got to redesign all the other pages of our websites now
that we got the homepage right."

- **Product page.** The photo stands on a bright plate with a soft shadow, bigger on phones, and the price is the largest figure.
- **Set page.** The header has no box; the set's own products are fanned beside its title when three have a photo. The quick-buy rows
  carry larger photos.
- **Guide page.** Its product photos sit on a light gradient instead of a grey box.
- **Unchanged:** addresses, titles, headings, structured data, price tables, paid rows and their order, ads.
- Styles are one block, `stage:start ... stage:end`, near the end of `globals.css`.

## 2026-12-26: No star rating on the home page (owner)

Bill: "I think we can get rid of our rating from our website homepages - i think its pointless for now. 39 is too few and a rating
under 4.5 isnt particularly good". The home page no longer shows the score or the reviews beside it. Visitors can still rate the site
from the footer, and the scores keep being collected, so the block can come back when the number helps.


## 2026-12-26: One lost script file no longer blanks the page

Google's live test of a DexCompare page (same Next.js version, 25 Dec) came out as an empty `<body>`: two script files did not load and React
wiped the page the server had sent. Broken on purpose, 19 of 26 files blanked a YGO Compare page and 11 of 15 a FigureCompare one.
`src/lib/keep-page.ts`, an inline script first in `<head>`, keeps the page as sent when a `/_next/` script fails and puts it back if it is wiped.
Every browser gets the same; it does nothing while nothing fails. Not proven to be why Google leaves pages out. `tests/keep-page.test.ts`.

## 2026-12-26: the Premium button on a phone

Owner: "the premium button on mobile is still a bit glitchy". Tapped on every site in an iPhone browser. Rules that came out of it:

- **An open menu survives a small scroll.** It used to shut after 3px, which is a thumb resting on the screen. It shuts after 80px of page scroll, a tap outside, Escape or a second tap on the button.
- **On a phone the menu is a sheet from the header to the foot of the screen.** Its own list scrolls, never the page under it, and "See Premium plans" stays in reach above any bottom bar.
- **A star button opens the same menu;** it does not jump to the plan page. The button never sits on another control or disappears on a common phone size.
- Check it by tapping and scrolling at 360, 393 and 430px, not from a photo. `tests/premium-menu-phone.test.ts` pins the parts a test can read.

## 2026-12-26 — /boxing-day opens as a poster, with its own link picture (owner)

Owner, 26 Dec: posts must link to "a Boxing Day like landing page … very nice, very cool … very understandable, and very artistic and graphic", and
"the link thumbnail should also mention Boxing Day". The address is unchanged and the day's live deal lists stay under it.

- `components/boxing/` draws it (the same files on every card site; styles in `boxing.css`, imported by the page, never by the component).
  `content/boxing-day.json` holds each product's cheapest in-stock shop, read on the shop's own page on 26 December, beside our lowest price of
  Black Friday weekend. From 27 December 06:00 UTC the site's own lowest price stands in (`withLivePrices`); one far from what we read is left out.
- Never a "was" price, a countdown or a converted price: a higher price says so ("Cheaper on Black Friday").
- `/bd26/link.jpg` is one fixed picture (the open box, "Boxing Day", the site's name) and names no price. The cut-out product photos in
  `public/bd26/` are drawn once for this page, like the other share pictures; product pages still hotlink theirs.

## 2026-12-26: Pre-order pages link to the set's boxes, not a "card list"

The site is sealed only, so the set page a pre-order page links to is its boxes and packs. The link said "card list". It says what is there now.

Same day (owner: "make each thumbnail a different graphic rather than a standard one"): this site's link picture is its own drawing (`public/bd26/link.jpg`), under a new file name so no app keeps the first one. Never reuse another site's.

## 2026-12-28: Filters are all in view on a phone

A RiftCompare visitor on a phone could not get at the card filters ("il est plutôt difficile d'accéder aux différents filtres des cartes en
haut"). Checked on every site at 360 and 390px: the rows of pills over the lists scrolled sideways with a hidden scrollbar, so only two or three of them showed and nothing said there were more (on a mouse, some could not be reached at all). Bill asked for the fix on every site at once.

A row that does not fit now ends in a "More" button that opens all of it, wrapped (`src/components/MoreRow.tsx`); a row that fits has none.
Nothing moves on load, every link stays in the HTML, headings and addresses are unchanged. Not chosen: wrapping every row from the start,
which pushed the products down up to 400px. A new row of pills goes inside `MoreRow` (`tests/filters-in-view.test.ts`).

## 2026-12-26 · The phone header is one row, and Premium is one steady button

Owner: "Premium is still super glitchy on mobile phones and also I don't want two rows for the header. Fix pls".

- The header was already one row on a phone; only the button changes here.
- What glitched: the button was a `<button>` until the account answered, then a wider link in its place, so it moved under the finger
  and a tap in between was lost; and its panel was fixed inside a blurred header, which is the box such a child is placed in.
- `PremiumMenu` is now ONE link for everyone, the same width before and after the account answers (this browser remembers the last
  plan). For a visitor a tap opens the list; a member goes to the dashboard. A tap before the scripts arrive still leads there. The
  list hangs from `<body>` and on a phone is a sheet under the header with its own scroll. `tests/premium-menu-phone.test.ts`.

## 2026-12-27 · Boxing Day look off, and the in-page ad where people decide

The owner, 27 Dec: "boxing day is now over so the sites should now go back to default theme with smarter ad placements".

- **Look:** the Boxing Day and Boxing Week dressing ends on 26 Dec (it was set to run on to 31 Dec, then a January sales bar). The offer bar at the top is gone.
  The `/boxing-day` and January sales pages keep their addresses and plain text links: Reddit posts point at them.
- **Ads, what was wrong:** the side rails and the phone top strip went off on 21 Dec, but the in-page TCGplayer block still hid itself on
  phones (for the top strip) and on wide windows (for the rails). Neither was there, so those visitors had no in-page ad at all.
- **Ads, now:** the block hides only while another TCGplayer block really shows (`phoneTcgHide`). On a product or set page it leads with
  that set's own products and names the set when three or more are from it, else "Popular sealed". One block a page, moved from the very end to
  right after the prices (product) or the products (set). Never above prices or content, never beside a buy button, never floating.
- **Kept off:** the top banner, the side rails and the eBay strips. Tags are unchanged (`<page>-phone-tcg`), so clicks compare by date: before 27 Dec
  against after. No A/B test. Still behind the traffic gate
  (`ADS_ON`): nothing shows until the site has the visitors for it.

## 2026-12-28 · The card pages are hidden from Google only; the kits stay

The owner's card, 28 Dec: "Yes, one site per game" (YGO, SWU, Fab, Gundam cards and release-date product pages hidden from Google only;
links between our sites stop counting; all stay open, and it can be undone). Why: a dozen of our sites carry the same prices of the same
products and mostly link to each other, and Google has taken most of them out whole. That this is the cause is our best reading, not proven.

- **`lib/google-cards.ts`:** product, set, sealed type, pre-order, Hot 100, movers and price report pages of the card game say noindex to
  Google by name and stay open to every other engine and assistant. TCG Prices shows Google those prices. The home page, every kit page,
  the guides, tools and shops stay in Google as they were.
- **Two lists:** `lib/all-pages.ts` is every page we ask some engine to list (IndexNow sends Bing all of it); `/sitemap.xml` is that list
  less the card side. A new page type goes in `all-pages.ts`; a new card page also takes `robotsFor(CARD_PAGE)`.
- Undo: `CARDS_HIDDEN_FROM_GOOGLE = false`. `tests/google-cards.test.ts`.
- **Links between our own sites are `nofollow`** (the footer cluster and `/our-sites`). They look and work the same for people. Rift Compare's change waits for
  February (its release push). Undo: take `nofollow` off again; the tests that pin it say where.

## 2026-12-28 · Premium, quieter (owner)

"i feel like premium has too much now and looks way too flashy. I want it more subtle and the same vibe as mtgstocks". Newer than, and in
place of, the gradients, medals and graphics of 25 Dec. The same change on every site.

- **Header:** plain "Premium" text with a small arrow. The menu is one column of about ten names, a line, then "See Premium plans". The other
  tools are one press away, on the plan page, the dashboard and along the top of every tool.
- **Plan page:** a headline, two lines, the billing switch and four flat cards. Only Gold has a solid button. The full comparison is folded under
  the cards, and the questions are down to four. The art, the photo fan, the ribbon, the medals and "What's inside" are gone.
- **Home page:** one tool, two real rows and two faded ones, one button. No tabs.
- **Dashboard:** a plain heading, and the tools as a list of names.
- **The header's own Premium link** below the menu's width is plain text; its gold pill and star, and the bordered box around "Premium", are gone.
- Plans, prices, what each plan includes, checkout, and every address are unchanged. `tests/premium-quiet.test.ts` keeps the look.

## 2026-12-28 · The quick view opens with eBay's and TCGplayer's listings (owner)

"why did they add listings at the very bottom of the quick view now? They should be at the very, very top of the quick view". His sketch, on
every site; for quick views only it replaces 2026-11-17 (price history below the rows) and 2026-12-22 (eBay tiles under the photo, and
under the rows on a phone).

- **Computer:** left, the photo, the name, one line "Cheapest price $X Store" and TCGplayer's listings; right, eBay's live listings (up to
  eight, about four in view), the price history, then the price rows. **Phone:** the same as one list: photo and cheapest price, eBay, TCGplayer, a
  shorter chart, the rows.
- **What is listed** (`quickViewAds`, `lib/card-ads.ts`): this product's own listing first, then its set's, then the newest sets'. All from the
  day's import; no new eBay call. A TCGplayer tile shows its lowest listing, the figure the table's TCGplayer row shows, always US$.
- A visitor sees their own eBay's listings; with fewer than four, eBay US's follow in US$. A block with nothing to list is not drawn.
- The cheapest line is the row the table crowns (`priceRows().cheapest`), so a US$ price is never compared with another currency.
- Clicks: `quickview-ebay` as before, `quickview-tcgplayer` new. The paid rows in the table are unchanged. `tests/quick-listings.test.ts`.
- A kit's tile still opens its own page: kits have no quick view.

## 2026-12-28 — The home page's top: ads under the hero, falling cards, one section of moving prices (owner)

The owner, on every site: "let's also move the ad positions to the very, very top … right under the hero", "I like more of like the falling
cards … blur and unblurred kind of effect", "let's bring back the pop-up ads for non-premium users" and "have all of that inside the see
what's moving before you buy". Ported from DexCompare; Gundam, Lorcana, YGO and Cyberpunk Compare share the files.

- **Behind the traffic gate:** today it keeps this site's ads and pop-ups off, so the ads and the panel below are built and nothing of
  them is drawn, fetched or left as a gap. They appear at the first release after the gate opens.
- **Ads** (`HomeAds.tsx`, `HomeAdsKit.tsx`, `lib/home-ad-tiles.ts`): two wide cards right under the hero, TCGplayer (US$ market price) and eBay
  (the import's own listings, else tagged searches with no price), and one product of each inside the hero, a slim strip on a phone. Never
  Amazon, no new eBay call. The browser asks `/api/home-ads` once (CDN, six hours). `from=` home-browse-tcg, home-browse-ebay,
  home-browse-kit (Gunpla kits take turns with the boxes), home-hero-tcg, home-hero-ebay.
- **"Suggested for you"** (`SuggestedForYou.tsx`): every visitor who isn't Premium, never on a visit's first page, no timer, no backdrop, one
  prompt a visit, never over a buy button. `from=` tcg-suggest, ebay-suggest; event `suggest`.
- **Hero:** the hand no longer leaves over what follows it: it opens inside the hero. Eight real cards (`content/hero-cards.ts`, TCGplayer's
  own photos, hotlinked) fall behind the words, three on a phone. CSS only, a still picture under reduced motion. An empty list drops
  the site's box photos instead.
- **"See what's moving before you buy"** (`HomeMoving.tsx`, `lib/home-moving.ts`): movers, vanishing stock, price gaps, biggest savings, price
  drops, one at a time as the page scrolls, by tap or by keyboard. A board with under three real rows is not drawn; under two boards in a
  market shows the US ones, named as such. The three Gold tools keep two free rows. It replaces the boxes-first shelf, the look
  inside Premium and the day's deals; the newest boxes join the Most popular grid and the links they gave sit under it.
- No giveaway sign: this site has no giveaway page.
- Title, description, h1, canonical, JSON-LD and caching are unchanged. `tests/home-ads.test.ts`, `tests/home-moving.test.ts`, `tests/suggest-panel.test.ts`.

## 2026-12-29 · The home page says what we are, and stops lagging on phones (owner)

"I want people to know we are a price comparison website not a store"; "the dynamic home page is quite laggy on phone so make it better".

- **A line above the headline at every width:** "Price comparison site · N stores" (`components/home/CompareTag.tsx`). Above the h1, not after it: assistants
  keep about 200 characters from the h1, and those stay today's price.
- **Every product in the hero says how many stores its price was picked from** ("lowest of 38 stores"; a phone's side cards say "16 stores"), in the visitor's market.
- The bold line reads "Compare prices on …" (was "Buy … at the best price").
- **Phones and tablets (under 1024px) draw the same picture for less work.** The cards never stop falling, and a photo enlarged six times under a blur
  filter, masks over the stage and floor, the glass bar's backdrop blur and two breathing lights were all drawn again for every frame. Plain
  gradients stand in for them there; the falling cards, their blur-in and the scroll motion stay. A computer is unchanged.
- Measured on a phone screen with a processor slowed four times: Gundam 13 to 60 frames a second at rest and 26 to 42 while scrolling the hero, Rift 10 to 60
  and 22 to 44. Never put a filter, mask or backdrop blur back on the stage under 1024px: `tests/hero-phone.test.ts`.

## 2026-12-29 · The free price file holds independent stores' prices only (owner)

Bill's yes to making the free price files shop prices only, as Dex, MTG and OP Compare did the same day. `/prices.json` used
TCGplayer's price whenever it was the cheapest. People reuse this file on their own sites, and TCGplayer's prices are not ours to hand on.

- The file now takes the cheapest in-stock independent store per market (`storeItems` in `lib/price-api.ts`). A product no store has in
  stock in a market has no price there, and made-up alert items (launch boxes) are out: it lists real products only.
- `/collection` and the profile read a new static `/collection-prices.json` with the prices our product pages show, so a member's total
  does not change. It is for our own pages: not open to other origins and not advertised.
- The alert feed is unchanged. `tests/price-api.test.ts` checks every price in the file against a store's own listing.

## 2026-12-29 · Cases get their own block, with the price of one box (owner: "capture the market for Gundam")

- **Every Gundam booster box case holds 12 boxes** (`SITE.boxesPerCase`): GD01, GD02, GD03, GD05, GD06 and GD07 in shops' own listings (Flip Side Gaming,
  Pastimes, Dave & Adam's, Baruz Card). `lib/case-boxes.ts` counts booster box cases only, never a deck, sleeved pack or Deck Build Box case.
- `/sealed` opens with the cases someone can order today, newest set first (`#cases`, `from=sealed_cases`), and the home page's "Sealed" way in is now
  "Cases": the link to all sealed products sits right above it.
- The buy block says what one box costs inside a case, marks a pre-order, says US$ outside the US, and shows TCGplayer when it is cheaper than the shop in
  the same currency (an Eternal Nexus case read $1,895 with TCGplayer at $1,115).
- No new page, URL, title or heading outline change on set pages. The case guide is on TCG Prices, which shows Google the card game.
- Read on 12 January and after Blazing Fist (29 January 2027). `tests/case-boxes.test.ts`.

## 2026-12-29: the new-year guide, with blocks that move as you scroll (owner)

Bill asked for new-year guides on every site with scroll animations on the posts themselves. Ours: `/blog/gundam-card-game-2027-release-dates`. Every 2027 date is from Bandai's own product pages, set beside what the 2026 boxes and cases cost.

- `lib/story.ts` + `styles/story.css`: a photo shelf, a timeline, bars and figures in plain HTML with CSS scroll timelines. No script; every word and
  number is in the page with motion off; only transform and (on a computer) blur move, and reduced motion turns it off. `blog/[slug]/layout.tsx`
  imports the stylesheet, because the tests render the page itself.
- Prices in the text are dated figures from our own daily history, so the comparison stays true when prices move. No forecast.

## 2026-12-29 · "See what's moving" changes calmly, in place (owner)

"the scoll animation that swaps the tabs from deals to movers etc is way too crazy and shifts way too fast and doesnt look modern." The boards
slid sideways, tilted and blurred, one every 480 ms, and a fast scroll played every one of them.

- The boards now lie on one stage that stands still while the page scrolls a stretch below it (38% of a screen a board). One fades into the
  next where it is, over about a second, with a short upward drift; the pictures follow a beat apart. Only opacity and transform move.
- `components/home/use-moving-stage.ts` (the same file on every site that has the section) decides: at least 0.9 s between two changes, none
  while the page is only passing through, straight to the board the scroll rests on. The line under the chosen tab fills with the scroll.
- A tap, an arrow key or a sideways swipe goes straight to a board. Nothing is pinned under reduced motion or where the stage does not fit the
  window (short phones): plain tabs then. Without scripts every board shows. All rows stay real links in the server's HTML.
- On a phone the four products are a list, so a whole board is in sight at once. `tests/home-moving.test.ts`.

## 2026-12-29 · The home page shows what the site does while you scroll, and the search box can be tried with a tap (owner)

"when you scroll down, it visually like shows you like what our website does ... like the price rows and everything in a very, very like very cool
dynamic visual way", and "some suggestions in the search bar for people to click on ... it kind of auto fills it".

- `components/home/PriceStory.tsx`, right after the ads under the hero: one still stage, four steps set by the scroll (`use-moving-stage.ts`). A
  search is typed, the shops' prices arrive, they fall into order with the cheapest on top, then the price line draws. It answers "is this a shop?"
  by showing: you buy from the store, never from us.
- Every figure is real and in the shop's own currency: a product four or more independent shops have in stock today, five of them spread from the
  cheapest up (none over 1.6 times it, so the gap is not flattering), and its recorded daily prices. No eBay, TCGplayer or Amazon price is in it. No
  such product in a market: no section.
- Only opacity and transform move (the line is revealed by a clip). Nothing is pinned under reduced motion or in a window it does not fit: the steps
  are buttons then. The scene is hidden from screen readers; the four steps and the link to all the prices are words in the HTML.
- `components/home/SearchTries.tsx`: up to four searches under the hero's box. A tap types one letter by letter, as keys would, so the box's own list
  opens. It never sends the search. On a phone the box is not focused, because the keyboard would cover the list.
- Counted as `home_moving` `story:step:N`, `story:open` and `story:try:N`. The shared files are the same on every site; `story-site.tsx` and
  `HomeStory.tsx` are each site's own. `tests/price-story.test.ts`.

## 2026-12-29 · The scroll story sits after the ads and the products (owner)

"the scroll through demo should come after and all the ads and everything should still be the main focus on the homepage"

- `HomeStory` moves from right under the hero to below the ads, the moving prices, the product rows and the guides, just above the page's closing
  text and questions. This replaces the place given in the entry above. The story itself and the searches under the search box are unchanged.
- Never put it above an ad, a price row or a product row again. `tests/home-story-place.test.ts`.

## 2026-12-29 · Amazon's API is shared out by buy clicks (owner)

Bill: "We should give the API based on the ratio of buy clicks a site gets." Every site shares one Amazon allowance per country, and
since about 8 December Amazon sizes it by what the API's links sell. The 28 days to 28 December set each site's share of about 3,300
US calls and 1,000 calls in each other country (searches in one import plus price calls in one build). Here: US 30 searches (10 sealed, 20 kits) and 30 price calls (5 and 25), 8 and 10 elsewhere (was 0). The product and kit pages can show Amazon's own price again.
The numbers are ceilings: an environment variable can only lower them, and prices, matching and links work as before. This replaces the
splits of 2026-11-19 and later. To change it, take fresh buy-click totals for all sites and change every site together.

## 2026-12-30 · Price charts: 1 and 7 days free, the full history is Premium (owner)

Bill: "for non-premium accounts, they can only see like a 1-day change and a 7-day change. Whereas for premium users, they get the full
price history data. So the site should default to a 7-day change", and a press on 30 days, 3 months or All should "show like, get premium now".

- Every chart opens on 7 days, for members too. 30D, 3M and All are shown with a small padlock; a press opens one quiet line in place with a
  link to `/premium?from=price_history`. It never opens by itself. A range the record cannot fill yet is not offered (3M needs more than 91
  recorded days), and a product with a week or less has nothing locked. Rules: `src/lib/history-access.ts`, `components/premium/HistoryGate.tsx`.
- Pages and the quick view's data are one CDN copy for everyone, so they carry only the last week and the number of recorded days. A member's
  browser asks for the rest from its own CDN-cached route. The lock is on the page, like the Gold tools: the record itself is no secret.
- **The paid ranges draw the shops' own prices only.** TCGplayer's line stays in the free 1 and 7 days: its terms do not let us sell its data.
  A product with no shop price recorded therefore has no locked range.
- Market index charts, a member's own collection chart and guide texts are not changed.

## 2026-12-30 · The item page follows the quick view (owner)

"I want that structure for our item pages as well. Right now we have the best price on the item page. I don't like that ... We don't need to
have that there. Yeah, have the same format, please."

- Left: the photo and the name, TCGplayer's listings, the price alert. Right: eBay's live listings, the price history, then the price rows. A
  block with nothing in it is not drawn. A phone reads one column: product, eBay, TCGplayer, history, alert, rows.
- The best-price box and the jump links are gone. The one-line answer under the name stays (search and AI assistants quote it), with one link
  down to the price rows.
- The listings are the quick view's own blocks and data: no new call to eBay or TCGplayer, never a price row, a rank or "the cheapest".
- Unchanged: addresses, titles, the h1, JSON-LD, the order of the price rows.
- Gunpla kit pages too: no TCGplayer (it sells no kits); eBay's row is the kit's own listing, then its grade's popular kits. The phone's top buy block is gone; the bar at
  the bottom stays.
- `tests/item-page-order.test.ts`.

## 2026-12-30 · Premium opens at once, a dashboard anyone can see, and a 7-day trial (owner)

"if I hover over it, it should have the drop down, yes, but if I click on it, it should take me to the page"; "Let's give people a 7-day trial ...
we can just say like $0 today"; "a premium dashboard that even non-premium users can see ... a really cool scroll animation"; "it just says my
watches. It doesn't have any details there."

- The header's Premium is a plain link to `/premium` for everyone. A mouse over it still shows the list; a visitor's Silver lines there open that
  feature on the dashboard, which says what it does and how to get it.
- `/premium` opens with the trial button, then every feature with its icon, then the scroll show (`components/plans/PremiumShow.tsx`): one feature
  at a time on a still stage, moved by opacity and transform (soft focus on a computer only), drawn plainly under reduced motion. Its figures are the shops' own prices.
- The trial is 7 days, card required, one per person, on Silver and Gold, given by RiftCompare's shared checkout, which also tells us when an
  account has had it. This replaces "no trials" (11 December).
- Locked controls lead straight to `/premium`. The signed-out alerts page says what alerts do, what is free and both ways in. One line about
  Premium follows a set alert (and the deals list, where there is one). No new pop-up.
- The collection is free, so it is no longer sold as a Premium feature. `tests/premium-open.test.ts`.

## 2026-12-30: Premium in the phone menu opens the page

The live check after the Premium release found that on sites whose phone header has no Premium link, pressing "Premium" in the phone menu
still only opened a list. The owner asked for the page ("if I click on it, it should take me to the page"), so the word is now a link to
`/premium` and only the arrow beside it opens the list (`PremiumMenuList`, `tests/premium-menu-phone.test.ts`).

## 2026-12-30: A free day of Premium for coming back (owner)

Bill: "we need a better loyalty system [...] there should be like a progress bar towards like 1 day of premium, and they can claim it".

- One slim row (`components/plans/DayBar.tsx`) shows the points toward a day of Premium, today's check-in and the claim: on the home page under the
  ads, on the account page and on the Premium pages. 28 points is a day (seven check-ins in a row), one a week at most. The rules live with
  the shared account service (TCGEmpire `lib/loyalty.ts`, DECISIONS.md same date); this site only draws them and keeps no balance.
- `DayBar.tsx` and `day-bar.css` are the same file on every site with accounts; only `day-bar-adapter.ts` differs. Change all of them.
- Nothing opens by itself and nothing is checked in without a press. The page is served with the signed-out row, and every state is as tall.
  The answer is kept in the browser for an hour, so it costs at most one request an hour and only for someone signed in. A dot on the
  account link says today's check-in is waiting.
- Points are never given for pressing an eBay, Amazon or TCGplayer link: Amazon's programme bans it and eBay has not approved it.
- `tests/day-bar.test.ts`.

## 2026-12-30: The card gallery of the next set

The owner asked for galleries of every card shown before the launches from 29 January, for each game and in Google. One page per set, a guide, never a
page per card.

- `gallery: "<slug>"` on a post draws the set's gallery (`lib/launches.ts`, `components/launch-gallery/`, the same files on the sister sites) where its
  html says `<!--launch-gallery-->`. `scripts/launch-cards.ts` reads the cards daily from TCGCSV's copy of TCGplayer's list into `data/launch/`.
- Under six cards with a picture there is no gallery and the post is its list of names, so a page is never an empty promise.
- Pictures are TCGplayer's own, hotlinked. Never another site's scans, a stolen file or invented art.
- The names come from the public reveals as ExBurst lists them, with the date read. Guides stay visible to Google here (only card pages are hidden).
- `tests/launch-cards.test.ts`.

## 2026-12-30 · No page spotlights the best price or the store that has it (owner)

"we should not have like an area saying like just specifically spotlighting the best price, like buy from, like cheapest at this site [...] It should be like
a non-biased price row where you have all the price rows, and we still just have eBay and TCG Play at the very top [...] I think it should be like global
standard."

- Gone everywhere: a box, sticky bar, button, tile line, answer sentence, FAQ answer, share text or link picture that names one store as the cheapest.
- In their place: "From $X · N stores" and a link to the price rows. On a phone the bar at the bottom says "See all prices" and goes to the rows.
- Kept: the rows themselves with the small Best price tag, paid rows on top, lists of deals on several products, carts and basket plans, price alerts.
- Expect fewer one-tap clicks to stores from the release date: the short cuts to one store are gone. It is not a fault.
- `tests/no-price-spotlight.test.ts`.

## 2026-12-30 · The Premium page has one order (owner: "the scroll organisation is messy")

Every feature was told twice before the plans, and the plans started more than six screens down on a computer. The page is now, on every site:

- The offer with the price note; "What Premium does"; the four plans; "Not ready for a plan?" (the ways in without one); "Every feature, by plan" with the
  folded comparison under it; the questions. One heading each, one gap between them.
- The scroll show keeps the list of its features in view and changes only what is inside one still card. One feature leaves before the next arrives, and each
  takes about half a screen of scroll. A screen under 620px high, no scripts or reduced motion: plain cards one under the other.
- `PremiumShow.tsx` and `show.css` are the same files on every site (OP Compare's import differs). `tests/premium-open.test.ts` pins the order.

## 2026-12-30 · eBay's ads get the attention TCGplayer's had (owner)

"Why are we sending triple the buy clicks to TCGPlayer than eBay can we fix that pls - get more eBay ads more attention"

- eBay's row was already first in every price list, and most boxes have an eBay listing, so neither was the cause. What was: TCGplayer's listings came first
  in the home page's ads and the "Suggested for you" panel, and eBay's tiles in the quick view and on product pages had no button.
- Each eBay tile there now shows its name, price and a solid "View on eBay" button (`QuickListings.tsx`).
- eBay comes first in the home page's ads and in "Suggested for you" (`mixStores`, the same file on every card site); the two still take turns.
- No row moved, no price changed, no eBay call was added, and nothing names a cheapest shop. TCGplayer keeps every spot it has: the aim is more eBay
  clicks, not fewer TCGplayer ones. Read both together two weeks after release.
- **The new side rails and the strip under the title carry both shops:** eBay on the left with a solid button, TCGplayer on the right; in the strip they take
  turns, eBay first, and each tile names its shop. Each product shows once, at one shop. eBay's price shows only from a listing our import read in the last 26 hours, else the tile is an eBay search
  with no price (`lib/ebay-turn.ts`). No eBay call added, and the strip keeps its height, so nothing moves.
- `tests/ebay-attention.test.ts`.

## 2026-12-30 · TCGplayer's listings lead every page: down the sides on computers, under the title elsewhere (owner)

"Why are the TCGPlayer ads listings at the bottom of every page. They should be higher up or on the sides." And: "for pages like the homepage where we
already have the ads we should probably put it on the sides."

- **Why they were at the bottom:** on 21 December the side rails and the top banner went off ("too much of us, repels people"), which left only the block
  under each page's content. This entry reverses the rails half of that day; the banner above the title stays gone, and its code with it.
- **Computers with room beside the page: both side rails** are on again, on every page. They stand still (never follow the scroll). On a home page
  they start under the hero and its two shop ads, which already carry the listings there (`lib/use-rail-top.ts`).
- **Narrower (phones, tablets, small laptops): one compact strip right under the page's title** (`TitleAds.tsx`), and no second block below that page's
  content. A set page's strip leads with the set's own products.
- **Item pages on computers:** a smaller photo, so TCGplayer's own listings under it are in the first screen.
- Watch: people leaving after one page, and TCGplayer clicks per 100 visits, against 21-30 December. Undo: `GUTTER_ADS_ON` and `TITLE_ADS_ON`.
- `tests/phone-tcg-ads.test.ts`.

## 2026-12-30 · Our widgets' credit line is our name, nofollow

Google counts a keyword-rich, followed link handed out inside a widget as link spam, and every snippet we gave away had one ("X price on
Gundam Compare"). The line under each widget now names only Gundam Compare, with `rel="nofollow"`, and so does the store badge. It still brings readers; it no
longer asks search engines for anything. Links worth having come from pages people quote, not from widgets.

## 2026-12-31 · A fast scroll speeds the home page's scroll animations up and skips none (owner)

"if I scroll relatively or moderately fast then it skips a lot of the animations which sucks - it should just speed it up but not skip them".
Measured: even a steady 500 pixels a second showed step 1 and then nothing until the scroll rested, because a passing scroll was kept from
changing anything (2026-12-29) and then went straight to the last. That rule is gone.

- `components/home/use-moving-stage.ts` (the same file on every site): the steps follow the scroll one after another, up or down, none left out.
  When the scroll is quicker than they are, every animation on the stage runs quicker (its playback rate, at most 6 times, no step under 240 ms)
  and is back at its calm pace once it has caught up. A tap still goes straight there; reduced motion is unchanged.
- The stage stands still a little longer (56% of a screen for a step of the story, was 42; 44% for a board of moving prices where there is one,
  was 38), so that a quick scroll has room for all of them.
- The story's search results had been there before the search was typed (the CSS variable they wait for was out of their reach). They now arrive as
  it is typed, and the typing is a fifth quicker.
- Checked at 500 to 5,000 pixels a second, with thumb flicks on a slowed phone and with a wheel: every step shows up to about 1,500 a second and
  on repeated flicks. A single sweep of three or more screens a second can carry the stage off the screen before its last step.
  `tests/price-story.test.ts`.

## 2026-12-31 · Cases first, and a push for items at US$600 and up (owner)

"More booster boxes and cases need buy click links pls. We need to advertise those. Cases first as well. Big ticket items. One case purchase can reach
out entire day target." Then: "we need a big push for big ticket items worth $600+ like cases and try to get the buy_clicks there and users to purchase
those items."

- **One rule for every shop ad** (`lib/case-first.ts`, the same file on every card site): sealed items at US$600 and up lead, then cheaper cases, a box or
  another product between each; anything past US$4,000 waits at the end. The home page's ads show a case in one shop and a box in the other. "Suggested for
  you" and the browse row follow the same order. It replaces "nobody is met by a US$1,000 case first".
- **"Get the sealed case"** (`components/CaseBuy.tsx`): on a box's page and in its quick view, one slim band between the price history and the price rows, with
  a buy button at eBay and one at TCGplayer. Everyone sees it. The same set's case only; each price is that shop's own, in its own currency, or "See price".
  A price per box appears only when the case's own title says how many boxes it holds. Tagged Ad; never a store row, "the cheapest", an alert or the feed.
- Every case's ad tile says "Case" on the photo, because the name under it is cut off and a US$700 case read as a dear box.
- "Booster Display Case" was read as a storage case, so those cases ranked as boxes (`lib/sealed-rank.ts`). Fixed. So is
  the count: "Vol.2 - Booster Box Case" read as two boxes, and the box price came out wrong.
- The import wrote no read time on an eBay price, so the side rails, the strip under the title and this band could never show one here ("See price"). It does now.
- No eBay call was added and no price changed. Read it by `buy_click` / placement `case-buy` and tier `case`, mid-January.
- `tests/case-first.test.ts`, `tests/case-buy.test.ts`.
- **Round two, the same day (owner: "the big push for this shouldn't just be for TCG prices, but for all of our TCG websites"):** "Cases" is a way in under
  the home search and, where three real cases can be bought, the first board of "See what's moving"; the cases list and a set's page open with sealed cases, each
  with its own eBay and TCGplayer button and tag. US$600 and up first, then what most stores have; none past US$4,000; with none to buy, nothing is drawn.

## 2026-12-31 · Google reads the kits people look up by name; other engines keep them all (owner: "less is more")

- Bill: "lets cut down on stuff to make our SEO better - less is more". We listed 1,079 addresses, 1,033 of them kit pages; Google showed 309 kits in 90
  days, all but one under 20 times, for two clicks, and 7 pages in the last 28 days.
- `GOOGLE_GRADES` (`lib/kits.ts`): Perfect Grade, MGEX, MGSD, Master Grade, RE/100 and Real Grade kits stay in Google's list (about 210), with the home
  page, /kits, every grade and scale list, the guides and tools. High Grade, SD, 30 Minutes and ungraded kits say noindex to Google by name only.
- They stay live, linked and in what IndexNow sends Bing and the others. By grade, never stock or price. To undo: `GOOGLE_GRADES = null`.
  Read on 10 and 24 January. `tests/kit-indexing.test.ts`.

## 2026-12-31 · The collection opens as a binder (owner)

Bill: "for the collection as well, I kind of want it to like, feel like a binder ... You can kind of like click on a button and it opens it as a
binder and like makes it look nice." `/collection` has an "Open my binder" button: a cover that opens, pages that turn by drag, arrow or key, nine card
pockets or four box pockets a page, set tabs, and a card that comes out of its pocket with its links. The list below is unchanged.

- `components/binder/Binder.tsx`, `binder.css` and `lib/binder.ts` are the same files on all 11 card sites with a collection: change every copy. `binderItem` in `components/vault/VaultView.tsx` hands it the list the page already drew;
  the binder fetches and prices nothing of its own.
- It never opens by itself. Motion is transforms only, no blur or mask (they lag phones), and off for reduced motion. The phone's Back button closes it.
- A sheet's `z-index` is React's: a drag must put its own value back, never "", or a sheet let go half way drops under the pile.
- Event `binder_open` (items). `tests/binder.test.ts`.

## 2027-01-01: the side ads are off; the listings lead from under the title (owner)

Owner: "are the ads on the sides doing anything? if not we can get rid of them".
- They were not. From their return on 30 December to 1 January (under two days, over New Year) the side rails took 4 of about 720 computer buy
  clicks on DexCompare, MTG Compare, RiftCompare, OP Compare and TCG Prices together. In two weeks of December they made A$128 on five orders, A$117
  of it one order.
- `GUTTER_ADS_ON` is false on every card site (`components/GutterAds.tsx`). The strip under a page's title (`TitleAds`), eBay and TCGplayer taking
  turns, now shows at every width, where wide windows used to hide it. Home pages keep their hero and browse ads.
- The rail's code stays, unused, so the switch can go back. `tests/phone-tcg-ads.test.ts` pins it off.

## 2027-01-01 · A guide to the new anime's kits and deck (owner: "All", from the daily ideas)

- `/blog/gundam-rg-xarx-zero-kits-release-dates`: the four dated products of Mobile Suit Gundam RG XARX-ZERO (anime, April 2027) and every shop's
  live price for the first one. One page, updated as kits get shop listings; no page per kit beyond the kit pages themselves.
- `{{kit:JAN}}` in a post draws every shop's price for a kit in the shop's own currency (`lib/post-render.ts`, `tests/xarx-zero.test.ts`).

## 2027-01-01: The region row is on the phone home page (owner)

Owner: "On mobile phone we should include the region switcher on the home page to pick a region".

- It replaces the phone rule that hid the row (26 November and 21 December, to cut clutter above the products): one line under the
  search, flag and code, every region in view, no second row and no sideways scroll.
- `globals.css` `region-strip` is the same block on every site; the header keeps its own region menu. Nothing changes at 640px and up.
  `tests/phone-region-row.test.ts`.

## 2027-01-01: 20% off the first year of Premium until 10 January (owner)

Owner: "lets give a new year discount for premium".

- 20% off the first 12 months of a new Silver or Gold plan, monthly or yearly, after the free trial. Silver US$4.79 a month or US$39.99 a
  year, Gold US$7.99 or US$63.99, then the normal price. Not Diamond, not passes, not a member's change of plan.
- It ends at midnight US Pacific after 10 January 2027 and switches itself off (`lib/premium-sale.ts`, the same file on every site). Pages
  are stored for hours, so the browser reads the clock (`components/plans/sale.tsx`).
- Why 20%: it brings back last year's yearly price without going under what members who joined before 1 January pay.
- RiftCompare's checkout takes it off for this site, so this must not go live before RiftCompare's. `tests/premium-sale.test.ts`.

## 2027-01-01: Shops are read twice a day, not once

Owner: "can we update our price that are not ebay prices twice as frequently as currently pls? expecially tcgplayer".

- `refresh-prices.yml` gains a run at 06:17 UTC, twelve hours from the main one. It makes no eBay or Amazon call and no release: its prices go live
  through the `live-data` branch. The daily release, IndexNow and the eBay pass stay on the main run.
- TCGplayer's prices here come from TCGCSV, which changes once a day (about 20:00 UTC), so the second run freshens shops, and TCGplayer only
  when it is the first to see that day's file.
- TCG Prices reads this data, so it gains too. Undo: delete the added cron line.

## 2027-01-01: The launch alert stands where launch readers land (owner: "yep lets do all of these then")

The offer he answered: a bigger "alert me" sign-up before the 29 January launches, so visitors come back.

- It stood only on the pre-order page, which few visitors open.
- It is now also one slim row, with one email box, on the home page under "See what's moving" (from 45 days before the street date), at the top of a
  guide about a coming set, and on that set's page under its products. Never above the prices, never floating, never a pop-up.
- Same alert, same promise: one email once a store has the box in stock after release, never for a pre-order. From release day the rows go and the
  pre-order page keeps the form.
- `place` on `launch_alert_submit` and `alert_created` says which spot earned the sign-up. Read 15 and 29 January; a spot with none goes.
  `tests/launch.test.ts`.

## 2027-01-01: Silver's next price rise is 1 March 2027, and product pages say what Premium does (owner)

Owner: "lets get more people to pay for premium. Also the prices should have increased by now. Can we schedule the next price increase for
March 2027 please?" He set the month; the figures and the day are ours, and the 1 January rise (to US$5.99 / 49.99) did happen on time.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$6.99 a month or US$59.99 a year, and a Month Pass is US$7.99 (it must cost more
  than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- It happens by the clock, with no release that day: `lib/plans.ts` (the same file on every site). RiftCompare's checkout charges for this site by the same clock.
- The note about it shows from 1 to 28 February only. Two months of "going up soon" is noise, and January already has the New Year offer.
- Why so few paid: the plan page sells, but hardly anyone saw it (RiftCompare 42, MTG Compare 33, DexCompare 28 visitors in two weeks). Most
  visitors only see a product page, so one quiet line sits under its price rows (`PremiumLine at="item"`). Never above a price, no pop-up, gone
  for a member.
- `premium_press` in Vercel counts a press on any Premium link, with where it was. Google's count misses visitors who refuse its cookies.
- Read two weeks after it goes live: presses, visits to /premium, checkouts. No presses on the line, and it goes. `tests/premium-item-line.test.ts`.

## 2027-01-01: A buy click says whether it was for a case or a box

- `buy_tier` said "other" for every click on this site: it read the kind from the link's `p`, which is a product number here. So nobody could tell
  whether the owner's push for cases (31 December) works, and the boxes and cases holdout never saw a case click.
- `lib/buy-tier.ts` reads it from words: an ad's own, else the product its row links to, else the page's. An ad never counts as the page it sits
  on. When nothing names a product, nothing is claimed.
- Case and box numbers on this site start with the release after this. Never compare them with the days before. `tests/buy-tier.test.ts`.

## 2027-01-01: Hidden from Google no longer means hidden from Brave and Claude

Owner, 1 Jan: "we need to capture all of these AEO opportunities". A page held back from Google alone carried
`<meta name="googlebot" content="noindex, follow">`. Brave, one of the indexes Claude answers from, has no sitemap or IndexNow: it meets
pages through its own browser, and that code (`brave/web-discovery-project`) throws away a page when the letters "noindex" stand anywhere
in its `<head>`, without asking which engine they name. Read live the same day: every sealed list sampled carried it.
The tag now says `none`, Google's documented short form of `noindex, nofollow`. Google's answer is the same, the page stays out; the only
difference is that it no longer follows that page's links, and the pages we want in Google are linked from the home page and the
sitemap. Not a header (`X-Robots-Tag: googlebot: noindex`): we could not confirm that Bing reads the name in it. Brave still has to meet
each page, so this opens the door and promises nothing. Undo: write `{ index: false, follow: true }` back.

## 2027-01-01: The March rise is 30%, and it is said now with what waiting costs (owner)

Owner: "we should make this price rise quite significant as well. We should make it like a 30% price rise. ... it's called cost of delay. So people are
more incentivized to pay for something now if there is a cost for the delay", and "maybe we should say like, we'll be increasing the price every 3 months,
every quarter". This replaces the figures and the February start in the entry above.

- From 1 March 2027, 00:00 Sydney, a NEW Silver member pays US$7.79 a month or US$64.99 a year (30% more on both), and a Month Pass is US$8.99 (it must
  cost more than a month of the plan). Gold, Diamond and the other passes stay. Nobody already paying is re-priced.
- The note on the plan page shows from now until that day: today's price, the March price and day, and what waiting costs over a year (US$21.60 on the
  monthly plan). One quiet line, no countdown, no pop-up. Its figures are worked out from the prices (`RISE_HEADLINE`, `RISE_LINE`).
- It says the price for new members goes up every three months. That must stay true: the next rises are due 1 June, 1 September and 1 December 2027, and each
  is set before the one ahead of it happens. If a rise is ever skipped, take the sentence out the same day.

## 2027-01-02: The free day leads to a plan, and a padlock is one press from the free trial

Bill, 2 Jan 2027: "I like the retention idea ... check in to get like a day of premium. But we also want to try to get more people to pay for
premium because that's our stable source of income ... do everything in our power to, you know, get people to pay for premium."

- **A free day that ends somewhere.** While an earned day or a pass is on, the check-in row names its end and, once today's check-in is done,
  offers "Keep it" with the price after the free days, straight to checkout. When it is over one quiet link stays until the next one opens. The
  member's own Premium page has the same button at its top. Checkout already took these members, with the trial; no page had told them.
- **One press from a padlock.** The offer under a locked chart range starts the free trial itself (`plans/trial-start.tsx`), with "See plans"
  beside it. It used to open /premium, where the same button waited. An account that has had its free days is no longer told "7 days free" there.
- **Nothing more is given away.** The day still takes 28 points, one a week, never for a member on a plan. No pop-up, no email. Presses are
  counted as `nudge:free-day` and `gate:price-history`. `tests/keep-the-day.test.ts`.

## 2027-01-02: TCGplayer first, eBay second, Amazon third (owner)

Owner: "If there was a priority, it would be number 1 TCG Player, number 2 would be eBay, and then number 3 would be Amazon ... make all the
changes you need." This replaces every older "eBay first" and "cheaper of the two on top" rule (27 October, 6 and 17 November, 30 December).

- One order wherever the three sit together: the pinned rows above the shops, the strip under a page's title, the home page's ads, the sealed
  case offer, the "last viewed" bar, the quick view and the item page. The strip and the home ads still take turns; TCGplayer has the first.
- On a phone TCGplayer's listings now come before eBay's in the quick view and on item pages. A computer keeps the two columns (TCGplayer
  left, eBay right).
- The buy button on a list row (set pages and the sealed lists) goes to TCGplayer's own listing when it has the product at a US$ price.
- Unchanged: shop rows stay sorted by price, the Best price tag stays on the real cheapest, paid rows keep their small Ad tag, and no Amazon
  in strips or pop-ups.

## 2027-01-02: Local events near you (/events)

Owner: "we should probably have events on our individual compare websites ... happening like locally within the region".

- One page, `/events`: what local shops run, by region, state and day, with the price, the ticket link and a calendar file, then the big events where the
  organiser has published dates. No page per city or event: those would be thin.
- The list is the shops' own tickets, read once a day for every site by `Specifxx/tcgcompare` (`events.yml`, its `events` branch); this site copies its game's file
  (`scripts/events-sync.ts` to `data/events.json`) and visits no shop. The publisher's event finder is linked, never copied.
- Big events are typed by hand in `src/content/major-events.ts` with the page that says each date. A list over seven days old is hidden.
- `lib/events/kit.ts` and `components/events/` are RiftCompare's, the same on every site but `adapter.tsx` and `look.ts`. The ops checks are on tcgcompare and TCGEmpire.

## 2027-01-02: Fetch TCG is no priority row

Owner: "don't make fetch TCG like a priority price row. It shouldn't be at the very top if it's not cheap."

- `FETCH_PINNED` is false again (`lib/affiliate.ts`), reversing 2026-12-17: in Australia the Fetch TCG row sorts by price among the shops, in the price table
  and the quick view. It reaches the top of the shop rows only when it is the cheapest. TCGplayer, eBay and Amazon stay first.
- It keeps its small Ad tag, its referral link and its click count. The methodology page says it sits in price order.
- Turn the pin back on only when the owner asks.
- The site is sealed only and Fetch lists single cards, so no page draws the row today; the switch and the order are kept right for the day one does.

## 2027-01-02: The search box finds sets and card numbers

Owner, on mydextcg.com's search bar: "if you like search a set or a card number, like the search bar should also still work as well."

- This site lists sealed product, so a card's number ("GD01-001", "LOB-EN001", "SOR 012", "12/204 14") found nothing. Now it finds the set the card is from and that
  set's products (`lib/search-sets.ts`). A set's name or code ("OBF", "sv3") puts a link to the set page first.
- It only adds: a number is read only when the words found no product, a code more than three sets share names none of them, and nothing here touches store matching.
- `lib/card-find.ts` (set names, codes, mistyped words) is the same file on DexCompare, MTG Compare and the sealed card sites; change all of them. `search-sets.ts` is the same on
  the sealed ones. The ideas are common to every card search; the words and the code are ours.
- `tests/card-find.test.ts`, `tests/search-sets.test.ts`.

## 2027-01-02: One MSRP guide, list prices beside today's

From the study of tcgcompare.com (owner: "copy like how the SEO is doing and the strategy around that"): its list-price page per game answers a question people ask by name
("<product> msrp"), and no page here did.

- One guide, one address: a list price for each recent product, the lowest in-stock US shop price beside it, and how far apart they are. New sets are added to
  `src/content/msrp.ts`; never one page per product.
- A list price goes in only when somebody published it for that product (publisher, its distributor or the trade press), with the page it came from. What we work out ourselves
  (24 packs times the pack's price) carries a star. Nothing published: the product is left out, and no other country's price is worked out from the US one.
- `{{msrp:GROUP}}` and `{{msrpcount:GROUP}}` (`lib/msrp-table.ts`, the same file on the sealed card sites) read US shops only: no eBay, TCGplayer or Amazon, and no shop is named.
- `tests/msrp.test.ts`.

## 2027-01-02: A release timeline and a market page

Owner, on cardwatch.net, mydextcg.com, tcgcompare.com and pokeprice.gg: "I want you to implement all of these features in one pass and deploy it in one go."

- **Release calendar as a timeline:** what is coming, month by month, soonest first, with a countdown to the next date and links that jump to a month.
- **`/market`:** the week in one page, counted from our own history: how many products are in stock, how many cost less or more than seven days ago, the sets and the biggest
  moves. A week's change needs two shops on both days; a move over 40% is left out as a listing mistake. It counts and dates, and never says where a price will go. Seven days
  only, because longer history is a member feature. No shop is named as the cheapest.
- `lib/release-timeline.ts`, `lib/market-board.ts`, `lib/market-data.ts` and both pages are the same files on the seven sealed card sites. `tests/market-timeline.test.ts`.

## 2027-01-02: TCGplayer, eBay and Amazon always lead, one "View deal" button

Owner: "even if there isnt any ebay price there should be a link - check on ebay"; "THE TOP THREE ROWS SHOULD BE 1. TCGPLAYER, 2. EBAY, 3. AMAZON - AND IF THERE IS NO
PRICE JUST MAKE THE BUTTON SAY "CHECK ON XXX""; "WE SHOULD STILL HAVE SOME EBAY ADS AND THE EBAY PRICE ROW - JUST NOT USING THE API".

- **Every price table and quick view** opens with the three rows, also with no store in stock and on the pre-order lists. Until now none of the three had a row without a price.
- **Amazon for every sealed product:** the 2026-11-12 rule "no row where Amazon doesn't carry it" (`amazonCarries`) is gone. Its number is still only the API's.
- **One button** (`lib/buy-button.ts`): "View deal" with a price, "Check on ..." without one. Green for the three, grey for every other store, whichever is cheapest (the
  Best price tag still marks that row). Buttons that buy nothing use `.btn-primary`.
- **The eBay block is never empty:** with no listing of ours it shows this product and others of its set as tagged searches, with no price and no eBay call.
- **Gunpla kits:** eBay, then Amazon; TCGplayer sells no kits.
- **Singapore has no Amazon row:** we have no Amazon programme there. `tests/three-rows.test.ts`.

## 2027-01-02: My collection works like RiftCompare's, and is one tap away (owner)

"WE NEED TO IMPROVE THE COLLECTION TO BE SIMILAR TO HOW RIFTCOMPARE DOES IT ... WE NEED TO BE ABLE TO QUICKLY NAVIGATE TO IT AS WELL".

- The page: value today with this week's change, "Since you bought" (an item's paid price can be typed in), "What moved this week", a search that
  adds without leaving the page, then a picture of everything owned, dearest first.
- The way in: a Collection link in the header (icon from 768px, the word from 1440px, where the row has room), the phone's bottom bar, the menu.
- `w` in `/collection-prices.json` is the price a week ago on the SAME basis as today's, or absent. A price with no such record (often
  TCGplayer's own low) says nothing rather than comparing two different kinds of price; a change over 3x is a wrong listing and is left out. The
  week's total is said only when the items it covers are at least half of the value.
- `lib/vault-board.ts`, `components/vault/VaultBoard.tsx`, `board.css` and `CollectionHeaderLink.tsx` are the same files on nine card sites
  (Dex, MTG, TCG Prices, Gundam, Lorcana, YGO, Cyberpunk, Fab, SWU): change all nine. `tests/vault-board.test.ts`.

## 2027-01-02: 39 more UK and EU shops

Owner: "can we get some more eu and UK stores on our websitre please?"

Gundam Compare gains 34 UK and 5 EU shops (`src/content/stores.ts`), from one sweep of about 1,500 shops for all the card sites. Each was asked through this site's own
reader and had sealed product of ours in stock, in pounds or euros.

- Left out: shops under three months old, under a year old with no second sign of life, with no contact details, that take crypto only, that only hand
  over at a counter, or that are a second address of a shop we list. A shop that refused us was not asked again.
- English product only, as before. A euro-priced shop whose unmarked titles mostly mean German, French, Spanish or Italian boxes was left out of this
  site: our readers can't tell those from English ones. No matching rule was changed.

## 2027-01-02: The home page shows the rest of the site in moving tiles

Owner: "can we also copy some of the homepage animations that https://dextcg.com/#features and put it on our card engine for all our tcg websites?"
Only the idea is taken (feature tiles whose pictures move as you scroll): no code, picture or wording of theirs.

- `components/home/MovingTiles.tsx` (the same file on the eleven card sites) sits under the price story, low on the page: two drifting rows of real products, an
  alert on a real box, a collection filling up, the same box in each country at its own price. Every picture and price is today's data.
- The pictures follow the scroll (CSS view timelines, transform and opacity only), so a fast scroll plays them faster and skips none. Without support for that, or
  under reduced motion, every tile simply stands finished. No words are ever hidden. `tests/moving-tiles.test.ts`.

## 2027-01-02: small region switches where prices are read

Bill: "there should be some more small areas that helps the users switch regions in our websites". The header and the home page had the switch; someone who
landed on a list, an item or a quick view had to scroll back up for it. `src/components/RegionLine.tsx` is one line, a flag and the region's name with the browser's own
menu behind it, and it now stands on lists, by the price rows, in the quick view and in the footer wherever one was missing. It is 19 files here.

- The choices are the site's own `MARKETS`: a region added or closed changes every switch with no edit.
- It uses the header's own way of switching, so the pick is remembered and the page reprices or moves to the same page in that region.
- Never a pop-up, a banner or a heading, and no price is converted. 32px to the eye, 44px to a finger.

## 2027-01-02: Visitor counting starts when a person does something

Bill: "whats going on today? This is a huge issue can we fix please? I cant sustain this amount of cost"; "make sure you fix the other sites too". On 1 January a fleet of
robots running real Chrome opened some 200,000 TCG Prices card pages; each fired paid Vercel Web Analytics events, US$25 in a day. Of its sampled visits 73,000
loaded a page and 177 ever moved a mouse, scrolled, tapped or typed.

- `components/HumanAnalytics.tsx` and `lib/human-visit.ts` (the same files on every site) load Vercel's script only at the first real tap, key, scroll or mouse
  move. What came before (the page view, its source, test exposures) is held and sent then. A tab sends at most 300 events.
- Nobody is blocked and no link, tag, price or page waits for it. A person who leaves without touching anything is no longer counted, so visitor numbers step down
  on the day this goes live; buy clicks do not. Compare rates across that day with care.
- `tests/human-analytics.test.ts` fails a bare `<Analytics>`.

## 2027-01-02: the visitor counting fix went out at once

Owner, 2027-01-02: "make urgent releases just in case our other sites get flooded tomorrow". So the change that makes visitor counting
wait for a real person was released out of turn, with `[owner-now] [urgent] [deploy]`, instead of riding the next price release. That yes
covered this one release only.

## 2027-01-02: Vercel counts buy clicks only

Owner: "I only care about the buy-click events really. So can we remove all of the useless analytics across all of our websites so that it's only the
buy-click events that are showing through Versal analytics?" Vercel bills every page view and event, and buy clicks were under 2% of them.

- `lib/human-visit.ts` `KEEP_EVENTS` (`buy_click`, and `buy_product`, the same click with its product named) is the whole list. `guardCalls` stands in front
  of Vercel's `window.va`, so every other `track()` call is dropped in the browser and costs nothing; the calls themselves were left in the code.
  `COUNT_PAGE_VIEWS` is false: page views and visitors are no longer counted. Turning it on counts people who did something again.
- A server-side `track()` would skip that gate, so there is none (`tests/human-analytics.test.ts`).
- What stops: visitor and page view numbers, A/B test results (they need the "seen" event), visit steps, page speed, AI referrals, search words, ad views.

## 2027-01-02: Premium leads with the price lock

Owner: "Please make it clear that the prices are locked in for premium and it wont go up if you pay today when the prices go up"; "this is a big
selling point". The promise was the last clause of a small grey note.

- Under the plan page's main button there is now one plain box (`components/plans/PriceLock.tsx`): the lock first, then the March rise and what
  waiting costs. Each paid plan says its own price is locked in, and so do the padlock offers.
- It always names the normal price, never the New Year one: that 20% lasts a year, then the joined-at price applies.
- What is true in the billing: a running plan stays on the price it was bought at, monthly or yearly. Changing plan or billing, or cancelling and
  joining again, takes that day's price, and a pass is paid once and locks nothing. The page says so under "Will my price go up?".
- So never move a member's running plan to a dearer price: the page promises it. The dated box goes by the clock on 1 March 2027; the lock stays.
- `tests/price-lock.test.ts`.
