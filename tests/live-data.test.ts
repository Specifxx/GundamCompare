// Live prices without a release (src/lib/live-data.ts): the manifest reader, the newer-than check and the default data root.
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { dataRoot, isLiveManifest, isNewer, liveDataEnabled } from "../src/lib/live-data";

const good = { v: 1, generatedAt: "2026-12-05T00:58:42.370Z", stamp: "20261205T005842Z-ab12cd", files: ["public/meta.json", "public/catalog.json", "store-lows/kits.json"] };

test("a manifest with the expected shape and safe paths loads", () => {
  assert.equal(isLiveManifest(good), true);
});

test("a manifest with a path outside the live folders, or no meta.json, is refused", () => {
  assert.equal(isLiveManifest({ ...good, files: [...good.files, "../etc/passwd.json"] }), false);
  assert.equal(isLiveManifest({ ...good, files: [...good.files, "history/1.json"] }), false);
  assert.equal(isLiveManifest({ ...good, files: ["public/catalog.json"] }), false);
  assert.equal(isLiveManifest({ ...good, v: 2 }), false);
  assert.equal(isLiveManifest({ ...good, stamp: "../x" }), false);
});

test("only a strictly newer snapshot replaces the one served", () => {
  assert.equal(isNewer("2026-12-05T10:00:00Z", null), true);
  assert.equal(isNewer("2026-12-05T10:00:00Z", "2026-12-05T09:00:00Z"), true);
  assert.equal(isNewer("2026-12-05T09:00:00Z", "2026-12-05T09:00:00Z"), false);
  assert.equal(isNewer("2026-12-04T09:00:00Z", "2026-12-05T09:00:00Z"), false);
});

test("the default data root is the build's data folder, and tests never go live", () => {
  assert.equal(dataRoot(), path.join(process.cwd(), "data"));
  assert.equal(liveDataEnabled({ PUBLIC_DATA_DIR: "x", VERCEL: "1" }), false);
  assert.equal(liveDataEnabled({ LIVE_DATA: "off", VERCEL: "1" }), false);
  assert.equal(liveDataEnabled({ VERCEL: "1" }), true);
});
