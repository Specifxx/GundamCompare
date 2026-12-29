// How many booster boxes a sealed case holds, and what that makes one box cost (2026-12-29, DECISIONS.md: TCG Prices sold a Gundam case
// from its set page's buy block). A count comes from the case's own title, else from the site's game (SITE.boxesPerCase: only
// where every booster box case holds the same number, with its source). Never guessed; a Deck Build Box case is not a booster box case.
import { caseCount } from "@/lib/sealed-rank";
import { SITE } from "@/site.config";

export function boxesInCase(p: { name: string; sealedType: string | null }, perCase: number | undefined = SITE.boxesPerCase): number | null {
  if (p.sealedType !== "Case") return null;
  return caseCount(p.name) ?? (/\bbooster (?:box|display) case\s*$/i.test(p.name) ? perCase ?? null : null);
}

/** A case's price per box, rounded UP to the cent: never shown as less than it is. */
export const perBoxCents = (caseCents: number, boxes: number): number => Math.ceil(caseCents / boxes);
