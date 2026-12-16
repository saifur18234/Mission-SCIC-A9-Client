"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { BadgeCheck, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { api } from "../../lib/api";
import {
  ErrorBanner,
  TableWrap,
  thCls,
  tdCls,
} from "../../components/DashboardBits";
import { fmtDate } from "../../lib/utils";

const ROLE_TITLES = { vendor: "All Vendors", user: "All Customers" };

export default function AdminUsersPage() {
  return (
    <Suspense
      fallback={<div className="h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />}
    >
      <UsersRoute />
    </Suspense>
  );
}

// Reads the role from the URL. Keying the inner component by role gives a
// clean remount (fresh pagination/search state) on sidebar navigation —
// no effects, no render-phase state adjustment, no loops.
function UsersRoute() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") || "";
  const role = ["user", "vendor", "admin"].includes(roleParam) ? roleParam : "";
  return <AdminUsersInner key={role} role={role} />;
}

// The role filter is derived directly from the URL (?role=vendor|user|admin).
// Sidebar links, the dropdown, and the API request all read the same source,
// so same-route query navigation updates immediately with no state syncing,
// no mount-only effect, and no render loops.
function AdminUsersInner({ role }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [premium, setPremium] = useState("");
  const [page, setPage] = useState(1);
  const requestSeq = useRef(0);

  const load = useCallback(async () => {
    const seq = ++requestSeq.current;
    try {
      const params = new URLSearchParams({ page: String(page), limit: "20" });
      if (search.trim()) params.set("search", search.trim());
      if (role) params.set("role", role);
      if (premium) params.set("premium", premium);
      const d = await api(`/api/admin/users?${params.toString()}`);
      if (seq !== requestSeq.current) return; // stale response — a newer request won
      setData(d);
      setError("");
    } catch {
      if (seq !== requestSeq.current) return;
      setError("Could not load users.");
    }
  }, [page, search, role, premium]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  return (
    <div>
      <h2 className="font-display text-xl font-bold">
        {ROLE_TITLES[role] || "All Users"}
      </h2>
      <div className="mt-4 flex flex-wrap gap-3">
        <label className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name or email…"
            className="w-full rounded-xl border border-stone-300 bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-tomato-500 dark:border-stone-700 dark:bg-stone-900"
          />
        </label>
        <select
          value={role}
          onChange={(e) => {
            setPage(1);
            const params = new URLSearchParams(searchParams.toString());
            if (e.target.value) params.set("role", e.target.value);
            else params.delete("role");
            const qs = params.toString();
            router.replace(qs ? `/dashboard/users?${qs}` : "/dashboard/users");
          }}
          className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-900"
        >
          <option value="">All roles</option>
          <option value="user">Customers</option>
          <option value="vendor">Vendors</option>
          <option value="admin">Admins</option>
        </select>
        <select
          value={premium}
          onChange={(e) => {
            setPremium(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm dark:border-stone-700 dark:bg-stone-900"
        >
          <option value="">Premium: any</option>
          <option value="true">Premium only</option>
          <option value="false">Free only</option>
        </select>
      </div>

      {error ? (
        <div className="mt-5">
          <ErrorBanner message={error} onRetry={load} />
        </div>
      ) : !data ? (
        <div className="mt-5 h-48 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />
      ) : data.users.length === 0 ? (
        <p className="mt-5 rounded-2xl border border-dashed border-stone-300 p-10 text-center text-sm text-stone-500 dark:border-stone-700">
          No users match these filters.
        </p>
      ) : (
        <>
          <div className="mt-5">
            <TableWrap>
              <table className="w-full min-w-[720px]">
                <thead>
                  <tr className="border-b border-stone-100 dark:border-stone-800">
                    <th className={thCls}>User</th>
                    <th className={thCls}>Role</th>
                    <th className={thCls}>Premium</th>
                    <th className={thCls}>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-stone-50 last:border-0 dark:border-stone-800/60"
                    >
                      <td className={tdCls}>
                        <div className="flex items-center gap-3">
                          {u.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={u.image}
                              alt=""
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <span className="grid h-10 w-10 place-items-center rounded-full bg-tomato-600 text-sm font-bold text-white">
                              {(u.name || u.email || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </span>
                          )}
                          <div>
                            <p className="flex items-center gap-1.5 font-semibold">
                              {u.name || "—"}
                              {u.premium && (
                                <BadgeCheck className="h-4 w-4 text-tomato-600 dark:text-ember-500" />
                              )}
                            </p>
                            <p className="text-xs text-stone-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className={tdCls}>
                        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold capitalize dark:bg-stone-800">
                          {u.role === "user" ? "Customer" : u.role}
                        </span>
                      </td>
                      <td className={tdCls}>
                        {u.premium ? (
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                            Premium
                          </span>
                        ) : (
                          <span className="text-stone-400">Free</span>
                        )}
                      </td>
                      <td className={tdCls + " text-stone-500"}>
                        {fmtDate(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </TableWrap>
          </div>
          {data.totalPages > 1 && (
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="grid h-10 w-10 place-items-center rounded-lg border border-stone-300 disabled:opacity-40 dark:border-stone-700"
                aria-label="Previous page"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <span className="text-sm">
                Page {page} of {data.totalPages} · {data.total} users
              </span>
              <button
                disabled={page >= data.totalPages}
                onClick={() => setPage(page + 1)}
                className="grid h-10 w-10 place-items-center rounded-lg border border-stone-300 disabled:opacity-40 dark:border-stone-700"
                aria-label="Next page"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
