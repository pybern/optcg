import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CardFace } from "@/components/CardFace";
import { getCard, cards } from "@/lib/cards";
import type { Card } from "@/lib/types";

export async function generateMetadata(
  props: PageProps<"/card/[id]">,
): Promise<Metadata> {
  const { id } = await props.params;
  const card = getCard(id);
  if (!card) return { title: "Card not found — OPTCG" };
  return {
    title: `${card.name} (${card.id}) — OPTCG`,
    description: card.effect ?? `${card.name}, a ${card.type.toLowerCase()} card.`,
  };
}

export default async function CardPage(props: PageProps<"/card/[id]">) {
  const { id } = await props.params;
  const card = getCard(id);
  if (!card) notFound();

  // Other cards sharing this name & role: alternate art/rarity prints and
  // re-imagined versions across sets.
  const related = cards.filter(
    (c) => c.id !== card.id && c.name === card.name && c.type === card.type,
  );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
      >
        ← Back to library
      </Link>

      <div className="mt-4 grid gap-8 md:grid-cols-[300px_1fr]">
        <div className="mx-auto w-full max-w-[300px]">
          <CardFace card={card} />
        </div>

        <div>
          <h1 className="text-2xl font-black tracking-tight">{card.name}</h1>
          <p className="mt-1 font-mono text-sm text-slate-500">{card.id}</p>

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
            <Detail label="Type" value={prettyType(card.type)} />
            <Detail label="Color" value={card.colors.join(" / ") || "—"} />
            <Detail label="Rarity" value={card.rarity} />
            <Detail label="Cost" value={fmt(card.cost)} />
            <Detail label="Power" value={fmt(card.power)} />
            <Detail label="Counter" value={card.counter ? `+${card.counter}` : "—"} />
            {card.type === "LEADER" && (
              <Detail label="Life" value={fmt(card.life)} />
            )}
            <Detail label="Attribute" value={card.attribute ?? "—"} />
            <Detail label="Set" value={`${card.set}`} />
          </dl>

          {card.families.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Traits
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {card.families.map((fam) => (
                  <span
                    key={fam}
                    className="rounded bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {fam}
                  </span>
                ))}
              </div>
            </div>
          )}

          <Section title="Effect">
            {card.effect ? (
              <EffectText text={card.effect} />
            ) : (
              <span className="italic text-slate-400">No effect.</span>
            )}
          </Section>

          {card.trigger && (
            <Section title="Trigger">
              <EffectText text={card.trigger.replace(/^\s*\[Trigger\]\s*/i, "")} />
            </Section>
          )}

          <p className="mt-6 text-xs text-slate-400">
            From {card.setName} ({card.set}).
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="mb-3 text-lg font-bold">
            Other cards named {card.name} ({related.length})
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {related.slice(0, 10).map((c) => (
              <CardFace key={c.id} card={c} href={`/card/${c.id}`} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="mt-0.5 font-semibold text-slate-800 dark:text-slate-100">
        {value}
      </dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-6">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {title}
      </h2>
      <div className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
        {children}
      </div>
    </div>
  );
}

/** Render effect text, highlighting [Keyword] tags so rules read clearly. */
function EffectText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/g);
  return (
    <p>
      {parts.map((part, i) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <span
            key={i}
            className="mr-0.5 inline-block rounded bg-sky-100 px-1.5 py-0.5 text-xs font-bold text-sky-800 dark:bg-sky-900/50 dark:text-sky-300"
          >
            {part.slice(1, -1)}
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}

function prettyType(type: Card["type"]): string {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

function fmt(value: number | null): string {
  return value == null ? "—" : value.toLocaleString();
}
