import { MoreRow } from "@/components/MoreRow";
import { CARD_PAGE } from "@/lib/google-cards";
import { robotsFor } from "@/lib/robots-meta";
import type { Metadata } from "next";
import { SITE } from "@/site.config";
import { canon } from "@/lib/site";
import { byValue, products, setById, summaryOf } from "@/lib/data";
import { InlineAds } from "@/components/InlineAds";
import { adSearch, pageAds } from "@/lib/card-ads";
import { SEALED_ORDER as ORDER, SEALED_PLURAL as PLURAL, sealedHref } from "@/lib/hubs";
import Link from "@/components/Link";
import { AnswerLine } from "@/components/AnswerLine";
import { homeLine } from "@/lib/home-line";
import { PageFan } from "@/components/list/PageFan";
import { TypeArt } from "@/components/list/TypeArt";
import { TileGrid } from "@/components/ProductTile";
import { SealedQuickBuy, type QuickBuyItem } from "@/components/SealedQuickBuy";
import { boxesInCase } from "@/lib/case-boxes";
import { imageAt } from "@/lib/image";
import { shortName } from "@/lib/names";
import { SealedSearch } from "@/components/SealedSearch";

export const revalidate = 86400; // data only changes with a release (DECISIONS.md, "Vercel cost")
export const metadata: Metadata = {
  title: `${SITE.gameShort} booster box prices — cheapest sealed product`,
  description: `Compare ${SITE.game} booster box, booster pack, starter deck and sealed product prices across TCGplayer, eBay and ${SITE.stores.length} stores.`,
  ...canon("/sealed"),
  ...robotsFor(CARD_PAGE),
};

/** The booster box cases someone can order today, newest set first (2026-12-29, DECISIONS.md): the dearest thing a shopper here buys. */
function caseItems(): QuickBuyItem[] {
  const day = (p: { setId: number }) => setById(p.setId)?.releasedOn ?? "";
  return products()
    .filter((p) => boxesInCase(p) && summaryOf(p.id).best.some((o) => o.inStock))
    .sort((a, b) => day(b).localeCompare(day(a)))
    .slice(0, 8)
    .map((p) => ({ id: p.id, slug: p.slug, name: shortName(p.name), image: imageAt(p.image, "200w"), best: summaryOf(p.id).best, stores: summaryOf(p.id).listedSources, boxes: boxesInCase(p), upcoming: !!setById(p.setId)?.upcoming }));
}

export default function Sealed() {
  const heading = `${SITE.gameShort} booster box and sealed prices`;
  const sealed = products().filter((p) => p.kind === "sealed");
  const groups = ORDER.map((t) => ({ t, items: byValue(sealed.filter((p) => p.sealedType === t)) })).filter((g) => g.items.length);
  return (
    <div className="flex flex-col gap-8">
      <header className="page-fan-host list-head">
        <PageFan srcs={byValue(sealed).map((p) => p.image)} />
        <h1 className="list-h1 font-display text-3xl font-black">{heading}</h1>
        <AnswerLine lines={homeLine(heading)} tail="Newest sets first within each type." className="mt-2 max-w-3xl text-muted" />
      </header>
      <div className="flex flex-col gap-4">
        <MoreRow>
          <ul className="scroller type-row">
            {groups.filter((g) => sealedHref(g.t)).map((g) => <li key={g.t}><Link href={sealedHref(g.t)!} className="type-pill"><TypeArt type={g.t} />{PLURAL[g.t] ?? g.t}</Link></li>)}
          </ul>
        </MoreRow>
        <SealedSearch placeholder={`Search sealed: a set, a code or “booster box”`} />
      </div>
      <div id="cases" className="scroll-mt-24"><SealedQuickBuy title={`${SITE.gameShort} booster box cases`} from="sealed_cases" items={caseItems()} /></div>
      {/* On a phone each type is one sideways row (2026-11-23: the page was 23,800 px of two-column tiles); the grid from sm up. */}
      {groups.map((g) => (
        <section key={g.t}>
          <h2 className="mb-4 font-display text-xl font-bold sm:text-2xl">{sealedHref(g.t) ? <Link className="hover:underline" href={sealedHref(g.t)!}>{PLURAL[g.t] ?? g.t} →</Link> : PLURAL[g.t] ?? g.t}</h2>
          <TileGrid items={g.items.sort((a, b) => (setById(b.setId)?.releasedOn ?? "").localeCompare(setById(a.setId)?.releasedOn ?? "")).slice(0, 24)} rail />
        </section>
      ))}
      {/* Ads sit below the page's own content, never above it (2026-11-19, core-update quality pass). */}
      <InlineAds ads={pageAds({ kind: "sealed", limit: 10 })} search={adSearch()} page="sealed" />
    </div>
  );
}
