// Sourced facts about one sealed type, by its /sealed/<slug>. A price here is the publisher's own and names who said it.
export interface TypeNote { /** Publisher's list price, US cents. */ msrpCents: number; msrpSource: string; faq: { q: string; a: string }[] }

export const TYPE_NOTES: Record<string, TypeNote> = {};

/** A second sealed type with its own price column on /sets, beside the booster box. */
export const SETS_EXTRA_TYPE: { type: string; label: string } | null = null;
