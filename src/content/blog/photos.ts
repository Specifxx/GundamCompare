// Guide thumbnails show real products and cards (owner, 2026-12-17: "thumbnails should feature actual products and characters"):
// up to three TCGplayer product photos per post, hotlinked (images are TCGplayer's own, never copied). Ids are TCGplayer product ids
// from the catalogue. A post with no entry keeps its drawn cover (public/blog).
export const BLOG_PHOTOS: Record<string, number[]> = {
  "gundam-card-game-ban-list": [713274, 707601, 675727],
  "gundam-card-game-black-friday-2026": [735345, 735347, 710628],
  "blazing-fist-gd07-pre-order-prices": [735345, 735347, 735340],
  "gundam-card-game-booster-box-worth-it": [710652, 713274, 707601],
  "gundam-card-game-colours-prices-compared": [713274, 707601, 675727],
  "freedom-ascension-deck-build-box-vs-booster-box": [693625, 693621],
  "how-to-spot-fake-gundam-card-game-cards": [713274, 707601, 675727],
  "stardust-trails-vs-freedom-ascension-booster-box": [710652, 693621],
  "gd06-stardust-trails-card-list-prices": [727905, 727919, 727932],
  "gundam-card-game-gift-guide": [710628, 710631, 735345],
  "most-expensive-gundam-card-game-cards": [713274, 707601, 675727],
  "gundam-card-game-rarities-explained": [713274, 707601, 675727],
  "gundam-card-game-market-six-sets-in": [735345, 735347, 710652],
  "where-to-buy-gundam-card-game-cheapest": [735345, 735347, 713274],
};

export function blogPhotoUrls(slug: string): string[] {
  return (BLOG_PHOTOS[slug] ?? []).map((id) => `https://tcgplayer-cdn.tcgplayer.com/product/${id}_in_1000x1000.jpg`);
}
