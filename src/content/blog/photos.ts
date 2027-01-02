// Guide thumbnails show real products and cards (owner, 2026-12-17: "thumbnails should feature actual products and characters"):
// up to three TCGplayer product photos per post, hotlinked (images are TCGplayer's own, never copied). Ids are TCGplayer product ids
// from the catalogue. EVERY post needs photos (owner, 2026-12-18: "all the guides we output have an image thumbnail of an actual
// product or card"); tests/blog-photos.test.ts fails a post without. The first photo is also the post's link preview (og:image).
// Pick a product the catalogue has a picture for: TCGplayer lists many pre-orders without one, and its address then answers 403 (22 Dec
// 2026: five posts showed the missing Blazing Fist box). That guide shows the two sets it compares; put 735345 first once it has a picture.
export const BLOG_PHOTOS: Record<string, number[]> = {
  "gundam-card-game-msrp-packs-boxes-starter-decks": [710652, 710643, 693621],
  "blazing-fist-gd07-card-list": [710652, 693621],
  "gundam-card-game-2027-release-dates": [710652, 693621, 682302],
  "gundam-card-game-ban-list": [713274, 707601, 675727],
  "gundam-card-game-black-friday-2026": [710652, 693621, 710628],
  "blazing-fist-gd07-pre-order-prices": [710652, 693621],
  "gundam-card-game-booster-box-worth-it": [710652, 713274, 707601],
  "freedom-ascension-deck-build-box-vs-booster-box": [693625, 693621],
  "how-to-spot-fake-gundam-card-game-cards": [713274, 707601, 675727],
  "stardust-trails-vs-freedom-ascension-booster-box": [710652, 693621],
  "gundam-card-game-gift-guide": [710628, 710652, 679506],
  "gundam-card-game-rarities-explained": [713274, 707601, 675727],
  "gundam-card-game-market-six-sets-in": [710652, 707601, 693621],
  "where-to-buy-gundam-card-game-cheapest": [710652, 693621, 713274],
};

// Gunpla posts: TCGplayer lists no kits, so the kits' own store photos from data/public/kits.json (hotlinked, as the kit pages do).
export const BLOG_KIT_PHOTOS: Record<string, string[]> = {
  "gundam-rg-xarx-zero-kits-release-dates": ["https://cdn.shopify.com/s/files/1/0671/4769/4277/files/hg-xarx-0-gundam-zero-tbase.jpg?v=1792110317"],
  "gunpla-grades-explained-hg-rg-mg-pg-prices": [
    "https://cdn.shopify.com/s/files/1/0671/4769/4277/files/hguc-rx-78-2-gundam-revive-00_1.jpg?v=1737663235",
    "https://cdn.shopify.com/s/files/1/0671/4769/4277/files/mg-rx-78-2-gundam-ver-3-0-00_1.jpg?v=1737662037",
    "https://cdn.shopify.com/s/files/1/0671/4769/4277/files/pg-rx-78-2-gundam-00.jpg?v=1737659638",
  ],
};

export function blogPhotoUrls(slug: string): string[] {
  return [...(BLOG_PHOTOS[slug] ?? []).map((id) => `https://tcgplayer-cdn.tcgplayer.com/product/${id}_in_1000x1000.jpg`), ...(BLOG_KIT_PHOTOS[slug] ?? [])].slice(0, 3);
}

/** The post's link preview: its first real product photo, never a drawn cover. */
export function blogOgPhoto(slug: string): string | undefined {
  return blogPhotoUrls(slug)[0];
}
