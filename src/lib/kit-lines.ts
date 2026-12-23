// What /kits and its grade and scale pages open with (2026-12-23, AEO; DECISIONS.md, "The list pages open with their answer"): the words are
// lib/answer-lines.ts's (kitsAnswer), the kits and their shop prices are the page's own.
import { byMarket, kitsAnswer } from "@/lib/answer-lines";
import type { MarketLines } from "@/lib/answer-parts";
import { kitOffers, kitsUpdatedAt } from "@/lib/kits";
import type { Kit } from "@/lib/site-types";
import { sourceNameServer } from "@/lib/sources";
import { dayInWords } from "@/lib/type-list";

export function kitsLines(list: readonly Kit[]): MarketLines {
  const answer = { kits: list.map((k) => ({ name: k.name, offers: kitOffers(k.jan) })), day: dayInWords(kitsUpdatedAt()), storeName: sourceNameServer };
  return byMarket((m) => kitsAnswer(answer, m));
}
