import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "How to play — One Piece TCG",
  description:
    "A concise guide to the One Piece Card Game: components, turn structure, battle, and keywords.",
};

export default function RulesPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
      >
        ← Back to library
      </Link>

      <h1 className="mt-4 text-3xl font-black tracking-tight">
        How to play the One Piece Card Game
      </h1>
      <p className="mt-2 text-slate-500 dark:text-slate-400">
        A two-player duel. Build a deck around one Leader and reduce your
        opponent&apos;s Leader to zero Life, then land one more hit.
      </p>

      <Win />

      <Section id="components" title="What each player brings">
        <ul className="space-y-1.5">
          <Li>
            <b>1 Leader</b> — your commander; has a Power and a Life value.
          </Li>
          <Li>
            <b>50-card deck</b> — Characters, Events and Stages. Max 4 copies of
            any one card number; every card&apos;s color must match the
            Leader&apos;s.
          </Li>
          <Li>
            <b>10-card DON!! deck</b> — your resource pile, kept separate.
          </Li>
        </ul>
      </Section>

      <Section id="types" title="Card types">
        <div className="grid gap-2 sm:grid-cols-2">
          <Card title="Leader" body="One per deck. Can attack and holds your Life." />
          <Card title="Character" body="Units you play to the field and battle with (max 5)." />
          <Card title="Event" body="One-shot spells; resolve then trash." />
          <Card title="Stage" body="Persistent field card; only one at a time." />
          <Card title="DON!!" body="Colorless resource cards from the DON!! deck." />
        </div>
      </Section>

      <Section id="turn" title="A turn, phase by phase">
        <ol className="space-y-2">
          <Li n="1">
            <b>Refresh</b> — return attached DON!! to your cost area and set all
            your rested cards active.
          </Li>
          <Li n="2">
            <b>Draw</b> — draw 1 (the player going first skips this on turn one).
          </Li>
          <Li n="3">
            <b>DON!!</b> — add 2 DON!! to your cost area (just 1 on the first
            player&apos;s first turn).
          </Li>
          <Li n="4">
            <b>Main</b> — play Characters/Events/Stages by resting DON!! to pay
            costs, attach DON!! for +1000 power, use abilities, and attack.
          </Li>
          <Li n="5">
            <b>End</b> — resolve end-of-turn effects; pass to the opponent.
          </Li>
        </ol>
      </Section>

      <Section id="battle" title="Attacking & battle">
        <ol className="space-y-2">
          <Li n="1">
            <b>Declare</b> — rest your attacker. New Characters can&apos;t attack
            unless they have <Kw>Rush</Kw>.
          </Li>
          <Li n="2">
            <b>Target</b> — the opponent&apos;s Leader, or any of their{" "}
            <i>rested</i> Characters.
          </Li>
          <Li n="3">
            <b>Block</b> — the defender may rest a <Kw>Blocker</Kw> to redirect
            the attack.
          </Li>
          <Li n="4">
            <b>Counter</b> — the defender boosts power with <Kw>Counter</Kw>{" "}
            events and counter values from hand.
          </Li>
          <Li n="5">
            <b>Damage</b> — if attacker power ≥ defender power it hits: a
            Character is K.O.&apos;d; a Leader loses its top Life card to hand
            (which may have a <Kw>Trigger</Kw>). Hitting a Leader with no Life
            wins the game.
          </Li>
        </ol>
      </Section>

      <Section id="don" title="The DON!! economy">
        <p>
          DON!! is the only resource. Each rests when used. Spend them to pay
          costs, or attach one to a Leader/Character for{" "}
          <b>+1000 power</b> this turn. Abilities written as{" "}
          <Kw>DON!! ×N</Kw> turn on while that many DON!! are attached. You gain
          DON!! every turn, so the game escalates.
        </p>
      </Section>

      <Section id="keywords" title="Keyword cheat-sheet">
        <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
          {KEYWORDS.map(([kw, meaning]) => (
            <div key={kw} className="flex flex-col">
              <dt>
                <Kw>{kw}</Kw>
              </dt>
              <dd className="text-sm text-slate-600 dark:text-slate-300">
                {meaning}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <p className="mt-10 text-sm text-slate-400">
        The full working notes live in{" "}
        <code className="rounded bg-slate-100 px-1 py-0.5 dark:bg-slate-800">
          docs/GAME.md
        </code>
        . Next milestone: a game engine that models these phases and battle
        steps.
      </p>
    </div>
  );
}

const KEYWORDS: [string, string][] = [
  ["Rush", "May attack the turn it is played."],
  ["Blocker", "May rest to redirect an attack to itself."],
  ["Double Attack", "Deals 2 Life damage when it hits a Leader."],
  ["Banish", "Life dealt is trashed instead of going to hand."],
  ["Trigger", "Optional effect when revealed from Life."],
  ["On Play", "Triggers when the card is played."],
  ["When Attacking", "Triggers when it declares an attack."],
  ["On K.O.", "Triggers when this card is K.O.'d."],
  ["Activate: Main", "An ability usable during your Main phase."],
  ["Once Per Turn", "Usable at most once each turn."],
];

function Win() {
  return (
    <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm dark:border-sky-900/60 dark:bg-sky-950/40">
      <p className="font-semibold text-sky-900 dark:text-sky-200">You win if…</p>
      <ul className="mt-1.5 space-y-1 text-sky-800 dark:text-sky-300">
        <li>• you deal damage to a Leader that has no Life cards left, or</li>
        <li>• your opponent must draw from an empty deck.</li>
      </ul>
    </div>
  );
}

function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-8">
      <h2 className="mb-3 text-xl font-bold tracking-tight">{title}</h2>
      <div className="text-slate-700 dark:text-slate-200">{children}</div>
    </section>
  );
}

function Li({ children, n }: { children: React.ReactNode; n?: string }) {
  return (
    <li className="flex gap-2">
      {n ? (
        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white dark:bg-white dark:text-slate-900">
          {n}
        </span>
      ) : (
        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
      )}
      <span>{children}</span>
    </li>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-lg border border-slate-200 p-3 dark:border-slate-700">
      <p className="font-semibold">{title}</p>
      <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{body}</p>
    </div>
  );
}

function Kw({ children }: { children: React.ReactNode }) {
  return (
    <span className="mr-0.5 inline-block rounded bg-sky-100 px-1.5 py-0.5 text-xs font-bold text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
      {children}
    </span>
  );
}
