"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Pizza } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { EmptyState, ErrorBanner } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

const STATUS_TABS = ["all", "pending", "accepted", "completed", "cancelled"];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api("/api/orders/my");
      setOrders(d.orders);
      setError("");
    } catch {
      setError("Could not load your orders.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await api("/api/orders/my");
        if (alive) { setOrders(d.orders); setError(""); }
      } catch {
        if (alive) setError("Could not load your orders.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this order? The vendor will see it as cancelled.")) return;
    setBusyId(id);
    try {
      await api(`/api/orders/${id}/cancel`, { method: "PATCH", body: JSON.stringify({}) });
      toast.success("Order cancelled.");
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
        {STATUS_TABS.map((s) => (
          <button
            key={s}
            onClick={() => setTab(s)}
            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition ${tab === s ? "bg-tomato-600 text-white" : "border border-stone-300 hover:border-tomato-500 dark:border-stone-700"}`}
          >
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No orders here yet"
            desc="When you order a pizza it will appear in this list with live status updates from the vendor."
            action={<Link href="/browse-pizza" className="rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700">Browse Pizza</Link>}
          />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {visible.map((o) => (
            <div key={o._id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 dark:border-stone-800 dark:bg-stone-900">
              {o.productImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={o.productImage} alt="" className="h-16 w-20 rounded-xl object-cover" />
              ) : (
                <span className="grid h-16 w-20 place-items-center rounded-xl bg-tomato-50 text-tomato-500 dark:bg-stone-800"><Pizza className="h-7 w-7" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="font-bold">{o.productName}</p>
                <p className="text-sm text-stone-500">from {o.vendorName} · {fmtDate(o.createdAt)}</p>
                {o.deliveryDate && <p className="text-sm text-stone-500">Deliver to: {o.deliveryAddress || "—"} · {fmtDate(o.deliveryDate)}</p>}
                {o.message && <p className="text-sm text-stone-500">Note: {o.message}</p>}
                <p className="text-xs text-stone-400">{o.paymentLabel || "Demo Payment"}</p>
              </div>
              <div className="text-right">
                <p className="font-display text-lg font-extrabold">{money(o.totalAmount)}</p>
                <p className="text-xs text-stone-400">Qty {o.quantity} × {money(o.price)}</p>
              </div>
              <StatusBadge status={o.status} />
              {o.status === "pending" && (
                <button disabled={busyId === o._id} onClick={() => cancel(o._id)} className="rounded-lg border border-red-300 px-3.5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-500/40 dark:hover:bg-red-500/10">
                  {busyId === o._id ? "Cancelling…" : "Cancel order"}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
