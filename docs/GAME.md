# Understanding the One Piece Card Game (OPTCG)

This document is the project's working understanding of how the One Piece Card
Game is played, written so the rest of the codebase (data model, card renderer,
and — later — the game engine) has a shared reference. It is summarized from the
official Bandai rules for the English release.

> Scope note: this is a faithful summary for building software, not the official
> rulebook. When the engine is implemented, edge cases should be checked against
> Bandai's comprehensive rules.

---

## 1. The big picture

One Piece is a **two-player** duel. Each player builds a deck around a single
**Leader** and tries to reduce the opponent's Leader to zero **Life** and then
land one more hit.

You win when **either**:

1. You deal damage to an opponent's Leader that has **no Life cards left**, or
2. Your opponent must draw a card but their **deck is empty** (deck-out).

---

## 2. What each player brings

| Pile           | Size      | Contents                                              |
| -------------- | --------- | ----------------------------------------------------- |
| **Leader**     | 1 card    | Your commander. Has a Power and a Life value.         |
| **Deck**       | exactly 50 | Characters, Events, and Stages.                      |
| **DON!! deck** | exactly 10 | The resource cards (`DON!!`). Separate from the deck. |

**Deck-building rules**

- Exactly **50** cards in the main deck (Leader and DON!! deck are separate).
- At most **4 copies** of any one card number (e.g. four `OP01-016`).
- Every deck card's **color must be one of the Leader's colors**. A two-color
  Leader (e.g. Red/Green) may use Red, Green, or Red/Green cards.

---

## 3. Card types

These map directly to the `type` field in our data (`src/lib/types.ts`).

| Type          | Role                                                                  | Key stats                          |
| ------------- | -------------------------------------------------------------------- | ---------------------------------- |
| **LEADER**    | One per deck. Sits in the Leader area, can attack, holds Life.        | `power`, `life`, `attribute`       |
| **CHARACTER** | The units you play to the field and battle with.                     | `cost`, `power`, `counter`         |
| **EVENT**     | One-shot spells; resolve then go to the trash.                       | `cost`, sometimes `counter`        |
| **STAGE**     | Persistent field card; only one in play at a time.                   | `cost`                             |
| **DON!!**     | Resource cards in the DON!! deck (not the 50-card deck).             | none (colorless)                   |

**Colors** (`colors` field): Red, Green, Blue, Purple, Black, Yellow. A card can
be one or two colors. DON!! cards are colorless.

---

## 4. The play area

- **Leader area** — your Leader.
- **Character area** — up to **5** Characters at once.
- **Stage area** — up to **1** Stage.
- **Cost area** — your DON!! cards (active = available, rested = spent).
- **Life area** — face-down cards equal to the Leader's Life at setup.
- **Deck**, **Trash**, and **Hand**.

Cards are either **active** (upright, ready) or **rested** (sideways, used).

---

## 5. Setup

1. Place your Leader face-up.
2. Shuffle, draw **5**. You may **mulligan once** (redraw a fresh 5).
3. Take the top *N* cards of your deck — where *N* is the Leader's **Life** — and
   place them **face-down** as your Life.
4. Decide who goes first (rock-paper-scissors).
5. Set the 10-card DON!! deck aside.

---

## 6. Turn structure

Each turn has five phases:

1. **Refresh** — return all DON!! that were attached to cards back to your cost
   area, then set **all** your rested cards (Leader, Characters, Stage, DON!!) to
   active.
2. **Draw** — draw 1 card. *(The player going first skips the draw on their very
   first turn.)*
3. **DON!! phase** — move DON!! from your DON!! deck into the cost area, active.
   Normally **2** per turn *(the first player adds only **1** on their first
   turn)*.
4. **Main phase** — do any of the following, in any order, as many times as you
   can pay for:
   - **Play a Character** — pay its `cost` by resting that many DON!!. Max 5 in
     play.
   - **Play a Stage** — pay its cost (replaces an existing Stage).
   - **Play an Event** — pay its cost, resolve the effect, then trash it.
   - **Activate** `[Activate: Main]` effects.
   - **Give a DON!!** — rest a DON!! and attach it to your Leader or a Character
     to grant **+1000 power** until end of turn.
   - **Attack** with an active Leader or Character.
5. **End** — resolve `[End of Turn]` effects; play passes to the opponent.

---

## 7. Attacking and battle

1. **Declare** — rest the attacking Leader/Character. A Character cannot attack
   the turn it was played unless it has **[Rush]** (summoning sickness).
2. **Target** — you may attack the opponent's **Leader** or any of their
   **rested** Characters (active Characters cannot be attacked directly).
3. **Block step** — the defender may rest a Character with **[Blocker]** to make
   it the new target.
4. **Counter step** — the defender may boost the defending card's power by
   playing **[Counter]** Events and revealing cards from hand for their
   **`counter`** value.
5. **Damage** — compare power. If **attacker power ≥ defender power**, the attack
   hits:
   - vs a **Character** → it is **K.O.'d** (sent to trash).
   - vs a **Leader** → deal **1 damage**: the top **Life** card goes to that
     player's **hand**. If it has a **[Trigger]**, they may activate it.
   - If a Leader with **no Life** is hit, that player **loses**.

---

## 8. The DON!! economy

`DON!!` is the single resource. Each DON!! can be used once per turn (it rests):

- **Pay costs** to play Characters/Events/Stages.
- **Attach to a card** (give DON!!) for **+1000 power** this turn.
- **Power abilities** written as `[DON!! ×N]` are active while at least *N*
  DON!! are attached to that card.

You gain DON!! over time, so the game escalates: early turns are cheap and small,
later turns can field expensive Characters and big swings.

---

## 9. Keywords cheat-sheet

These appear inside the `effect`/`trigger` text in brackets. The card renderer
highlights them.

| Keyword                 | Meaning                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| `[Rush]`                | May attack the turn it is played.                                        |
| `[Blocker]`             | May rest to redirect an attack to itself.                               |
| `[Double Attack]`       | Deals **2** Life damage when it hits a Leader.                          |
| `[Banish]`              | Life dealt by this is trashed instead of going to hand (no Trigger).    |
| `[Counter +X]`          | Adds X power while defending.                                            |
| `[Trigger]`             | Optional effect when this card is revealed from Life.                   |
| `[On Play]`             | Triggers when the card is played.                                       |
| `[When Attacking]`      | Triggers when this card declares an attack.                            |
| `[On K.O.]`             | Triggers when this card is K.O.'d.                                      |
| `[Activate: Main]`      | An ability you may use during your Main phase.                          |
| `[Once Per Turn]`       | The effect can be used at most once each turn.                          |
| `[Your Turn]` / `[Opponent's Turn]` | The effect is only active during that player's turn.        |
| `[End of Turn]`         | Resolves during the End phase.                                          |

---

## 10. How the rules map to our data

Each normalized `Card` (see `src/lib/types.ts`) carries everything needed to
display and, eventually, simulate a card:

| Concept (above)         | Field           |
| ----------------------- | --------------- |
| Card category           | `type`          |
| Color(s) / deck legality| `colors`        |
| Play cost in DON!!      | `cost`          |
| Battle power            | `power`         |
| Defensive boost         | `counter`       |
| Leader Life total       | `life`          |
| Attack attribute        | `attribute`     |
| Traits / families       | `families`      |
| Rules text (keywords)   | `effect`        |
| Life-reveal effect      | `trigger`       |
| Set / printing          | `set`, `setName`|

The next milestone after "retrieve cards + minimal visuals" is a **game engine**
that models the areas, phases, and battle steps described here.
