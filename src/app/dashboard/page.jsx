"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardList, Crown, Pizza, ShoppingBasket, Truck, Users } from "lucide-react";
import { useDashboardUser } from "./layout";
import { api } from "../lib/api";
import { StatCard, ErrorBanner } from "../components/DashboardBits";
import StatusBadge from "../components/StatusBadge";
import { money, fmtDate } from "../lib/utils";

export default function DashboardOverview() {
  const { me } = useDashboardUser();
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      if (me.role === "admin") {
        const d = await api("/api/admin/stats");
        setStats(d.stats);
      } else if (me.role === "vendor") {
        const [v, p] = await Promise.all([api("/api/vendor/stats"), api("/api/stripe/payment-status")]);
        setStats({ ...v.stats, premium: p.premium });
        const o = await api("/api/vendor/orders");
        setOrders(o.orders.slice(0, 5));
      } else {
        const o = await api("/api/orders/my");
        setOrders(o.orders);
        const by = (s) => o.orders.filter((x) => x.status === s).length;
        setStats({ totalOrders: o.orders.length, pending: by("pending"), accepted: by("accepted"), cancelled: by("cancelled"), completed: by("completed") });
      }
    } catch {
      setError("Could not load your dashboard statistics.");
    }
  };

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        if (me.role === "admin") {
          const d = await api("/api/admin/stats");
          if (alive) { setStats(d.stats); setError(""); }
        } else if (me.role === "vendor") {
          const [v, p] = await Promise.all([api("/api/vendor/stats"), api("/api/stripe/payment-status")]);
          if (!alive) return;
          setStats({ ...v.stats, premium: p.premium });
          setError("");
          const o = await api("/api/vendor/orders");
          if (alive) setOrders(o.orders.slice(0, 5));
        } else {
          const o = await api("/api/orders/my");
          if (!alive) return;
          setOrders(o.orders);
          const by = (s) => o.orders.filter((x) => x.status === s).length;
          setStats({ totalOrders: o.orders.length, pending: by("pending"), accepted: by("accepted"), cancelled: by("cancelled"), completed: by("completed") });
          setError("");
        }
      } catch {
        if (alive) setError("Could not load your dashboard statistics.");
      }
    })();
    return () => { alive = false; };
  }, [me.role]);

  if (error) return <ErrorBanner message={error} onRetry={load} />;
  if (!stats) return <div className="grid gap-4 sm:grid-cols-3">{[1, 2, 3].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}</div>;

  return (
    <div>
      <p className="text-stone-500 dark:text-stone-400">
        Welcome back, <span className="font-semibold text-stone-800 dark:text-stone-100">{me.name.split(" ")[0]}</span>.
        {me.role === "vendor" && !me.premium && (
          <> You are browsing on the free plan — <Link href="/dashboard/premium" className="font-bold text-tomato-600 dark:text-ember-500">activate Premium</Link> to publish pizzas.</>
        )}
      </p>

      {me.role === "user" && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total orders" value={stats.totalOrders} Icon={ShoppingBasket} />
            <StatCard label="Pending" value={stats.pending} Icon={ClipboardList} />
            <StatCard label="Accepted" value={stats.accepted} Icon={Truck} />
            <StatCard label="Cancelled" value={stats.cancelled} />
          </div>
          <RecentOrders orders={orders.slice(0, 5)} emptyText="No orders yet. Your first pizza is one click away." />
        </>
      )}

      {me.role === "vendor" && (
        <>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="My products" value={stats.totalProducts} Icon={Pizza} hint={`${stats.approvedProducts} approved · ${stats.pendingProducts} pending`} />
            <StatCard label="Pending approval" value={stats.pendingProducts} Icon={ClipboardList} />
            <StatCard label="Incoming orders" value={stats.totalOrders} Icon={Truck} hint={`${stats.ordersByStatus?.pending || 0} awaiting your reply`} />
            <StatCard label="Premium" value={stats.premium ? "Active" : "Not active"} Icon={Crown} hint={stats.premium ? "Lifetime access" : "One-time activation"} />
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <StatCard label="Pending orders" value={stats.ordersByStatus?.pending || 0} />
            <StatCard label="Accepted orders" value={stats.ordersByStatus?.accepted || 0} />
            <StatCard label="Cancelled orders" value={stats.ordersByStatus?.cancelled || 0} />
          </div>
          <RecentOrders orders={orders} emptyText="No incoming orders yet. Approved pizzas will start receiving orders here." />
        </>
      )}

      {me.role === "admin" && (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Registered users" value={stats.totalUsers} Icon={Users} hint={`${stats.totalVendors} vendors · ${stats.totalCustomers} customers`} />
          <StatCard label="Premium vendors" value={stats.premiumVendors} Icon={Crown} />
          <StatCard label="Products" value={stats.totalProducts} Icon={Pizza} hint={`${stats.pendingProducts} pending approval`} />
          <StatCard label="Orders" value={stats.totalOrders} Icon={ShoppingBasket} hint={`${stats.pendingOrders} pending · ${stats.completedOrders} completed`} />
          <StatCard label="Pending approvals" value={stats.pendingProducts} Icon={ClipboardList} />
          <StatCard label="Approved products" value={stats.approvedProducts} />
          <StatCard label="Rejected products" value={stats.rejectedProducts} />
          <StatCard label="Admins" value={stats.totalAdmins} />
        </div>
      )}
    </div>
  );
}

function RecentOrders({ orders, emptyText }) {
  return (
    <section className="mt-8">
      <h2 className="font-display text-lg font-bold">Recent orders</h2>
      {orders.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500 dark:border-stone-700">{emptyText}</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <table className="w-full min-w-[560px]">
            <thead><tr className="border-b border-stone-100 dark:border-stone-800">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-400">Pizza</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-400">Date</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-400">Total</th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-400">Status</th>
            </tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-b border-stone-50 last:border-0 dark:border-stone-800/60">
                  <td className="px-4 py-3 text-sm font-medium">{o.productName} <span className="text-stone-400">×{o.quantity}</span></td>
                  <td className="px-4 py-3 text-sm text-stone-500">{fmtDate(o.createdAt)}</td>
                  <td className="px-4 py-3 text-sm font-semibold">{money(o.totalAmount)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
