"use client";
import { useCallback, useEffect, useState } from "react";
import { BadgeCheck } from "lucide-react";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { ErrorBanner, TableWrap, thCls, tdCls } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const d = await api("/api/admin/payments");
      setPayments(d.payments);
      setError("");
    } catch {
      setError("Could not load payment records.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await api("/api/admin/payments");
        if (alive) { setPayments(d.payments); setError(""); }
      } catch {
        if (alive) setError("Could not load payment records.");
      }
    })();
    return () => { alive = false; };
  }, []);

  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!payments) return <div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />;

  return (
    <div>
      <p className="text-sm text-stone-500">Vendor Premium payments verified by the Express backend against Stripe. Records are read-only here — Premium can only be activated by a verified payment.</p>
      {payments.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700">No Premium payments recorded yet.</p>
      ) : (
        <div className="mt-5">
          <TableWrap>
            <table className="w-full min-w-[820px]">
              <thead><tr className="border-b border-stone-100 dark:border-stone-800">
                <th className={thCls}>Vendor</th><th className={thCls}>Amount</th><th className={thCls}>Stripe session</th><th className={thCls}>Payment intent</th><th className={thCls}>Paid / verified</th><th className={thCls}>Premium</th>
              </tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id} className="border-b border-stone-50 last:border-0 dark:border-stone-800/60">
                    <td className={tdCls}>{p.userName || "—"}<span className="block text-xs text-stone-400">{p.userEmail}</span></td>
                    <td className={tdCls + " font-semibold"}>{money(p.amount)} <span className="text-xs uppercase text-stone-400">{p.currency}</span></td>
                    <td className={`${tdCls} max-w-[200px] truncate font-mono text-xs`} title={p.stripeSessionId}>{p.stripeSessionId}</td>
                    <td className={`${tdCls} max-w-[180px] truncate font-mono text-xs`} title={p.stripePaymentIntentId || ""}>{p.stripePaymentIntentId || "—"}</td>
                    <td className={tdCls + " text-stone-500"}>{fmtDate(p.verifiedAt || p.createdAt)}<span className="ml-2"><StatusBadge status={p.status} /></span></td>
                    <td className={tdCls}>{p.premium ? <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400"><BadgeCheck className="h-4 w-4" /> Active</span> : "—"}</td>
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
