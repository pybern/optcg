import Link from "next/link";
import { CardFace } from "@/components/CardFace";
import { FilterBar } from "@/components/FilterBar";
import { cards, sets, filterCards } from "@/lib/cards";
import type { CardColor, CardType } from "@/lib/types";

const PAGE_SIZE = 48;

function asList(value: string | string[] | undefined): string[] {
  if (!value) return [];
  const raw = Array.isArray(value) ? value.join(",") : value;
  return raw.split(",").map((v) => v.trim()).filter(Boolean);
}

export default async function GalleryPage(props: PageProps<"/">) {
  const sp = await props.searchParams;

  const query = (Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "";
  const colors = asList(sp.color) as CardColor[];
  const types = asList(sp.type) as CardType[];
  const setCodes = asList(sp.set);
  const page = Math.max(1, Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1);

  const results = filterCards(cards, { query, colors, types, sets: setCodes });
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const start = (current - 1) * PAGE_SIZE;
  const visible = results.slice(start, start + PAGE_SIZE);

  // Build a query string for pagination links, preserving active filters.
  const baseParams = new URLSearchParams();
  if (query) baseParams.set("q", query);
  if (colors.length) baseParams.set("color", colors.join(","));
  if (types.length) baseParams.set("type", types.join(","));
  if (setCodes.length) baseParams.set("set", setCodes.join(","));
  const pageHref = (p: number) => {
    const params = new URLSearchParams(baseParams.toString());
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/?${qs}` : "/";
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6">
      <header className="mb-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
              One Piece TCG — Card Library
            </h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {cards.length.toLocaleString()} cards across {sets.length} sets,
              rebuilt as minimal data-driven cards.
            </p>
          </div>
          <Link
            href="/rules"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200"
          >
            How to play →
          </Link>
        </div>
      </header>

      <FilterBar sets={sets} />

      <div className="mt-5 mb-3 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
        <span>
          {results.length.toLocaleString()}{" "}
          {results.length === 1 ? "card" : "cards"}
          {results.length > PAGE_SIZE && (
            <>
              {" "}· page {current} of {totalPages}
            </>
          )}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 p-12 text-center text-slate-500 dark:border-slate-700">
          No cards match these filters.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {visible.map((card) => (
            <CardFace key={card.id} card={card} href={`/card/${card.id}`} />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-2 text-sm">
          {current > 1 && (
            <Link
              href={pageHref(current - 1)}
              className="rounded-lg border border-slate-300 px-3 py-2 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              ← Prev
            </Link>
          )}
          <span className="px-2 text-slate-500">
            {current} / {totalPages}
          </span>
          {current < totalPages && (
            <Link
              href={pageHref(current + 1)}
              className="rounded-lg border border-slate-300 px-3 py-2 font-medium hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800"
            >
              Next →
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
