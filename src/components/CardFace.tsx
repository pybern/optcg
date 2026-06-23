import Link from "next/link";
import type { Card } from "@/lib/types";
import { colorBackground, textOnColor } from "@/lib/colors";

/**
 * A minimal, data-driven rendering of a single OPTCG card.
 *
 * We deliberately do NOT use official card art. Instead the whole face is
 * reconstructed from the card's stats and text so the project owns its visuals.
 * The layout mirrors the real card frame: cost/life top-left, attribute
 * top-right, a colored header with the name, power + counter, the effect/trigger
 * text, and an id/rarity/set footer.
 */
export function CardFace({
  card,
  href,
  className = "",
}: {
  card: Card;
  href?: string;
  className?: string;
}) {
  const headerBg = colorBackground(card.colors);
  const headerFg = textOnColor(card.colors);

  const isLeader = card.type === "LEADER";
  const showCost = card.cost != null && !isLeader;
  const showPower = card.power != null;
  const showCounter = card.counter != null && card.counter > 0;

  const body = (
    <article
      className={`group flex h-full flex-col overflow-hidden rounded-xl border border-black/10 bg-white text-slate-900 shadow-sm transition-shadow hover:shadow-md dark:border-white/10 ${className}`}
      style={{ aspectRatio: "63 / 88" }}
    >
      {/* Header band */}
      <header
        className="relative flex items-start gap-2 px-2.5 py-2"
        style={{ background: headerBg, color: headerFg }}
      >
        {/* Cost (characters/events/stages) or Life (leaders) */}
        {showCost && <Badge label="Cost" value={card.cost!} />}
        {isLeader && card.life != null && (
          <Badge label="Life" value={card.life} tone="life" />
        )}

        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="truncate text-[13px] font-bold leading-tight">
            {card.name}
          </h3>
          <p className="text-[10px] font-medium uppercase tracking-wide opacity-90">
            {prettyType(card.type)}
          </p>
        </div>

        {card.attribute && (
          <span
            className="shrink-0 rounded-md bg-black/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide"
            title={`Attribute: ${card.attribute}`}
          >
            {card.attribute}
          </span>
        )}
      </header>

      {/* Stat strip */}
      {(showPower || showCounter || card.colors.length > 0) && (
        <div className="flex items-center gap-2 border-b border-black/5 bg-slate-50 px-2.5 py-1.5 dark:bg-slate-100/5">
          {showPower && (
            <Stat label="Power" value={card.power!.toLocaleString()} />
          )}
          {showCounter && <Stat label="Counter" value={`+${card.counter}`} />}
          <div className="ml-auto flex items-center gap-1">
            {card.colors.map((c) => (
              <ColorDot key={c} color={c} />
            ))}
          </div>
        </div>
      )}

      {/* Families / traits */}
      {card.families.length > 0 && (
        <div className="flex flex-wrap gap-1 px-2.5 pt-2">
          {card.families.map((fam) => (
            <span
              key={fam}
              className="rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium text-slate-600 dark:bg-slate-700/40 dark:text-slate-300"
            >
              {fam}
            </span>
          ))}
        </div>
      )}

      {/* Effect + trigger */}
      <div className="flex-1 overflow-hidden px-2.5 py-2">
        {card.effect ? (
          <p className="text-[10.5px] leading-snug text-slate-700 dark:text-slate-200">
            {card.effect}
          </p>
        ) : (
          <p className="text-[10.5px] italic leading-snug text-slate-400">
            No effect.
          </p>
        )}
        {card.trigger && (
          <p className="mt-1.5 border-t border-dashed border-slate-200 pt-1.5 text-[10px] leading-snug text-amber-700 dark:border-slate-600 dark:text-amber-400">
            <span className="font-semibold">Trigger </span>
            {stripTriggerPrefix(card.trigger)}
          </p>
        )}
      </div>

      {/* Footer */}
      <footer className="flex items-center justify-between gap-2 border-t border-black/5 px-2.5 py-1.5 text-[9px] text-slate-500 dark:text-slate-400">
        <span className="font-mono">{card.id}</span>
        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-semibold text-slate-600 dark:bg-slate-700/40 dark:text-slate-300">
          {card.rarity}
        </span>
        <span className="truncate text-right" title={card.setName}>
          {card.setName}
        </span>
      </footer>
    </article>
  );

  if (href) {
    return (
      <Link href={href} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl">
        {body}
      </Link>
    );
  }
  return body;
}

function Badge({
  label,
  value,
  tone = "cost",
}: {
  label: string;
  value: number;
  tone?: "cost" | "life";
}) {
  const ring = tone === "life" ? "ring-rose-200" : "ring-white/60";
  return (
    <span
      className={`flex h-9 w-9 shrink-0 flex-col items-center justify-center rounded-full bg-white/95 text-slate-900 shadow ring-2 ${ring}`}
      title={label}
    >
      <span className="text-[13px] font-extrabold leading-none">{value}</span>
      <span className="text-[6px] font-semibold uppercase leading-none opacity-60">
        {label}
      </span>
    </span>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex items-baseline gap-1">
      <span className="text-[8px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </span>
      <span className="text-[13px] font-bold tabular-nums text-slate-800 dark:text-slate-100">
        {value}
      </span>
    </span>
  );
}

function ColorDot({ color }: { color: Card["colors"][number] }) {
  return (
    <span
      className="h-3 w-3 rounded-full ring-1 ring-black/10"
      style={{ background: colorBackground([color]) }}
      title={color}
    />
  );
}

function prettyType(type: Card["type"]): string {
  return type.charAt(0) + type.slice(1).toLowerCase();
}

/** Trigger text usually starts with "[Trigger] " — drop it, we add our own label. */
function stripTriggerPrefix(trigger: string): string {
  return trigger.replace(/^\s*\[Trigger\]\s*/i, "");
}
