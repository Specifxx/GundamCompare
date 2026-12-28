// THE CARD SIDE IS HIDDEN FROM GOOGLE (owner, 2026-12-28, "one site per game"; DECISIONS.md). TCG Prices is the one site that shows Google
// our Gundam Card Game prices; this site shows Google the model kits, its home page, guides and tools. Every card page below stays live,
// linked and open to every other engine and assistant ("not-google", never "nobody"; lib/robots-meta.ts), and IndexNow still tells Bing
// about all of them. PURE. To undo everything at once: CARDS_HIDDEN_FROM_GOOGLE = false.
import type { Listing } from "./robots-meta";

export const CARDS_HIDDEN_FROM_GOOGLE: boolean = true;

/** What a card-game page that used to ask every engine to list it asks for now. */
export const CARD_PAGE: Listing = CARDS_HIDDEN_FROM_GOOGLE ? "not-google" : "everyone";

/** The pages about the card game's sealed products. The kits (/kits, /kit) and everything shared are not here. */
const CARD_SIDE = /^\/(card|cards|sets|sealed|preorders|hot-100|movers|price-report)(\/|$)/;
export const isCardSide = (path: string): boolean => CARD_SIDE.test(path);

/** Whether the sitemap, which is Google's list, names this path. */
export const googleMayList = (path: string): boolean => !CARDS_HIDDEN_FROM_GOOGLE || !isCardSide(path);
