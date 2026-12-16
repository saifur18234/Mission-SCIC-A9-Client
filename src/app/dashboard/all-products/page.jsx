"use client";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Pizza, Search, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { ErrorBanner, TableWrap, thCls, tdCls } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

export default function AllProductsPage() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      const d = await api(`/api/admin/products?${params.toString()}`);
      setProducts(d.products);
      setError("");
    } catch {
      setError("Could not load products.");
    }
  }, [status, search]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  const setProductStatus = async (p, next) => {
    try {
      await api(`/api/admin/products/${p._id}/status`, { method: "PATCH", body: JSON.stringify({ status: next }) });
      toast.success(`“${p.name}” → ${next}`);
      load();
    } catch (e) { toast.error(e.message); }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}” permanently?`)) return;
    try {
      await api(`/api/products/${p._id}`, { method: "DELETE" });
      toast.success("Deleted.");
      load();
    } catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <label className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products…" className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-tomato-500 dark:border-stone-700 dark:bg-stone-900" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-900">
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {error ? (
        <div className="mt-5"><ErrorBanner message={error} onRetry={load} /></div>
      ) : !products ? (
        <div className="mt-5 h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      ) : products.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700">No products match these filters.</p>
      ) : (
        <div className="mt-5">
          <TableWrap>
            <table className="w-full min-w-[760px]">
              <thead><tr className="border-b border-stone-100 dark:border-stone-800">
                <th className={thCls}>Product</th><th className={thCls}>Vendor</th><th className={thCls}>Price</th><th className={thCls}>Added</th><th className={thCls}>Status</th><th className={thCls}>Actions</th>
              </tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-b border-stone-50 last:border-0 dark:border-stone-800/60">
                    <td className={tdCls}>
                      <div className="flex items-center gap-3">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image} alt="" className="h-10 w-12 rounded-lg object-cover" />
                        ) : (
                          <span className="grid h-10 w-12 place-items-center rounded-lg bg-tomato-50 text-tomato-500 dark:bg-stone-800"><Pizza className="h-4 w-4" /></span>
                        )}
                        <span className="font-semibold">{p.name}</span>
                      </div>
                    </td>
                    <td className={tdCls}>{p.vendorName}<span className="block text-xs text-stone-400">{p.vendorEmail}</span></td>
                    <td className={tdCls + " font-semibold"}>{money(p.price)}</td>
                    <td className={tdCls + " text-stone-500"}>{fmtDate(p.createdAt)}</td>
                    <td className={tdCls}><StatusBadge status={p.status} /></td>
                    <td className={tdCls}>
                      <div className="flex flex-wrap gap-1.5">
                        {p.status !== "approved" && <button onClick={() => setProductStatus(p, "approved")} className="rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700">Approve</button>}
                        {p.status !== "rejected" && <button onClick={() => setProductStatus(p, "rejected")} className="rounded-lg border border-red-300 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-500/40">Reject</button>}
                        <button onClick={() => remove(p)} className="grid h-7 w-7 place-items-center rounded-lg border border-stone-300 text-stone-500 hover:border-red-400 hover:text-red-600 dark:border-stone-600" aria-label="Delete product"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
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
