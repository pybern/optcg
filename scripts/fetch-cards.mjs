#!/usr/bin/env node
/**
 * Retrieve every One Piece Card Game card and normalize it for the app.
 *
 * Source: DotGG's free, read-only public API (https://dotgg.gg/api/).
 *   - GET /cgfw/getcards?game=onepiece  -> every card (English release)
 *   - GET /cgfw/getsets?game=onepiece   -> every set / expansion
 *
 * The raw payload uses HTML-encoded text, slash-delimited colors/types, and
 * numbers-as-strings. This script decodes and reshapes it into the clean
 * structures defined in `src/lib/types.ts`, then writes the result to
 * `src/data/cards.json`, which is committed and consumed at build time.
 *
 * Usage:  node scripts/fetch-cards.mjs
 *
 * NOTE: card *data* is owned by Bandai / sourced from public providers. We only
 * store textual stats here so the app can render its own minimal cards; we do
 * not redistribute the official card art.
 */

import { writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, "..", "src", "data");
const OUT_FILE = join(OUT_DIR, "cards.json");

const API_BASE = "https://api.dotgg.gg/cgfw";
const CARDS_URL = `${API_BASE}/getcards?game=onepiece`;
const SETS_URL = `${API_BASE}/getsets?game=onepiece`;

const VALID_COLORS = new Set([
  "Red",
  "Green",
  "Blue",
  "Purple",
  "Black",
  "Yellow",
]);
const VALID_TYPES = new Set(["LEADER", "CHARACTER", "EVENT", "STAGE", "DON"]);

/** Decode the small set of HTML entities present in the upstream text. */
function decodeEntities(value) {
  if (value == null) return null;
  const decoded = String(value)
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#0?34;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&hellip;/g, "…")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .trim();
  return decoded.length ? decoded : null;
}

/** Parse a numeric stat that arrives as a (possibly empty) string. */
function parseNumber(value) {
  if (value == null) return null;
  const cleaned = String(value).replace(/[^0-9.-]/g, "");
  if (!cleaned.length) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Split a slash-delimited field ("A/B") into a trimmed, de-duped list. */
function splitList(value) {
  if (!value) return [];
  return [
    ...new Set(
      String(value)
        .split("/")
        .map((part) => decodeEntities(part))
        .filter((part) => part && part.length),
    ),
  ];
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: { Accept: "application/json", "User-Agent": "optcg-app/0.1" },
  });
  if (!res.ok) {
    throw new Error(`Request failed (${res.status} ${res.statusText}): ${url}`);
  }
  return res.json();
}

function normalizeSets(rawSets) {
  return rawSets
    .map((s) => ({
      code: String(s.code ?? s.id ?? "").trim(),
      name: decodeEntities(s.name) ?? String(s.code ?? s.id ?? ""),
      cardCount: parseNumber(s.cardsCount) ?? 0,
      releaseDate: s.ReleaseDate
        ? new Date(Number(s.ReleaseDate) * 1000).toISOString().slice(0, 10)
        : null,
    }))
    .filter((s) => s.code.length)
    .sort((a, b) => a.code.localeCompare(b.code));
}

function normalizeCards(rawCards, setNameByCode) {
  const cards = [];
  for (const raw of rawCards) {
    const id = String(raw.id ?? raw.id_normal ?? "").trim();
    const type = String(raw.cardType ?? "").trim().toUpperCase();
    if (!id.length || !VALID_TYPES.has(type)) continue;

    const colors = splitList(raw.Color).filter((c) => VALID_COLORS.has(c));
    const setCode = String(raw.set ?? id.split("-")[0] ?? "").trim();

    cards.push({
      id,
      name: decodeEntities(raw.name) ?? id,
      rarity: String(raw.rarity ?? "").trim() || "?",
      type,
      colors,
      cost: parseNumber(raw.Cost),
      power: parseNumber(raw.Power),
      counter: parseNumber(raw.Counter),
      life: parseNumber(raw.Life),
      attribute: decodeEntities(raw.Attribute),
      families: splitList(raw.Type),
      effect: decodeEntities(raw.Effect),
      trigger: decodeEntities(raw.Trigger),
      set: setCode,
      setName: setNameByCode.get(setCode) ?? decodeEntities(raw.CardSets) ?? setCode,
    });
  }
  // Stable, human-friendly ordering: by set, then by card number.
  cards.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  return cards;
}

async function main() {
  console.log("Fetching One Piece TCG data from DotGG…");
  const [rawSets, rawCards] = await Promise.all([
    fetchJson(SETS_URL),
    fetchJson(CARDS_URL),
  ]);
  console.log(`  sets: ${rawSets.length}, cards (raw): ${rawCards.length}`);

  const sets = normalizeSets(rawSets);
  const setNameByCode = new Map(sets.map((s) => [s.code, s.name]));
  const cards = normalizeCards(rawCards, setNameByCode);

  const database = {
    generatedAt: new Date().toISOString(),
    source: "https://dotgg.gg/api/ (game=onepiece, English release)",
    sets,
    cards,
  };

  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(OUT_FILE, JSON.stringify(database, null, 2) + "\n", "utf8");

  const byType = cards.reduce((acc, c) => {
    acc[c.type] = (acc[c.type] ?? 0) + 1;
    return acc;
  }, {});
  console.log(`Wrote ${cards.length} cards across ${sets.length} sets to`);
  console.log(`  ${OUT_FILE}`);
  console.log(`  by type: ${JSON.stringify(byType)}`);
}

main().catch((err) => {
  console.error("Failed to fetch cards:", err);
  process.exit(1);
});
