"use client";
import { useCallback, useEffect, useState } from "react";
import { Pizza, Search } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { ErrorBanner, TableWrap, thCls, tdCls } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      const d = await api(`/api/admin/orders?${params.toString()}`);
      setOrders(d.orders);
      setError("");
    } catch {
      setError("Could not load orders.");
    }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search pizza, customer, vendor…" className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-tomato-500 dark:border-stone-700 dark:bg-stone-900" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-900">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error ? (
        <div className="mt-5"><ErrorBanner message={error} onRetry={load} /></div>
      ) : !orders ? (
        <div className="mt-5 h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      ) : orders.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700">No orders match these filters.</p>
      ) : (
        <div className="mt-5">
          <TableWrap>
            <table className="w-full min-w-[860px]">
              <thead><tr className="border-b border-stone-100 dark:border-stone-800">
                <th className={thCls}>Product</th><th className={thCls}>Customer</th><th className={thCls}>Vendor</th><th className={thCls}>Qty</th><th className={thCls}>Total</th><th className={thCls}>Date</th><th className={thCls}>Status</th>
              </tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o._id} className="border-b border-stone-50 last:border-0 dark:border-stone-800/60">
                    <td className={tdCls}>
                      <div className="flex items-center gap-3">
                        {o.productImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={o.productImage} alt="" className="h-10 w-12 rounded-lg object-cover" />
                        ) : (
                          <span className="grid h-10 w-12 place-items-center rounded-lg bg-tomato-50 text-tomato-500 dark:bg-stone-800"><Pizza className="h-4 w-4" /></span>
                        )}
                        <span className="font-semibold">{o.productName}</span>
                      </div>
                    </td>
                    <td className={tdCls}>{o.customerName}<span className="block text-xs text-stone-400">{o.customerEmail}</span></td>
                    <td className={tdCls}>{o.vendorName}</td>
                    <td className={tdCls}>{o.quantity}</td>
                    <td className={tdCls + " font-semibold"}>{money(o.totalAmount)}</td>
                    <td className={tdCls + " text-stone-500"}>
                      {fmtDate(o.createdAt)}
                      {o.deliveryDate && <span className="block text-xs">Delivery: {fmtDate(o.deliveryDate)}{o.deliveryAddress ? ` · ${o.deliveryAddress}` : ""}</span>}
                    </td>
                    <td className={tdCls}><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrap>
        </div>
      )}
    </div>
  );
}
