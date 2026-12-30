import type { Post } from "./types";

// Blazing Fist's card list while it is being shown (2026-12-30, owner: a card gallery of every reveal for each game launching from 29
// January, in Google). Names and numbers as ExBurst reads them from the public reveals (29 Dec 2026); the gallery (lib/launches.ts)
// draws itself in once TCGplayer lists cards with pictures. When it is full, cut the name lists.
const list = (rows: string[]) => `<ul style="columns:2 240px">${rows.map((r) => `<li>${r}</li>`).join("")}</ul>`;

const units = [
  "<b>001</b> Gundam Ez8",
  "<b>004</b> Gundam Ground Type",
  "<b>005</b> Kshatriya Repaired",
  "<b>006</b> Ξ Gundam",
  "<b>007</b> Ahead Quantum Brainwave Type (Smultron)",
  "<b>009</b> Gundam Ground Type (GM Head)",
  "<b>010</b> Gundam GP03S Stamen",
  "<b>011</b> Ahead",
  "<b>015</b> GM Ground Type",
  "<b>017</b> Gawman's Messer Type-M01",
  "<b>018</b> GN-X III (A-Laws Type)",
  "<b>019</b> Gouf Custom",
  "<b>020</b> Gundam AGE-3 Normal",
  "<b>021</b> Apsaras II",
  "<b>022</b> Gundam AGE-3 Fortress",
  "<b>023</b> Gundam AGE-1 Glansa",
  "<b>025</b> Apsaras III",
  "<b>026</b> Hamma-Hamma",
  "<b>027</b> Dreissen",
  "<b>028</b> Gundam AGE-1 Full Glansa",
  "<b>031</b> Apsaras I",
  "<b>032</b> Dom",
  "<b>033</b> Gouf Flight Type",
  "<b>034</b> Ga-Zowmn",
  "<b>038</b> Noble Gundam (Berserker Mode)",
  "<b>039</b> 00 Gundam",
  "<b>041</b> Bolt Gundam",
  "<b>042</b> Gundam Virsago Chest Break",
  "<b>043</b> Seravee Gundam",
  "<b>046</b> Gundam Exia",
  "<b>047</b> 00 Gundam",
  "<b>048</b> 0 Gundam (Type A.C.D.)",
  "<b>050</b> Cobra Gundam",
  "<b>051</b> Noble Gundam",
  "<b>052</b> Mandala Gundam",
  "<b>053</b> Daughtress Neo",
  "<b>054</b> Seraphim Gundam",
  "<b>055</b> Cherudim Gundam",
  "<b>058</b> Gerbera Tetra",
  "<b>060</b> Ghirarga",
  "<b>061</b> Fawn Farsia",
  "<b>062</b> Anavel Gato's Gelgoog",
  "<b>063</b> Gelgoog Marine Commander Type",
  "<b>064</b> Cherudim Gundam",
  "<b>065</b> Xamdrag",
  "<b>066</b> Ghirarga Custom",
  "<b>067</b> Gelgoog Marine",
  "<b>072</b> Jilsbain",
  "<b>073</b> Unicorn Gundam 02 Banshee Norn (Awakened)",
  "<b>074</b> Burning Gundam",
  "<b>075</b> Unicorn Gundam (Awakened)",
  "<b>076</b> Gundam Rose",
  "<b>078</b> Gundam AGE-2 Dark Hound",
  "<b>079</b> Jesta Cannon",
  "<b>080</b> Dragon Gundam",
  "<b>081</b> Burning Gundam",
  "<b>086</b> Shining Gundam",
  "<b>087</b> Hurricane Gundam",
  "<b>089</b> Graham's Union Flag",
  "<b>091</b> G-Exes Jackedge",
];
const pilots = [
  "<b>093</b> Louise Halevy",
  "<b>094</b> Shiro Amada",
  "<b>095</b> Aina Sakhalin",
  "<b>096</b> Kio Asuno",
  "<b>097</b> Norris Packard",
  "<b>098</b> Setsuna F. Seiei",
  "<b>099</b> Allenby Beardsley",
  "<b>101</b> Fram Nara",
  "<b>102</b> Lockon Stratos (Lyle)",
  "<b>103</b> Cima Garahau",
  "<b>104</b> Captain Ash",
  "<b>107</b> Reaper Sanders",
  "<b>108</b> Senior Noncom",
];
const commands = [
  "<b>109</b> Power of the People",
  "<b>110</b> Driving Fury",
  "<b>111</b> Difference in Ability",
  "<b>117</b> Mandala-Enjin Gokurakuojo",
  "<b>118</b> Mutual Trust",
  "<b>119</b> Betrayal",
  "<b>121</b> Marie's Memories",
  "<b>122</b> Erupting Burning Finger",
  "<b>123</b> Mysterious Phenomenon",
  "<b>125</b> Anti Federation Group",
];
const bases = [
  "<b>127</b> Lhasa Base",
  "<b>128</b> Ptolemaios 2",
  "<b>129</b> Space Fortress La Gramis",
  "<b>130</b> 13th Gundam Fight Tournament Finals Arena",
];

