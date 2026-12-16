"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { BadgeCheck, Crown, Loader2, Pizza } from "lucide-react";
import { useDashboardUser } from "../layout";
import { api } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import { ErrorBanner, TableWrap, thCls, tdCls } from "../../components/DashboardBits";
import { money, fmtDate } from "../../lib/utils";

export default function PremiumPage() {
  const { me } = useDashboardUser();
  const [payments, setPayments] = useState(null);
  const [error, setError] = useState("");
  const [starting, setStarting] = useState(false);

  const load = useCallback(async () => {
    try {
      const d = await api("/api/stripe/payment-status");
      setPayments(d.payments);
      setError("");
    } catch {
      setError("Could not load your payment status.");
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const d = await api("/api/stripe/payment-status");
        if (alive) { setPayments(d.payments); setError(""); }
      } catch {
        if (alive) setError("Could not load your payment status.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const upgrade = async () => {
    setStarting(true);
    try {
      // The server creates the Checkout Session and pre-fills YOUR email.
      const d = await api("/api/stripe/create-checkout-session", { method: "POST", body: JSON.stringify({}) });
      if (d.url) window.location.href = d.url;
      else throw new Error("Checkout could not be started.");
    } catch (e) {
      toast.error(e.message);
      setStarting(false);
    }
  };

  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-tomato-700 via-tomato-600 to-ember-500 p-7 text-white sm:p-9">
        <Pizza className="pointer-events-none absolute -right-8 -top-8 h-44 w-44 rotate-12 text-white/10" />
        <div className="relative">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold">
            <Crown className="h-4 w-4" /> Vendor Premium — one-time payment
          </p>
          <h2 className="mt-4 font-display text-3xl font-black tracking-tight sm:text-4xl">
            {me.premium ? "Premium is active" : "Unlock product creation"}
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/85">
            {me.premium
              ? "Your lifetime Premium is active. You can create unlimited pizzas and they will go to admin approval as usual."
              : "Pay once through Stripe Checkout and Premium is activated on your account forever — no monthly or yearly subscription. Your email is filled in automatically at checkout."}
          </p>
          {me.premium ? (
            <p className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-700">
              <BadgeCheck className="h-5 w-5" /> Active — no further payment needed
            </p>
          ) : (
            <button onClick={upgrade} disabled={starting} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-tomato-700 shadow-xl transition hover:bg-tomato-50 disabled:opacity-70">
              {starting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Crown className="h-4 w-4" />}
              {starting ? "Opening Stripe Checkout…" : "Activate Premium with Stripe"}
            </button>
          )}
          <p className="mt-3 text-xs text-white/70">Secure checkout on Stripe. Receipt emails are sent by Stripe to {me.email}.</p>
        </div>
      </div>

      <section>
        <h3 className="font-display text-lg font-bold">Your payment history</h3>
        {!payments ? (
          <div className="mt-3 h-32 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
        ) : payments.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500 dark:border-stone-700">
            No Premium payments yet for {me.email}.
          </p>
        ) : (
          <div className="mt-3">
            <TableWrap>
              <table className="w-full min-w-[620px]">
                <thead><tr className="border-b border-stone-100 dark:border-stone-800">
                  <th className={thCls}>Date</th><th className={thCls}>Amount</th><th className={thCls}>Stripe session</th><th className={thCls}>Status</th>
                </tr></thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id} className="border-b border-stone-50 last:border-0 dark:border-stone-800/60">
                      <td className={tdCls}>{fmtDate(p.verifiedAt || p.createdAt)}</td>
                      <td className={tdCls + " font-semibold"}>{money(p.amount)} <span className="uppercase text-xs text-stone-400">{p.currency}</span></td>
                      <td className={`${tdCls} max-w-[220px] truncate font-mono text-xs`} title={p.stripeSessionId}>{p.stripeSessionId}</td>
                      <td className={tdCls}><StatusBadge status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
        )}
      </section>

      {!me.premium && (
        <p className="text-sm text-stone-500">
          Need Premium first? <Link href="/dashboard/add-product" className="font-bold text-tomato-600 dark:text-ember-500">Try adding a product</Link> — we will explain the gate there too.
        </p>
      )}
    </div>
  );
}
