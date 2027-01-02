import type { Post } from "./types";
import { storyBars, storyFigures, storyShelf, storyTimeline } from "@/lib/story";

// New-year guide, 29 Dec 2026 (owner's ask). One question: when do the 2027 sets come out, and what is a fair price for a box or a case.
// Dates, MSRPs and pack sizes: Bandai's own English product pages (gundam-gcg.com/en/products/<code>.html). Prices: TCGplayer market in
// this site's daily history (data/history), 24 Oct and 29 Dec 2026, written as dated figures. A case is 12 boxes for the four sets compared
// (shops' listings); EB01 and GD04 are left out of the case table because we have not seen a listing that says.
export const post: Post = {
  slug: "gundam-card-game-2027-release-dates",
  title: "Gundam Card Game 2027 release dates, and what a box should cost",
  description: "Blazing Fist is 29 January, Cosmic Crisis 26 February, then sets in April and July. Every 2027 date from Bandai, and the box and case prices to judge them by.",
  date: "2026-12-29",
  keywords: ["gundam card game 2027 release dates", "gundam card game release schedule", "gd07 release date", "gd08 astral brightness release date", "gd09 newtype resonance", "eb02 cosmic crisis release date", "st15 unicorn awakening", "gundam booster box price", "gundam booster box case price"],
  html: `
<p>The Gundam Card Game has six English releases dated for 2027 so far. <b>Blazing Fist (GD07)</b> comes first on 29 January, then <b>Cosmic Crisis (EB02)</b> on 26 February, a Unicorn starter deck and <b>Astral Brightness (GD08)</b> in April, and a starter deck and <b>Newtype Resonance (GD09)</b> in July. A box holds 24 packs at US$4.99 each, so US$119.76 is list price. Four of the five 2026 boxes cost less than that today.</p>
${storyShelf([
  { src: 662114, alt: "Steel Requiem booster box", href: "/card/steel-requiem-booster-box" },
  { src: 682302, alt: "Phantom Aria booster box", href: "/card/phantom-aria-booster-box" },
  { src: 693103, alt: "Eternal Nexus booster box", href: "/card/eternal-nexus-booster-box" },
  { src: 693621, alt: "Freedom Ascension booster box", href: "/card/freedom-ascension-booster-box" },
  { src: 710652, alt: "Stardust Trails booster box", href: "/card/stardust-trails-booster-box" },
])}

<h2>Every 2027 release date so far</h2>
${storyTimeline([
  { when: "29 January 2027", title: `<a href="/sets/blazing-fist">Blazing Fist (GD07)</a>`, text: "The seventh main set. Packs of 12 cards at US$4.99." },
  { when: "26 February 2027", title: "Cosmic Crisis (EB02)", text: "The second extra booster, four weeks after Blazing Fist. Packs of 12 at US$4.99.", soon: true },
  { when: "16 April 2027", title: "Unicorn Awakening (ST15)", text: "A bigger starter deck at US$39.99: 50 cards, 25 extra cards, tokens, dice and a bonus pack.", soon: true },
  { when: "23 April 2027", title: "Astral Brightness (GD08)", text: "The eighth main set, a week after the Unicorn deck. Packs of 12 at US$4.99.", soon: true },
  { when: "16 July 2027", title: `<a href="/blog/gundam-rg-xarx-zero-kits-release-dates">XARX-ZERO (ST16)</a>`, text: "A standard starter deck at US$15.99.", soon: true },
  { when: "30 July 2027", title: "Newtype Resonance (GD09)", text: "The ninth main set. Packs of 12 at US$4.99.", soon: true },
])}
<p>These are Bandai's dates for the US. Japan and the Asian English edition follow one day later. They come from Bandai's own product pages for <a href="https://www.gundam-gcg.com/en/products/gd07.html" rel="nofollow">GD07</a>, <a href="https://www.gundam-gcg.com/en/products/eb02.html" rel="nofollow">EB02</a>, <a href="https://www.gundam-gcg.com/en/products/st15.html" rel="nofollow">ST15</a>, <a href="https://www.gundam-gcg.com/en/products/gd08.html" rel="nofollow">GD08</a>, <a href="https://www.gundam-gcg.com/en/products/st16.html" rel="nofollow">ST16</a> and <a href="https://www.gundam-gcg.com/en/products/gd09.html" rel="nofollow">GD09</a>. Shops can ship a few days either side.</p>

<h2>What did 2026's booster boxes end up costing?</h2>
<p>Here is each 2026 booster box on 29 December, beside what it cost on 24 October, the first day we recorded. All are TCGplayer market prices.</p>
${storyBars("Booster boxes, 29 December 2026. The pale end of each bar is what it cost on 24 October.", [
  { label: "Freedom Ascension (GD05)", value: 160.86, show: "$161", before: 190.06, beforeShow: "$190 in October" },
  { label: "Steel Requiem (GD03)", value: 113.1, show: "$113", before: 138.44, beforeShow: "$138 in October" },
  { label: "Phantom Aria (GD04)", value: 103.87, show: "$104", before: 118.54, beforeShow: "$119 in October" },
  { label: "Eternal Nexus (EB01)", value: 83.77, show: "$84", before: 105.58, beforeShow: "$106 in October" },
  { label: "Stardust Trails (GD06)", value: 79.09, show: "$79", before: 143.75, beforeShow: "$144 in October, a week before release" },
])}
<p>Every one is lower than it was two months ago, and only Freedom Ascension still sits above the US$119.76 its packs would cost one by one. If you want cards to play with, a 2026 box is the cheap way in. Today's prices from every shop are on the <a href="/sealed">sealed price list</a>.</p>

<h2>What that says about pre-ordering Blazing Fist</h2>
<p>A Blazing Fist box is US$195 on TCGplayer's market a month before release. Stardust Trails is the closest comparison we have. It was US$144 six days before it came out and US$79 two months later, a fall of 45%.</p>
${storyFigures([
  { show: "$195", label: "Blazing Fist box, TCGplayer market, a month before release" },
  { show: "$120", label: "the same 24 packs at list price" },
  { show: "$79", label: "Stardust Trails box, two months after release" },
])}
<p>One set is not a rule, and Freedom Ascension shows a popular set can stay dear. But the market price of a box nobody has opened rests on a few sellers. Shops often take pre-orders for much less: compare them on <a href="/blog/blazing-fist-gd07-pre-order-prices">Blazing Fist pre-order prices</a> before you pay US$195.</p>

<h2>Is a case cheaper than twelve boxes?</h2>
<p>It depends on the set. A Gundam booster case holds 12 boxes. We divided each case's market price by 12 and set it against the single box, both on 29 December.</p>
<table>
<thead><tr><th>Set</th><th>One box</th><th>Case</th><th>Case, per box</th></tr></thead>
<tbody>
<tr><td><a href="/card/stardust-trails-booster-box-case">Stardust Trails</a></td><td>$79.09</td><td>$929.20</td><td>$77.43</td></tr>
<tr><td><a href="/card/blazing-fist-booster-box-case">Blazing Fist</a></td><td>$195.34</td><td>$2,032.24</td><td>$169.35</td></tr>
<tr><td><a href="/card/steel-requiem-booster-box-case">Steel Requiem</a></td><td>$113.10</td><td>$1,530.31</td><td>$127.53</td></tr>
<tr><td><a href="/card/freedom-ascension-booster-box-case">Freedom Ascension</a></td><td>$160.86</td><td>$2,011.84</td><td>$167.65</td></tr>
</tbody>
</table>
<p>The case was the better buy for the newest set and the one on pre-order. For the two older sets, twelve single boxes cost less than the sealed case, most likely because collectors pay extra for one still sealed. Few cases change hands, so check today's price on the product page before you commit to one.</p>

<h2>What we'd do</h2>
<ul>
<li><b>New to the game?</b> Buy a starter deck now and a Stardust Trails or Eternal Nexus box. Both boxes are well under list price.</li>
<li><b>Want Blazing Fist on day one?</b> Pre-order from a shop near US$120 and skip the ones near US$195.</li>
<li><b>Not in a hurry?</b> Wait until March. Stardust Trails took two months to settle, and Cosmic Crisis gives shops a newer box to sell from 26 February.</li>
<li><b>A Unicorn fan?</b> The April deck at US$39.99 is more than twice the usual starter price. Read the contents first: 25 extra cards and dice are what you pay for.</li>
<li><b>Offered a price in person?</b> Check it with <a href="/tools/is-this-a-good-price">Is this a good price?</a></li>
</ul>
<p>For how the first year went set by set, read <a href="/blog/gundam-card-game-market-six-sets-in">Six sets in</a>. Every set shops are taking orders for is on the <a href="/preorders">pre-orders page</a>.</p>
<p>What each product should cost: <a href="/blog/gundam-card-game-msrp-packs-boxes-starter-decks">Gundam Card Game MSRP for packs, boxes and decks</a>.</p>
`,
  faq: [
    { q: "When does Gundam Card Game GD07 come out?", a: "Blazing Fist (GD07) releases on 29 January 2027 in the US and on 30 January in Japan and Asia, by Bandai's product pages." },
    { q: "What Gundam Card Game sets are coming in 2027?", a: "Blazing Fist (29 January), Cosmic Crisis (26 February), Unicorn Awakening starter deck (16 April), Astral Brightness (23 April), XARX-ZERO starter deck (16 July) and Newtype Resonance (30 July)." },
    { q: "How much should a Gundam booster box cost?", a: "24 packs at the US$4.99 list price come to US$119.76. On 29 December 2026 the 2026 boxes ran from about US$79 for Stardust Trails to US$161 for Freedom Ascension on TCGplayer's market." },
    { q: "How many booster boxes are in a Gundam case?", a: "Twelve, by the shop listings we have checked for the main sets." },
  ],
};
