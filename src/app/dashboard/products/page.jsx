"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Pencil, Pizza, Plus, Trash2 } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { EmptyState, ErrorBanner, TableWrap, thCls, tdCls } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

export default function MyProductsPage() {
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api("/api/vendor/products");
      setProducts(d.products);
      setError("");
    } catch {
      setError("Could not load your products.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await api("/api/vendor/products");
        if (alive) { setProducts(d.products); setError(""); }
      } catch {
        if (alive) setError("Could not load your products.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const remove = async (p) => {
    if (!window.confirm(`Delete “${p.name}”? This cannot be undone.`)) return;
    try {
      await api(`/api/products/${p._id}`, { method: "DELETE" });
      toast.success("Product deleted.");
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!products) return <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-stone-500">{products.length} product{products.length === 1 ? "" : "s"} · new items wait for admin approval before going public.</p>
        <Link href="/dashboard/add-product" className="inline-flex items-center gap-2 rounded-xl bg-tomato-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700">
          <Plus className="h-4 w-4" /> Add product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No pizzas yet"
            desc="Add your first pizza. It will be reviewed by an admin, then appear in Browse Pizza."
            action={<Link href="/dashboard/add-product" className="rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700">Add product</Link>}
          />
        </div>
      ) : (
        <div className="mt-5">
          <TableWrap>
            <table className="w-full min-w-[680px]">
              <thead><tr className="border-b border-stone-100 dark:border-stone-800">
                <th className={thCls}>Product</th><th className={thCls}>Price</th><th className={thCls}>Added</th><th className={thCls}>Status</th><th className={thCls}>Actions</th>
              </tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-b border-stone-50 last:border-0 dark:border-stone-800/60">
                    <td className={tdCls}>
                      <div className="flex items-center gap-3">
                        {p.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.image} alt="" className="h-11 w-14 rounded-lg object-cover" />
                        ) : (
                          <span className="grid h-11 w-14 place-items-center rounded-lg bg-tomato-50 text-tomato-500 dark:bg-stone-800"><Pizza className="h-5 w-5" /></span>
                        )}
                        <div>
                          <p className="font-semibold">{p.name}</p>
                          <p className="max-w-[280px] truncate text-xs text-stone-400">{p.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className={tdCls + " font-semibold"}>{money(p.price)}</td>
                    <td className={tdCls + " text-stone-500"}>{fmtDate(p.createdAt)}</td>
                    <td className={tdCls}><StatusBadge status={p.status} /></td>
                    <td className={tdCls}>
                      <div className="flex gap-2">
                        <Link href={`/dashboard/add-product?edit=${p._id}`} className="grid h-9 w-9 place-items-center rounded-lg border border-stone-300 hover:border-tomato-500 hover:text-tomato-600 dark:border-stone-700" aria-label="Edit product">
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button onClick={() => remove(p)} className="grid h-9 w-9 place-items-center rounded-lg border border-red-200 text-red-600 hover:bg-red-50 dark:border-red-500/30 dark:hover:bg-red-500/10" aria-label="Delete product">
                          <Trash2 className="h-4 w-4" />
                        </button>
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
