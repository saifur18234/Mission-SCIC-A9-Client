"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Check, Pizza, X } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { EmptyState, ErrorBanner } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

const TABS = ["all", "pending", "accepted", "completed", "cancelled"];

export default function IncomingOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api("/api/vendor/orders");
      setOrders(d.orders);
      setError("");
    } catch {
      setError("Could not load incoming orders.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await api("/api/vendor/orders");
        if (alive) { setOrders(d.orders); setError(""); }
      } catch {
        if (alive) setError("Could not load incoming orders.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const setStatus = async (id, status) => {
    setBusyId(id);
    try {
      await api(`/api/vendor/orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) });
      toast.success(`Order ${status}.`);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusyId("");
    }
  };

  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!orders) return <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;

  const visible = tab === "all" ? orders : orders.filter((o) => o.status === tab);

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {TABS.map((s) => (
          <button key={s} onClick={() => setTab(s)} className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${tab === s ? "bg-tomato-600 text-white" : "border border-stone-300 hover:border-tomato-500 dark:border-stone-700"}`}>
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No orders in this view" desc="Customer orders for your pizzas will arrive here. Accept one and the customer sees the update instantly." />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {visible.map((o) => (
            <div key={o._id} className="rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
              <div className="flex flex-wrap items-center gap-4">
                {o.productImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={o.productImage} alt="" className="h-16 w-20 rounded-xl object-cover" />
                ) : (
                  <span className="grid h-16 w-20 place-items-center rounded-xl bg-tomato-50 text-tomato-500 dark:bg-stone-800"><Pizza className="h-7 w-7" /></span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{o.productName} <span className="font-normal text-stone-400">×{o.quantity}</span></p>
                  <p className="text-sm text-stone-500">{o.customerName} · {o.customerEmail}</p>
                  {o.deliveryDate && <p className="text-sm text-stone-500">Deliver to: {o.deliveryAddress || "—"} · {fmtDate(o.deliveryDate)}</p>}
                  {o.message && <p className="text-sm text-stone-500">Customer note: {o.message}</p>}
                  <p className="text-xs text-stone-400">{fmtDate(o.createdAt)} · {o.paymentLabel}</p>
                </div>
                <p className="font-display text-lg font-extrabold">{money(o.totalAmount)}</p>
                <StatusBadge status={o.status} />
              </div>
              {(o.status === "pending" || o.status === "accepted") && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-stone-100 pt-4 dark:border-stone-800">
                  {o.status === "pending" && (
                    <button disabled={busyId === o._id} onClick={() => setStatus(o._id, "accepted")} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50">
                      <Check className="h-4 w-4" /> Accept order
                    </button>
                  )}
                  {o.status === "accepted" && (
                    <button disabled={busyId === o._id} onClick={() => setStatus(o._id, "completed")} className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50">
                      <Check className="h-4 w-4" /> Mark completed
                    </button>
                  )}
                  <button disabled={busyId === o._id} onClick={() => setStatus(o._id, "cancelled")} className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-500/40 dark:hover:bg-red-500/10">
                    <X className="h-4 w-4" /> Cancel order
                  </button>
                  {busyId === o._id && <span className="self-center text-sm text-stone-400">Updating…</span>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
