"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, Minus, Pizza, Plus, ShoppingBasket, Store } from "lucide-react";
import { api } from "../../lib/api";
import { authClient } from "../../lib/auth-client";
import { money, fmtDate } from "../../lib/utils";

export default function ProductDetailPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    api(`/api/products/${id}`)
      .then((d) => setProduct(d.product))
      .catch(() => setError("This pizza is not available. It may not have been approved yet."))
      .finally(() => setLoading(false));
  }, [id]);

  const placeOrder = async () => {
    if (!session?.user) {
      router.push(`/login?next=/products/${id}`);
      return;
    }
    setOrdering(true);
    try {
      // Only productId + quantity are sent. Price/total are calculated on the server.
      await api("/api/orders", { method: "POST", body: JSON.stringify({ productId: id, quantity: qty }) });
      toast.success("Order placed. The vendor will confirm it shortly.");
      router.push("/dashboard/orders");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="aspect-[4/3] animate-pulse rounded-3xl bg-stone-200 dark:bg-stone-800" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
            <div className="h-4 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
            <div className="h-12 w-1/2 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <Pizza className="mx-auto h-14 w-14 text-tomato-500" />
        <h1 className="mt-4 font-display text-2xl font-bold">Pizza not found</h1>
        <p className="mt-2 text-stone-500">{error}</p>
        <Link href="/browse-pizza" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700">
          <ArrowLeft className="h-4 w-4" /> Back to Browse Pizza
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link href="/browse-pizza" className="inline-flex items-center gap-1.5 text-sm font-semibold text-tomato-600 hover:text-tomato-700 dark:text-ember-500">
        <ArrowLeft className="h-4 w-4" /> Browse Pizza
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-tomato-50 dark:border-stone-800 dark:bg-stone-900">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} className="aspect-[4/3] h-full w-full object-cover" />
          ) : (
            <span className="grid aspect-[4/3] place-items-center text-tomato-500"><Pizza className="h-24 w-24" /></span>
          )}
        </div>
        <div>
          <p className="text-sm font-semibold text-tomato-600 dark:text-ember-500">{product.category || "Pizza"}</p>
          <h1 className="mt-1 font-display text-4xl font-black tracking-tight">{product.name}</h1>
          <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-stone-500 dark:text-stone-400">
            <Store className="h-4 w-4" /> {product.vendorName || "Local vendor"} · listed {fmtDate(product.createdAt)}
          </p>
          <p className="mt-5 leading-relaxed text-stone-600 dark:text-stone-300">{product.description}</p>
          <p className="mt-6 font-display text-4xl font-extrabold">{money(product.price)}</p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border border-stone-300 dark:border-stone-700">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="grid h-11 w-11 place-items-center" aria-label="Decrease quantity"><Minus className="h-4 w-4" /></button>
              <span className="w-10 text-center font-bold">{qty}</span>
              <button onClick={() => setQty(Math.min(50, qty + 1))} className="grid h-11 w-11 place-items-center" aria-label="Increase quantity"><Plus className="h-4 w-4" /></button>
            </div>
            <button
              onClick={placeOrder}
              disabled={ordering}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato-600/25 transition hover:opacity-90 disabled:opacity-60"
            >
              <ShoppingBasket className="h-4 w-4" />
              {ordering ? "Placing order…" : `Order now · ${money(product.price * qty)}`}
            </button>
          </div>
          <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            Demo Payment — no real payment is processed for customer orders. The vendor confirms your order in their dashboard.
          </p>
        </div>
      </div>
    </main>
  );
}
