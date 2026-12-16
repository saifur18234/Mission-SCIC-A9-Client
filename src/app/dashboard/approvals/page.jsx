"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, Pizza, X } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { EmptyState, ErrorBanner } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

export default function ProductApprovalsPage() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api("/api/admin/products?status=pending");
      setProducts(d.products);
      setError("");
    } catch {
      setError("Could not load pending products.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await api("/api/admin/products?status=pending");
        if (alive) { setProducts(d.products); setError(""); }
      } catch {
        if (alive) setError("Could not load pending products.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const decide = async (p, status) => {
    setBusyId(p._id);
    try {
      await api(`/api/admin/products/${p._id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(status === "approved" ? `“${p.name}” is now live in the marketplace.` : `“${p.name}” rejected.`);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId("");
    }
  };

  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!products) return <div className="space-y-3">{[1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;

  return (
    <div>
      <p className="text-sm text-stone-500">New pizzas stay hidden until you approve them. Vendors cannot change this status themselves.</p>
      {products.length === 0 ? (
        <div className="mt-5">
          <EmptyState title="Queue is clear" desc="No products are waiting for approval right now. New submissions will land here automatically." />
        </div>
      ) : (
        <div className="mt-5 space-y-3">
          {products.map((p) => (
            <article key={p._id} className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900 sm:p-5">
              <div className="flex flex-wrap gap-4">
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" className="h-24 w-32 rounded-xl object-cover" />
                ) : (
                  <span className="grid h-24 w-32 place-items-center rounded-xl bg-tomato-50 text-tomato-500 dark:bg-stone-800"><Pizza className="h-9 w-9" /></span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold">{p.name}</h3>
                    <StatusBadge status={p.status} />
                    <span className="font-display font-extrabold text-tomato-600 dark:text-ember-500">{money(p.price)}</span>
                  </div>
                  <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-stone-500 dark:text-stone-400">{p.description}</p>
                  <p className="mt-2 text-xs text-stone-400">
                    Vendor: <span className="font-semibold text-stone-600 dark:text-stone-300">{p.vendorName}</span> ({p.vendorEmail}) · submitted {fmtDate(p.createdAt)}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
                <button disabled={busyId === p._id} onClick={() => decide(p, "approved")} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                  <Check className="h-4 w-4" /> Approve — publish pizza
                </button>
                <button disabled={busyId === p._id} onClick={() => decide(p, "rejected")} className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/40 dark:hover:bg-red-500/10">
                  <X className="h-4 w-4" /> Reject
                </button>
                {busyId === p._id && <span className="self-center text-sm text-stone-400">Saving…</span>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