export const post: Post = {
  slug: "blazing-fist-gd07-card-list",
  gallery: "blazing-fist",
  title: "Blazing Fist GD07 card list: every card revealed so far",
  description:
    "The Gundam Card Game GD07 Blazing Fist card list: 87 of 130 cards revealed so far, by number, before release on 29 January 2027. Units, Pilots, Commands and Bases.",
  date: "2026-12-30",
  keywords: ["gd07 card list", "blazing fist card list", "gundam card game blazing fist spoilers", "gd07 spoilers", "blazing fist card gallery", "gd07 leaks"],
  html: `
<p><b>87 of the 130 cards</b> in Gundam Card Game <b>Blazing Fist (GD07)</b> had been shown by 29 December 2026. The set releases on <b>29 January 2027</b>. They are listed here by card number: 60 Units, 13 Pilots, 10 Commands and 4 Bases. The cards shown include 8 Legend Rares.</p>
<p>Buying a box? See <a href="/blog/blazing-fist-gd07-pre-order-prices">Blazing Fist pre-order prices</a> at every store we track.</p>
<!--launch-gallery-->
<h2>What stands out so far</h2>
<ul>
<li><b>The 08th MS Team joins the game.</b> Gundam Ez8 opens the set as card 001, with Shiro Amada, Aina Sakhalin and Norris Packard as Pilots, and all three Apsaras units.</li>
<li><b>Mobile Fighter G Gundam gives the set its name.</b> Burning Gundam appears twice (074 and 081), beside Shining, Dragon, Rose, Bolt, Cobra, Mandala, Hurricane and Noble Gundam. The Command card Erupting Burning Finger is number 122.</li>
<li><b>Gundam 00 and Gundam AGE get many new Units,</b> from Gundam Exia and two versions of 00 Gundam to Gundam AGE-3 Fortress and AGE-1 Full Glansa.</li>
<li><b>Both awakened Unicorns are in:</b> Unicorn Gundam (075) and Banshee Norn (073).</li>
<li><b>Two alternate arts are known:</b> Gundam AGE-3 Fortress (022) and Kio Asuno (096).</li>
</ul>

<h2>Units (60 shown)</h2>
${list(units)}
<h2>Pilots (13 shown)</h2>
${list(pilots)}
<h2>Commands (10 shown)</h2>
${list(commands)}
<h2>Bases (4 shown)</h2>
${list(bases)}

<h2>Where this list comes from</h2>
<p>Names and numbers are from the public reveals collected by <a href="https://exburst.dev/gundam/series/GD07" rel="nofollow">ExBurst</a>, read on 29 December 2026. The release date is on <a href="https://www.gundam-gcg.com/en/products/gd07.html" rel="nofollow">Bandai's product page</a>. A name can still change before release. The missing numbers have not been shown yet. Card pictures join this page as soon as TCGplayer lists them.</p>
`,
  faq: [
    { q: "How many cards are in Blazing Fist (GD07)?", a: "130 numbered cards, plus alternate-art versions. 87 of the 130 had been shown by 29 December 2026." },
    { q: "When does GD07 Blazing Fist release?", a: "29 January 2027, by Bandai's product page." },
    { q: "Which series are in Blazing Fist?", a: "Cards shown so far come from The 08th MS Team, Mobile Fighter G Gundam, Gundam 00, Gundam AGE, Gundam Unicorn and others." },
  ],
};
