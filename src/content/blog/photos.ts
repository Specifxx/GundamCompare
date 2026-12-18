// Guide thumbnails show real products and cards (owner, 2026-12-17: "thumbnails should feature actual products and characters"):
// up to three TCGplayer product photos per post, hotlinked (images are TCGplayer's own, never copied). Ids are TCGplayer product ids
// from the catalogue. EVERY post needs photos (owner, 2026-12-18: "all the guides we output have an image thumbnail of an actual
// product or card"); tests/blog-photos.test.ts fails a post without. The first photo is also the post's link preview (og:image).
export const BLOG_PHOTOS: Record<string, number[]> = {
  "gundam-card-game-ban-list": [713274, 707601, 675727],
  "gundam-card-game-black-friday-2026": [735345, 735347, 710628],
  "blazing-fist-gd07-pre-order-prices": [735345, 735347, 735340],
  "gundam-card-game-booster-box-worth-it": [710652, 713274, 707601],
  "freedom-ascension-deck-build-box-vs-booster-box": [693625, 693621],
  "how-to-spot-fake-gundam-card-game-cards": [713274, 707601, 675727],
  "stardust-trails-vs-freedom-ascension-booster-box": [710652, 693621],
  "gundam-card-game-gift-guide": [710628, 710631, 735345],
  "gundam-card-game-rarities-explained": [713274, 707601, 675727],
  "gundam-card-game-market-six-sets-in": [735345, 735347, 710652],
  "where-to-buy-gundam-card-game-cheapest": [735345, 735347, 713274],
};

// Gunpla posts: TCGplayer lists no kits, so the kits' own store photos from data/public/kits.json (hotlinked, as the kit pages do).
export const BLOG_KIT_PHOTOS: Record<string, string[]> = {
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
