"use client";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pizza, Search } from "lucide-react";
import { api } from "../lib/api";
import ProductCard, { ProductCardSkeleton } from "../components/ProductCard";

export default function BrowsePizzaPage() {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ products: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams({ page: String(page), limit: "12", sort });
    if (search.trim()) params.set("search", search.trim());
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    try {
      const d = await api(`/api/products?${params.toString()}`);
      setData(d);
    } catch {
      setError("Could not load pizzas. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [page, sort, search, minPrice, maxPrice]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const resetPage = (fn) => (...args) => { setPage(1); fn(...args); };

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-black tracking-tight sm:text-5xl">Browse Pizza</h1>
      <p className="mt-3 max-w-2xl text-stone-500 dark:text-stone-400">Every pizza here has been approved by an admin before going public.</p>

      {/* Filters */}
      <div className="mt-8 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 sm:grid-cols-2 lg:grid-cols-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => resetPage(setSearch)(e.target.value)}
            placeholder="Search by pizza name"
            className="w-full rounded-xl border border-stone-300 bg-transparent py-2.5 pl-10 pr-3 text-sm outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700"
          />
        </label>
        <input
          type="number" min="0" value={minPrice}
          onChange={(e) => resetPage(setMinPrice)(e.target.value)}
          placeholder="Min price ($)"
          className="w-full rounded-xl border border-stone-300 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700"
        />
        <input
          type="number" min="0" value={maxPrice}
          onChange={(e) => resetPage(setMaxPrice)(e.target.value)}
          placeholder="Max price ($)"
          className="w-full rounded-xl border border-stone-300 bg-transparent px-3.5 py-2.5 text-sm outline-none focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700"
        />
        <select
          value={sort}
          onChange={(e) => resetPage(setSort)(e.target.value)}
          className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-tomato-500 dark:border-stone-700 dark:bg-stone-900"
        >
          <option value="newest">Newest first</option>
          <option value="price-asc">Price: low to high</option>
          <option value="price-desc">Price: high to low</option>
        </select>
      </div>

      <p className="mt-5 text-sm text-stone-500 dark:text-stone-400">{data.total} pizza{data.total === 1 ? "" : "s"} found</p>

      {error ? (
        <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
          {error}
          <button onClick={load} className="ml-3 font-bold underline">Retry</button>
        </div>
      ) : loading ? (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      ) : data.products.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-stone-300 p-14 text-center dark:border-stone-700">
          <Pizza className="mx-auto h-12 w-12 text-tomato-500" />
          <h2 className="mt-4 font-display text-xl font-bold">No pizzas match those filters</h2>
          <p className="mt-2 text-sm text-stone-500">Try a different search term or widen the price range.</p>
          <button
            onClick={() => { setSearch(""); setMinPrice(""); setMaxPrice(""); setSort("newest"); setPage(1); }}
            className="mt-5 rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
          {data.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-3">
              <button disabled={page <= 1} onClick={() => setPage(page - 1)} className="grid h-10 w-10 place-items-center rounded-lg border border-stone-300 disabled:opacity-40 dark:border-stone-700" aria-label="Previous page">
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="text-sm font-medium">Page {page} of {data.totalPages}</span>
              <button disabled={page >= data.totalPages} onClick={() => setPage(page + 1)} className="grid h-10 w-10 place-items-center rounded-lg border border-stone-300 disabled:opacity-40 dark:border-stone-700" aria-label="Next page">
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </>
      )}
    </main>
  );
}
