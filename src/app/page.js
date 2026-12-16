"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Flame, Pizza, ShieldCheck, Store } from "lucide-react";
import { api } from "./lib/api";
import ProductCard, { ProductCardSkeleton } from "./components/ProductCard";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api("/api/products?limit=6&sort=newest")
      .then((d) => setProducts(d.products || []))
      .catch(() => setError("The oven is unreachable right now. Featured pizzas will appear here shortly."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-tomato-700 via-tomato-600 to-ember-500 text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/4 h-64 w-64 rounded-full bg-black/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:px-8">
          <div className="animate-rise">
            <h1 className="font-display text-5xl font-black leading-[1.02] tracking-tight sm:text-6xl">
              Real pizza from
              <br />
              real local vendors.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg">
              Every pizza on PizzaHub is checked by our team before it goes live. Browse, order, and track it from the vendor&apos;s oven to your door — no card needed at checkout.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/browse-pizza" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-tomato-700 shadow-xl transition hover:bg-tomato-50">
                Browse Pizza <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/signup" className="inline-flex items-center gap-2 rounded-xl border border-white/50 px-6 py-3.5 text-sm font-bold transition hover:bg-white/10">
                <Store className="h-4 w-4" /> Sell your pizza
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/80">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-4 w-4" /> Admin-approved listings</span>
              <span className="inline-flex items-center gap-1.5"><Flame className="h-4 w-4" /> Fresh from the oven</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck className="h-4 w-4" /> Demo payment — pay nothing today</span>
            </div>
          </div>
          <div className="animate-rise hidden lg:block">
            <div className="rotate-2 rounded-3xl bg-white/10 p-6 backdrop-blur">
              <Pizza className="h-10 w-10" />
              <p className="mt-4 font-display text-2xl font-extrabold leading-snug">“The Margherita arrived still bubbling.”</p>
              <p className="mt-3 text-sm text-white/75">That is the bar every vendor here has to clear — or their pizza never goes public.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Fresh on the menu</h2>
            <p className="mt-2 max-w-xl text-stone-500 dark:text-stone-400">The newest approved pizzas from vendors across the marketplace.</p>
          </div>
          <Link href="/browse-pizza" className="inline-flex items-center gap-1.5 text-sm font-bold text-tomato-600 hover:text-tomato-700 dark:text-ember-500">
            See all pizzas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => <ProductCardSkeleton key={i} />)}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 p-10 text-center text-stone-500 dark:border-stone-700">{error}</div>
        ) : products.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-12 text-center dark:border-stone-700 dark:bg-stone-900">
            <Pizza className="mx-auto h-12 w-12 text-tomato-500" />
            <h3 className="mt-4 font-display text-xl font-bold">No approved pizzas yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">Vendors are firing up their ovens. As soon as a pizza passes admin approval, it will show up here.</p>
            <Link href="/browse-pizza" className="mt-5 inline-flex rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700">Open Browse Pizza</Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        )}
      </section>

      {/* How it works */}
      <section className="bg-stone-50 py-16 dark:bg-stone-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-center font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Hungry in three steps</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { title: "Pick your pizza", desc: "Search the menu, filter by price, and open a pizza to see the vendor behind it." },
              { title: "Order (demo payment)", desc: "Choose a quantity and place your order. Nothing is charged — this stage uses demo payment." },
              { title: "Track it in your dashboard", desc: "Watch your order move from pending to accepted to completed, right in your account." },
            ].map((s, i) => (
              <div key={s.title} className="rounded-2xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-tomato-600 font-display text-sm font-extrabold text-white">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-500 dark:text-stone-400">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link href="/browse-pizza" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato-600/25 transition hover:opacity-90">
              Order now <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
