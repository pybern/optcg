import database from "@/data/cards.json";
import type { Card, CardDatabase, CardColor, CardType } from "./types";

const db = database as unknown as CardDatabase;

/**
 * Rank a card for the default gallery order so the most "interesting" cards lead:
 * main boosters (OP##) first, then starter decks (ST##), extra boosters, then
 * promos and the colorless DON!! resource cards last.
 */
function displayRank(card: Card): number {
  if (card.type === "DON") return 90;
  const set = card.set.toUpperCase();
  if (set.startsWith("OP") && !set.startsWith("OP-")) return 10;
  if (set.startsWith("ST")) return 20;
  if (set.startsWith("EB")) return 30;
  if (set.startsWith("PRB")) return 40;
  return 50; // promos and everything else
}

export const cards: Card[] = [...db.cards].sort((a, b) => {
  const rank = displayRank(a) - displayRank(b);
  if (rank !== 0) return rank;
  return a.id.localeCompare(b.id, undefined, { numeric: true });
});
export const sets = db.sets;
export const generatedAt = db.generatedAt;
export const source = db.source;

/** Fast lookup of a single card by its id (e.g. "OP01-001"). */
const cardById = new Map(cards.map((c) => [c.id, c]));
export function getCard(id: string): Card | undefined {
  return cardById.get(id);
}

export interface CardFilter {
  /** Free-text search across name, id, effect and families. */
  query?: string;
  colors?: CardColor[];
  types?: CardType[];
  sets?: string[];
}

function matchesQuery(card: Card, query: string): boolean {
  const haystack = [
    card.name,
    card.id,
    card.effect ?? "",
    card.trigger ?? "",
    card.families.join(" "),
  ]
    .join(" ")
    .toLowerCase();
  // Every whitespace-separated term must appear somewhere.
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export function filterCards(all: Card[], filter: CardFilter): Card[] {
  const { query, colors, types, sets: setCodes } = filter;
  return all.filter((card) => {
    if (query && query.trim() && !matchesQuery(card, query.trim())) return false;
    if (colors && colors.length && !card.colors.some((c) => colors.includes(c)))
      return false;
    if (types && types.length && !types.includes(card.type)) return false;
    if (setCodes && setCodes.length && !setCodes.includes(card.set)) return false;
    return true;
  });
}

/** Aggregate counts used to render filter UIs and summary stats. */
export function countBy<K extends string>(
  items: Card[],
  key: (card: Card) => K | K[],
): Record<K, number> {
  const out = {} as Record<K, number>;
  for (const item of items) {
    const value = key(item);
    const keys = Array.isArray(value) ? value : [value];
    for (const k of keys) out[k] = ((out[k] ?? 0) as number) + 1;
  }
  return out;
}
