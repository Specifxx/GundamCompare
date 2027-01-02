import type { Post } from "./types";

// Buyer question: what should Gundam Card Game product cost? Pack and deck prices are Bandai's own product pages; a box price was published by a distributor for GD01 and GD02 and is 24 x the pack price for the others.
// The list prices and their sources are src/content/msrp.ts; the tables and the counts are drawn from today's shop prices (lib/msrp-table.ts).
export const post: Post = {
  slug: "gundam-card-game-msrp-packs-boxes-starter-decks",
  title: "Gundam Card Game MSRP: packs, booster boxes and every starter deck",
  description: "Gundam Card Game packs are $4.99, most starter decks $15.99 and a 24-pack booster box comes to $119.76. Bandai's list prices beside US store prices today.",
  date: "2027-01-02",
  keywords: ["gundam card game msrp", "gundam card game booster box msrp", "gundam card game starter deck price", "gundam tcg booster pack price", "destiny ignition msrp", "gundam card game retail price"],
  html: `
<p>Bandai lists a Gundam Card Game <b>booster pack at US$4.99</b> and most <b>starter decks at US$15.99</b>. A booster box is 24 packs, so it comes to <b>$119.76</b>. A starter deck is easy to find at or below its list price: of the decks below, {{msrpcount:decks}}. For booster boxes, {{msrpcount:boxes}}.</p>

<h2>Booster boxes</h2>
<p>Bandai prices the pack, not the box. Trade listings for Newtype Rising and Dual Impact gave the box as $119.76, which is exactly 24 packs, so we use the same sum for the later sets. "In stock from" is the lowest US store price today, before shipping.</p>
{{msrp:boxes}}
<p>* Worked out by us: the packs in the box times the published price of one pack.</p>

<h2>Booster packs</h2>
<p>Every set so far, from Newtype Rising to Blazing Fist, has had the same pack price. Each pack has 12 cards.</p>
{{msrp:packs}}

<h2>Starter decks and the Deck Build Box</h2>
<p>The first four starter decks were the cheapest, at $71.94 for a display of six, or about $12 each. From Clan Unity (ST06) on, a standard deck is $15.99. <b>Destiny Ignition (ST09) is $39.99</b> because it is a bigger box: it adds extra cards, dice and other accessories to the deck. The <b>Freedom Ascension Deck Build Box</b> is also $39.99; <a href="/blog/freedom-ascension-deck-build-box-vs-booster-box">what is in it, and who it suits</a>.</p>
{{msrp:decks}}

<h2>When to pay MSRP, and when not to</h2>
<ul>
<li><b>Starter decks:</b> no. Plenty of stores stock them, and the cheapest is often several dollars under list.</li>
<li><b>The newest booster box:</b> compare first. On 2 January 2027 Stardust Trails was well below $119.76 and the set before it well above, so the age of a set tells you less than how many stores still have it.</li>
<li><b>A pre-order:</b> list price is a good ceiling. <a href="/blog/blazing-fist-gd07-pre-order-prices">Blazing Fist pre-order prices</a> has every store taking orders.</li>
<li><b>Single packs:</b> only under $4.99. Twenty-four packs bought one at a time at list price cost the same as a box, and boxes are discounted more often.</li>
</ul>

<h2>Where these prices come from</h2>
<p>Pack and deck prices are on <a href="https://www.gundam-gcg.com/en/products" rel="nofollow">Bandai's Gundam Card Game product pages</a>, including <a href="https://www.gundam-gcg.com/en/products/st09.html" rel="nofollow">Destiny Ignition</a> and the <a href="https://www.gundam-gcg.com/en/products/deck-build-box.html" rel="nofollow">Deck Build Box</a>. The box prices for <a href="https://www.phdgames.com/2025/01/09/gundam-card-game-newtype-rising-starter-decks-more-bandai/" rel="nofollow">Newtype Rising</a> and <a href="https://www.phdgames.com/2025/05/20/gundam-card-game-new-starter-decks-booster-bandai/" rel="nofollow">Dual Impact</a> are from a US distributor. All are US dollars before tax. Gunpla kits are a separate product with Japanese list prices, and are not covered here.</p>
`,
  faq: [
    { q: "What is the MSRP of a Gundam Card Game booster box?", a: "Bandai lists packs at US$4.99 and a box holds 24, which makes $119.76. Distributor listings for the first two sets gave the same figure for the box." },
    { q: "How much is a Gundam Card Game starter deck?", a: "US$15.99 for a standard deck from ST06 on. Destiny Ignition (ST09) is $39.99 because it comes with extra cards and accessories." },
    { q: "How much is a Gundam Card Game booster pack?", a: "US$4.99 for 12 cards, for every set from Newtype Rising to Blazing Fist." },
    { q: "How much is the Deck Build Box?", a: "US$39.99 for the Freedom Ascension Deck Build Box (SC01)." },
  ],
};
