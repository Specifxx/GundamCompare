import type { Launch } from "./launch-cards";

/** The sets with a card gallery now (scripts/launch-cards.ts reads their cards from TCGplayer's list every day). */
export interface SiteLaunch extends Launch {
  /** The set, as the gallery's heading and picture texts say it. */
  name: string;
  colourLabel: string;
  swatches?: Record<string, string>;
}

export const LAUNCHES: readonly SiteLaunch[] = [
  {
    slug: "blazing-fist",
    name: "Blazing Fist GD07",
    colourLabel: "Colour",
    swatches: { Blue: "#2f7dd6", Green: "#2e9e4f", Red: "#e0383e", Purple: "#8b4fd0", White: "#d4d4d8" },
    groups: [{ category: 86, group: 24826 }],
    fields: { colour: "Color", type: ["CardType"], kind: "rarity", stats: [["Level", "Lv. {}"], ["Cost", "Cost {}"], ["Attack Points", "AP {}"], ["Hit Points", "HP {}"], ["Trait", "{}"]], text: ["Description"] },
    top: ["LR++", "LR+", "Legend Rare", "R+", "Rare", "U+", "Uncommon", "C+"],
    until: "2027-03-01",
  },
];
