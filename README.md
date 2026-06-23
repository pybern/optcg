# optcg — One Piece TCG web app

A web app (Next.js) for playing the **One Piece Card Game**. This is a research
/ greenfield project; the long-term goal is a fully playable online client.

## Current milestone: cards + understanding the game

This first milestone delivers the foundation everything else builds on:

1. **Retrieve all cards** — a script pulls every card (English release) from a
   free public API and normalizes it into a clean, typed dataset.
2. **Understand the game** — the rules are documented in
   [`docs/GAME.md`](docs/GAME.md) and surfaced in-app at `/rules`.
3. **Rebuild minimal visual cards** — every card is rendered from its data (not
   official art), with a searchable, filterable library.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

| Route        | Description                                              |
| ------------ | ------------------------------------------------------- |
| `/`          | Card library — search & filter by text, color, type, set |
| `/card/[id]` | A single card with full stats and parsed effect text    |
| `/rules`     | How to play, summarized                                  |

## Refreshing card data

Card stats are stored in `src/data/cards.json` (committed). To re-fetch the
latest data:

```bash
npm run fetch:cards
```

Source: [DotGG public API](https://dotgg.gg/api/) (`game=onepiece`, English
release). We store only textual stats so the app can render its own minimal
cards — we do **not** redistribute official card art. Card data is owned by
Bandai.

## Tech

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4**
- Filtering/pagination via URL search params (server-rendered, shareable)

## Project layout

```
scripts/fetch-cards.mjs   # retrieve + normalize card data
src/data/cards.json       # generated dataset (5,000+ cards)
src/lib/types.ts          # Card / CardSet domain types
src/lib/cards.ts          # data loading, filtering, search
src/lib/colors.ts         # color theming for the card faces
src/components/CardFace.tsx# the minimal data-driven card
src/components/FilterBar.tsx# client filter controls (URL state)
src/app/                  # routes: library, card detail, rules
docs/GAME.md              # working understanding of the rules
```

## Next steps

- A game engine modeling areas, turn phases and the battle steps in
  `docs/GAME.md`.
- Deck building and validation (50-card decks, color legality, 4-copy limit).
- Two-player play.
