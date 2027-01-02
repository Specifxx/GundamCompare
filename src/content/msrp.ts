// Published US list prices (MSRP). RULE: a number goes in only when somebody published it for THAT product, with the page it came from.
// Never guessed, never converted. `worked` marks the one sum we do ourselves: the packs in a box times that pack's published price.
export interface ListPrice {
  /** TCGplayer product id. */
  id: number;
  group: string;
  cents: number;
  source: string;
  worked?: boolean;
}

const PRODUCTS = "https://www.gundam-gcg.com/en/products";
const LIST3 = "https://www.gundam-gcg.com/en/products/list.php?page=3&subcategory=product";
const LIST4 = "https://www.gundam-gcg.com/en/products/list.php?page=4&subcategory=product";
const GD01 = "https://www.phdgames.com/2025/01/09/gundam-card-game-newtype-rising-starter-decks-more-bandai/";
const GD02 = "https://www.phdgames.com/2025/05/20/gundam-card-game-new-starter-decks-booster-bandai/";
const SC01 = "https://www.gundam-gcg.com/en/products/deck-build-box.html";
const ST09 = "https://www.gundam-gcg.com/en/products/st09.html";

export const MSRP: ListPrice[] = [
  { id: 735345, group: "boxes", cents: 11976, source: PRODUCTS, worked: true },
  { id: 710652, group: "boxes", cents: 11976, source: PRODUCTS, worked: true },
  { id: 693621, group: "boxes", cents: 11976, source: LIST3, worked: true },
  { id: 693103, group: "boxes", cents: 11976, source: LIST3, worked: true },
  { id: 682302, group: "boxes", cents: 11976, source: LIST3, worked: true },
  { id: 662114, group: "boxes", cents: 11976, source: LIST3, worked: true },
  { id: 650748, group: "boxes", cents: 11976, source: GD02 },
  { id: 735340, group: "packs", cents: 499, source: PRODUCTS },
  { id: 710651, group: "packs", cents: 499, source: PRODUCTS },
  { id: 693620, group: "packs", cents: 499, source: LIST3 },
  { id: 693102, group: "packs", cents: 499, source: LIST3 },
  { id: 682301, group: "packs", cents: 499, source: LIST3 },
  { id: 662113, group: "packs", cents: 499, source: LIST3 },
  { id: 650747, group: "packs", cents: 499, source: LIST4 },
  { id: 710643, group: "decks", cents: 1599, source: PRODUCTS },
  { id: 710638, group: "decks", cents: 1599, source: PRODUCTS },
  { id: 710634, group: "decks", cents: 1599, source: PRODUCTS },
  { id: 710628, group: "decks", cents: 1599, source: PRODUCTS },
  { id: 693099, group: "decks", cents: 1599, source: LIST3 },
  { id: 680468, group: "decks", cents: 3999, source: ST09 },
  { id: 662118, group: "decks", cents: 1599, source: LIST4 },
  { id: 662121, group: "decks", cents: 1599, source: LIST4 },
  { id: 650744, group: "decks", cents: 1599, source: LIST4 },
  { id: 693625, group: "decks", cents: 3999, source: SC01 },
];
