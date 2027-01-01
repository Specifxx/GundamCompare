import type { Post } from "./types";
import { storyTimeline } from "@/lib/story";

// The April 2027 anime's products in one place (owner, 1 January 2027, from the daily ideas). Shop prices are live ({{kit:JAN}}).
// Sources, read 31 December 2026 and 1 January 2027. Premiere, director, studio, story: Hypebeast (September 2026). Gundam ZERO kit: Essential
// Japan. Zaku Zenith and Gundam Peacemaker: Inside Games, 26 December 2026 (one site, Toy People, gave Zenith Peacemaker's price and month;
// Inside Games and Essential Japan agree on the figures here). Starter deck: Bandai's own ST16 page. Gundam Rogue Orbit is a separate title.
export const post: Post = {
  slug: "gundam-rg-xarx-zero-kits-release-dates",
  title: "Gundam RG XARX-ZERO: every kit and card deck so far, with dates and prices",
  description: "The new Gundam anime starts in April 2027. Three HG kits and a card game starter deck are dated. Here is when each comes out, and what shops ask for the first one today.",
  date: "2027-01-01",
  keywords: ["gundam rg xarx-zero", "xarx-zero gunpla", "hg gundam zero kit", "hg gundam zero pre-order", "hg zaku zenith", "hg gundam peacemaker", "gundam st16 starter deck", "new gundam anime april 2027"],
  html: `
<p>Mobile Suit Gundam RG XARX-ZERO starts in April 2027 in Japan and North America. Four products have a date so far: the <b>HG Gundam ZERO</b> and <b>HG Zaku Zenith</b> kits in April, the <b>HG Gundam Peacemaker</b> in May, and a <b>Gundam Card Game starter deck</b> on 16 July. Only Gundam ZERO is on pre-order at the shops we compare.</p>

<h2>What comes out, and when</h2>
${storyTimeline([
  { when: "April 2027", title: `<a href="/kit/hg-xarx-0-gundam-zero">HG 1/144 Gundam ZERO</a>`, text: "The lead suit, flown by Ray Azumi. ¥2,750 in Japan. Comes with a beam rifle, two beam sabers, spare hands and a shield on each forearm.", photo: { src: "https://cdn.shopify.com/s/files/1/0671/4769/4277/files/hg-xarx-0-gundam-zero-tbase.jpg?v=1792110317", alt: "HG 1/144 XARX-0 Gundam Zero model kit", href: "/kit/hg-xarx-0-gundam-zero" } },
  { when: "April 2027", title: "HG 1/144 Zaku Zenith", text: "¥2,860 in Japan. Parts for a standard or a commander unit, a drum-fed machine gun and a bazooka.", soon: true },
  { when: "May 2027", title: "HG 1/144 Gundam Peacemaker", text: "¥3,300 in Japan. Axel Chakil's red Gundam, with a large beam rifle and four beam sabers.", soon: true },
  { when: "16 July 2027", title: "Gundam Card Game starter deck (ST16)", text: "US$15.99. A 50-card deck, 10 resource cards, 2 tokens, damage counters, a playsheet and a bonus pack.", soon: true },
])}
<p>The kit months are for Japan. Bandai has not given dates for other countries, and kits usually reach shops abroad later. One Canadian shop expects Gundam ZERO in June or July.</p>

<h2>What shops ask for HG Gundam ZERO today</h2>
{{kit:4573102723178}}
<p>Every price is the shop's own, in its own currency and before delivery. See <a href="/kit/hg-xarx-0-gundam-zero">the kit's page</a> for what delivery costs and how the price has moved.</p>

<h2>Should you pre-order?</h2>
<ul>
<li><b>You want it near release:</b> a pre-order is the sensible way. Check when the shop charges you: some take the money now for a kit that is months away.</li>
<li><b>You are in no hurry:</b> wait. HG kits are Bandai's main line and it reprints them, so a new one rarely disappears for good.</li>
<li><b>You are ordering more than one:</b> compare the total with delivery. A dollar off the kit is soon lost in postage.</li>
</ul>
<p>New to model kits? HG is the grade most people should start with. <a href="/blog/gunpla-grades-explained-hg-rg-mg-pg-prices">Gunpla grades explained</a> shows how it compares, and <a href="/kits/grade/hg">every HG kit</a> is priced here.</p>

<h2>Is it the same as Gundam Rogue Orbit?</h2>
<p>No, but the two share a world. Gundam Rogue Orbit is a video game, and the anime is set about a century before it. Shops already list three Rogue Orbit HG kits with no name yet, called <a href="/kit/hg-1-144-gundam-rogue-orbit-item-a">Item A</a>, <a href="/kit/hg-1-144-gundam-rogue-orbit-item-b">Item B</a> and <a href="/kit/hg-1-144-gundam-rogue-orbit-item-c">Item C</a>. Those are for the game, so do not order one by mistake.</p>

<h2>What is the show about?</h2>
<p>Ray Azumi, an orphan, wakes on the Moon and becomes the pilot of Gundam ZERO, in a war against an alien force called Apocalypse. Kenji Kamiyama, who made Ghost in the Shell: Stand Alone Complex, directs it at SOLA ANIMATION. It sits outside the Universal Century, so you need not have seen any other Gundam first.</p>

<h2>The card game deck</h2>
<p>The starter deck is ready to play out of the box. Its date, price and contents are on <a href="https://www.gundam-gcg.com/en/products/st16.html" rel="nofollow">Bandai's product page</a>. It comes two weeks before the Newtype Resonance set. Every other date is in <a href="/blog/gundam-card-game-2027-release-dates">Gundam Card Game 2027 release dates</a>.</p>
<p class="text-sm">Sources: <a href="https://hypebeast.com/2026/9/gundam-rg-xarx-zero-anime-north-america-us-april-2027-release-info" rel="nofollow">Hypebeast</a> on the show, <a href="https://essential-japan.com/news/gundam-rg-xarx-zeros-first-gunpla-kit-gets-official-release-date-as-pre-orders-open/" rel="nofollow">Essential Japan</a> on Gundam ZERO, <a href="https://www.inside-games.jp/article/2026/12/26/193393.html" rel="nofollow">Inside Games</a> on Zaku Zenith and Peacemaker.</p>
`,
  faq: [
    { q: "When does Gundam RG XARX-ZERO come out?", a: "In April 2027, in Japan and North America. The exact day and the channel or streaming service have not been announced." },
    { q: "When is the HG Gundam ZERO kit released?", a: "April 2027 in Japan, at ¥2,750. Bandai has not given a date for other countries, and one Canadian shop expects it in June or July." },
    { q: "Which XARX-ZERO Gunpla kits are announced?", a: "Three HG 1/144 kits: Gundam ZERO and Zaku Zenith in April 2027, and Gundam Peacemaker in May 2027." },
    { q: "Is there a XARX-ZERO Gundam Card Game deck?", a: "Yes. Starter deck ST16 is out on 16 July 2027 at US$15.99, with 50 cards ready to play and a bonus pack." },
  ],
};
