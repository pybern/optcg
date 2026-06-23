/**
 * Domain types for the One Piece Card Game (OPTCG).
 *
 * These types describe a *normalized* card as used throughout the app. The raw
 * upstream data (see `scripts/fetch-cards.mjs`) is messier: numbers are strings,
 * text is HTML-encoded, and colors/types are slash-delimited. The fetch script
 * converts that raw shape into the clean structures below.
 */

/** The six card colors in the game. A card can have one or two colors. */
export type CardColor =
  | "Red"
  | "Green"
  | "Blue"
  | "Purple"
  | "Black"
  | "Yellow";

export const CARD_COLORS: CardColor[] = [
  "Red",
  "Green",
  "Blue",
  "Purple",
  "Black",
  "Yellow",
];

/**
 * The card categories.
 * - LEADER: the single card you build a deck around; has Life and a Power.
 * - CHARACTER: the creatures you play to the field that battle.
 * - EVENT: one-shot spells.
 * - STAGE: persistent field cards.
 * - DON: the resource cards (the "DON!! deck"). Not part of the 50-card deck.
 */
export type CardType = "LEADER" | "CHARACTER" | "EVENT" | "STAGE" | "DON";

export const CARD_TYPES: CardType[] = [
  "LEADER",
  "CHARACTER",
  "EVENT",
  "STAGE",
  "DON",
];

/** A single normalized card. */
export interface Card {
  /** Unique card number, e.g. "OP01-001". */
  id: string;
  /** Display name, e.g. "Monkey.D.Luffy". */
  name: string;
  /** Rarity code, e.g. "L", "C", "UC", "R", "SR", "SEC". */
  rarity: string;
  /** Card category. */
  type: CardType;
  /** One or two colors. DON cards have none. */
  colors: CardColor[];
  /** Play cost in DON!!. null for Leaders and DON cards. */
  cost: number | null;
  /** Power used in battles. null for Events. */
  power: number | null;
  /** Counter value usable on defense. null when the card has no counter. */
  counter: number | null;
  /** Life total — only present on Leaders. */
  life: number | null;
  /** Attack attribute, e.g. "Slash", "Strike", "Ranged", "Special", "Wisdom". */
  attribute: string | null;
  /** Trait/family tags, e.g. ["Straw Hat Crew"]. */
  families: string[];
  /** Rules text (effect), decoded to plain text. */
  effect: string | null;
  /** Trigger text (resolved when revealed from Life). */
  trigger: string | null;
  /** Set code, e.g. "OP01", "ST01", "EB01". */
  set: string;
  /** Human-readable set name, e.g. "Romance Dawn". */
  setName: string;
}

/** A card set / expansion. */
export interface CardSet {
  code: string;
  name: string;
  cardCount: number;
  releaseDate: string | null;
}

/** Shape of the bundled data file written by the fetch script. */
export interface CardDatabase {
  /** ISO timestamp of when the data was retrieved. */
  generatedAt: string;
  /** Upstream source URL. */
  source: string;
  sets: CardSet[];
  cards: Card[];
}
