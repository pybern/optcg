"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { CARD_COLORS, CARD_TYPES } from "@/lib/types";
import type { CardColor, CardType, CardSet } from "@/lib/types";
import { colorBackground, textOnColor } from "@/lib/colors";

/**
 * Filter controls for the gallery. State lives in the URL so results are
 * shareable and server-rendered; this component just reads and writes the query
 * string. Text search is debounced to avoid a navigation on every keystroke.
 */
export function FilterBar({ sets }: { sets: CardSet[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();

  const activeColors = (params.get("color")?.split(",") ?? []).filter(
    Boolean,
  ) as CardColor[];
  const activeTypes = (params.get("type")?.split(",") ?? []).filter(
    Boolean,
  ) as CardType[];
  const activeSet = params.get("set") ?? "";

  const [query, setQuery] = useState(params.get("q") ?? "");

  function resetAll() {
    setQuery("");
    startTransition(() => router.push(pathname, { scroll: false }));
  }

  function commit(next: URLSearchParams) {
    next.delete("page"); // any filter change resets pagination
    startTransition(() => {
      const qs = next.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    });
  }

  function toggleMulti(key: "color" | "type", value: string) {
    const next = new URLSearchParams(params.toString());
    const current = (next.get(key)?.split(",") ?? []).filter(Boolean);
    const updated = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    if (updated.length) next.set(key, updated.join(","));
    else next.delete(key);
    commit(next);
  }

  function setSingle(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    commit(next);
  }

  // Debounced text search.
  useEffect(() => {
    const handle = setTimeout(() => {
      if ((params.get("q") ?? "") === query) return;
      setSingle("q", query.trim());
    }, 300);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const hasFilters =
    activeColors.length || activeTypes.length || activeSet || query;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, effect, trait, id…"
          className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        />
        <select
          value={activeSet}
          onChange={(e) => setSingle("set", e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm outline-none focus:border-sky-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="">All sets</option>
          {sets.map((s) => (
            <option key={s.code} value={s.code}>
              {s.code} — {s.name}
            </option>
          ))}
        </select>
        {hasFilters ? (
          <button
            type="button"
            onClick={resetAll}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset
          </button>
        ) : null}
        {isPending && (
          <span className="text-xs text-slate-400">updating…</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {CARD_COLORS.map((color) => {
          const active = activeColors.includes(color);
          return (
            <button
              key={color}
              type="button"
              onClick={() => toggleMulti("color", color)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${
                active
                  ? "ring-transparent"
                  : "bg-transparent ring-slate-300 dark:ring-slate-600"
              }`}
              style={
                active
                  ? {
                      background: colorBackground([color]),
                      color: textOnColor([color]),
                    }
                  : undefined
              }
            >
              {color}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {CARD_TYPES.map((type) => {
          const active = activeTypes.includes(type);
          return (
            <button
              key={type}
              type="button"
              onClick={() => toggleMulti("type", type)}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                active
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              }`}
            >
              {type.charAt(0) + type.slice(1).toLowerCase()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
