import type { Post } from "./types";

// Facts: grade scales are printed on every kit's box (EG/HG/RG 1/144, MG 1/100, PG 1/60). Prices: the cheapest in-stock price at
// a US hobby shop this site reads (data/public/kits.json) on 17 December 2026, per kit; grade ranges are the middle half of
// those kits (25th to 75th percentile). Build-time is not claimed: it depends on the kit and the builder.
export const post: Post = {
  slug: "gunpla-grades-explained-hg-rg-mg-pg-prices",
  title: "Gunpla grades explained: EG vs HG vs RG vs MG vs PG, and what each costs",
  description: "Which Gunpla grade to buy first: scale, detail and difficulty of EG, HG, RG, MG and PG, with what each grade costs at US hobby shops today and the same RX-78-2 in every grade.",
  date: "2026-12-17",
  keywords: ["gunpla grades explained", "hg vs rg vs mg", "hg vs mg gunpla", "rg vs mg", "pg gunpla price", "which gunpla grade to buy first", "cheapest mg gunpla", "cheapest pg gundam"],
  image: { src: "/blog/gunpla-grades-explained-hg-rg-mg-pg-prices.jpg", alt: "Gunpla grades EG, HG, RG, MG and PG compared, with the RX-78-2 Gundam's price in each grade on 17 December 2026" },
  html: `
<p>Short answer: start with an <b>HG</b> (High Grade, 1/144). It is the cheapest way to a good-looking kit and the grade with by far the most models. Move to an <b>MG</b> (Master Grade, 1/100) when you want an inner frame and more detail, and treat <b>PG</b> (Perfect Grade, 1/60) as a project, not a first kit.</p>

<h2>The grades side by side</h2>
<p>Prices are the cheapest in-stock price at the US hobby shops we compare, 17 December 2026. "Most kits" is the middle half of every kit we track in that grade.</p>
<table>
<thead><tr><th>Grade</th><th>Scale</th><th>What it is</th><th>Most kits cost</th><th>Kits we track</th></tr></thead>
<tbody>
<tr><td><a href="/kits/grade/eg">EG</a> Entry Grade</td><td>1/144</td><td>Simplest build, few parts, made for a first kit or a child</td><td>US$10 to 13</td><td>12</td></tr>
<tr><td><a href="/kits/grade/hg">HG</a> High Grade</td><td>1/144</td><td>The main line: the most models, simple frame-less builds</td><td>US$18 to 28</td><td>473</td></tr>
<tr><td><a href="/kits/grade/rg">RG</a> Real Grade</td><td>1/144</td><td>HG size with MG-style detail: many small parts</td><td>US$31 to 59</td><td>48</td></tr>
<tr><td><a href="/kits/grade/mg">MG</a> Master Grade</td><td>1/100</td><td>Bigger, with an inner frame and more poseable joints</td><td>US$45 to 72</td><td>132</td></tr>
<tr><td><a href="/kits/grade/pg">PG</a> Perfect Grade</td><td>1/60</td><td>The largest and most detailed line; a long build</td><td>US$231 to 300</td><td>11</td></tr>
</tbody>
</table>

<h2>The same Gundam in every grade</h2>
<p>The RX-78-2, the original Gundam, is made in all five grades, so it shows what each step up costs:</p>
<table>
<thead><tr><th>Kit</th><th>Cheapest in stock (US)</th></tr></thead>
<tbody>
<tr><td><a href="/kit/eg-1-144-rx-78-2-gundam">EG 1/144 RX-78-2</a></td><td>US$9.95</td></tr>
<tr><td><a href="/kit/hg-1-144-rx-78-2-gundam">HG 1/144 RX-78-2</a></td><td>US$12.46</td></tr>
<tr><td><a href="/kit/rg-1-144-rx-78-2-gundam-ver-2-0">RG 1/144 RX-78-2 Ver. 2.0</a></td><td>US$36.49</td></tr>
<tr><td><a href="/kit/mg-1-100-rx-78-2-gundam-ver-ka">MG 1/100 RX-78-2 Ver.Ka</a></td><td>US$32.93</td></tr>
<tr><td><a href="/kit/mg-1-100-rx-78-2-gundam-ver-3-0">MG 1/100 RX-78-2 Ver. 3.0</a></td><td>US$54.29</td></tr>
<tr><td><a href="/kit/pg-1-60-rx-78-2-gundam">PG 1/60 RX-78-2</a></td><td>US$290.00</td></tr>
</tbody>
</table>
<p>Today an MG Ver.Ka is cheaper than the RG at the cheapest store, which shows why it pays to compare before you pick a grade on price.</p>

<h2>Which grade should you buy?</h2>
<ul>
<li><b>Your first kit, or a gift for a child:</b> an EG or an HG. EG kits are the easiest; HG gives you the widest choice of suits.</li>
<li><b>You liked your HG and want more:</b> an MG. The jump in size and the inner frame are the biggest change you will notice.</li>
<li><b>You want detail but have little shelf space:</b> an RG. Same size as an HG, far more parts; not the best first kit.</li>
<li><b>You want a centrepiece:</b> a PG. Compare carefully: only a few stores stock each one, and the gap between stores is often tens of dollars.</li>
</ul>

<h2>Before you buy</h2>
<p>Every kit page compares hobby shops in your currency, cheapest in stock first, and shows what delivery costs to you. A cheap kit with dear postage is no bargain, especially for a big MG or PG box. Building a Gundam Card Game deck too? <a href="/blog/where-to-buy-gundam-card-game-cheapest">Where to buy Gundam Card Game cards cheapest</a> covers the cards.</p>
`,
  faq: [
    { q: "What is the difference between HG, RG, MG and PG?", a: "HG and RG are 1/144 scale (RG with far more detail and parts), MG is 1/100 with an inner frame, and PG is 1/60, the largest and most detailed grade." },
    { q: "Which Gunpla grade should a beginner buy?", a: "An Entry Grade (EG) or High Grade (HG) kit. Most HG kits cost US$18 to 28 at US hobby shops (17 December 2026)." },
    { q: "How much does a Perfect Grade Gunpla cost?", a: "Most PG kits cost US$231 to 300 at the cheapest US hobby shop on 17 December 2026; the PG RX-78-2 was US$290." },
  ],
};
