import type { Post } from "./types";

// Facts: Deck Build Box Freedom Ascension [SC01] contents, MSRP US$39.99 and 24 July 2026 release from Bandai's official
// product page (gundam-gcg.com); a GD05 pack is 12 cards at US$4.99 MSRP (gundam-gcg.com GD05 page); 24 packs in a booster
// box from store listings. Live prices come from the {{price}} and {{sealed}} tokens. No pull rates claimed.
export const post: Post = {
  slug: "freedom-ascension-deck-build-box-vs-booster-box",
  title: "Freedom Ascension Deck Build Box vs booster box: which to buy?",
  description: "The Deck Build Box (SC01) gives 125 reprint cards, 4 GD05 packs and a storage box; the booster box gives 24 packs. What each holds, what each costs today, and who each is for.",
  date: "2026-12-17",
  keywords: ["gundam card game deck build box", "freedom ascension deck build box", "deck build box vs booster box", "sc01 deck build box worth it", "gundam card game deck build box contents"],
  image: { src: "/blog/freedom-ascension-deck-build-box-vs-booster-box.jpg", alt: "Gundam Card Game Freedom Ascension Deck Build Box vs booster box, contents and prices on 17 December 2026" },
  html: `
<p>Short answer: the <b>Deck Build Box</b> is for building decks: 125 playable reprints across all five colours plus four Freedom Ascension packs, for about the price of a starter deck and a half. The <b>booster box</b> is for opening: 24 packs and a shot at the set's chase cards, at three to four times the price.</p>

<h2>What is in each box</h2>
<table>
<thead><tr><th></th><th>Deck Build Box Freedom Ascension (SC01)</th><th>Freedom Ascension booster box (GD05)</th></tr></thead>
<tbody>
<tr><td>Packs</td><td>4 Freedom Ascension packs</td><td>24 Freedom Ascension packs (12 cards each)</td></tr>
<tr><td>Other cards</td><td>125 reprints (25 per colour), 10 resource cards, 2 tokens, a bonus pack with 1 of 3 exclusive EX Base cards</td><td>none</td></tr>
<tr><td>Extras</td><td>Half storage box, rule/playsheet, damage counter</td><td>none</td></tr>
<tr><td>MSRP</td><td>US$39.99</td><td>24 packs at US$4.99 each</td></tr>
<tr><td>TCGplayer market today</td><td>{{price:693625}}</td><td>{{price:693621}}</td></tr>
</tbody>
</table>
<p>Source for contents and MSRP: <a href="https://www.gundam-gcg.com/en/products/deck-build-box.html" rel="nofollow">Bandai's Deck Build Box page</a>.</p>

<h2>Today's store prices</h2>
<p>The Deck Build Box: <a href="/card/freedom-ascension-deck-build-box">compare every store</a>. The bonus pack sells on its own too ({{card:712924}}, {{price:712924}}). The booster box, cheapest first:</p>
{{sealed:24699}}

<h2>Which one to buy</h2>
<ul>
<li><b>You are new and want to play:</b> start with a starter deck, then add the Deck Build Box. Its 125 reprints fill out decks in any colour far more cheaply than opening packs for them.</li>
<li><b>You already play and want the set's cards:</b> the booster box. Only packs give you Freedom Ascension's rares and parallels; the Deck Build Box's four packs are a taste, not a collection.</li>
<li><b>You want one card:</b> neither. Buy the single; see <a href="/blog/gundam-card-game-booster-box-worth-it">is a booster box worth it?</a>.</li>
<li><b>You are deciding between sets:</b> <a href="/blog/stardust-trails-vs-freedom-ascension-booster-box">Stardust Trails vs Freedom Ascension</a> compares the two newest boxes.</li>
</ul>
<p>Prices are each store's own, before postage. Add delivery before you decide.</p>
<p>List prices for every pack, box and deck are on <a href="/blog/gundam-card-game-msrp-packs-boxes-starter-decks">the Gundam Card Game MSRP page</a>.</p>
`,
  faq: [
    { q: "What is in the Gundam Card Game Deck Build Box Freedom Ascension?", a: "125 reprint cards (25 per colour), 4 Freedom Ascension packs, a half storage box, 10 resource cards, 2 token cards, a bonus pack with 1 of 3 exclusive EX Base cards, a rule/playsheet and a damage counter (Bandai)." },
    { q: "How much is the Deck Build Box?", a: "Its MSRP is US$39.99. This page shows TCGplayer's market price and every store's price today." },
    { q: "How many packs are in a Freedom Ascension booster box?", a: "24 packs of 12 cards." },
  ],
};
