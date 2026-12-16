"use client";
import { createContext, Suspense, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BadgeCheck, Crown, Home, LayoutDashboard, LogOut, Menu, PackagePlus, Pizza, Settings,
  ShoppingBasket, Store, Truck, UserRound, Users, X, CreditCard, ClipboardList, ShieldCheck,
} from "lucide-react";
import { authClient } from "../lib/auth-client";
import { fetchMe } from "../lib/api";
import ThemeToggle from "../components/ThemeToggle";
import ProfileAvatar from "../components/ProfileAvatar";

const UserCtx = createContext(null);
export const useDashboardUser = () => useContext(UserCtx);

const NAV = {
  user: [
    { label: "Overview", href: "/dashboard", Icon: LayoutDashboard },
    { label: "My Orders", href: "/dashboard/orders", Icon: ShoppingBasket },
    { label: "Profile Settings", href: "/dashboard/profile", Icon: UserRound },
  ],
  vendor: [
    { label: "Overview", href: "/dashboard", Icon: LayoutDashboard },
    { label: "My Products", href: "/dashboard/products", Icon: Pizza },
    { label: "Add Product", href: "/dashboard/add-product", Icon: PackagePlus },
    { label: "Incoming Orders", href: "/dashboard/incoming-orders", Icon: Truck },
    { label: "Premium Status", href: "/dashboard/premium", Icon: Crown },
    { label: "Profile Settings", href: "/dashboard/profile", Icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard", Icon: LayoutDashboard },
    { label: "All Users", href: "/dashboard/users", Icon: Users },
    { label: "All Vendors", href: "/dashboard/users?role=vendor", Icon: Store },
    { label: "All Customers", href: "/dashboard/users?role=user", Icon: UserRound },
    { label: "Product Approvals", href: "/dashboard/approvals", Icon: ShieldCheck },
    { label: "All Products", href: "/dashboard/all-products", Icon: Pizza },
    { label: "All Orders", href: "/dashboard/admin-orders", Icon: ClipboardList },
    { label: "Payment Records", href: "/dashboard/payments", Icon: CreditCard },
    { label: "Settings", href: "/dashboard/settings", Icon: Settings },
    { label: "Profile Settings", href: "/dashboard/profile", Icon: UserRound },
  ],
};

const ROLE_LABEL = { user: "Customer", vendor: "Vendor", admin: "Admin" };

// Explicit per-role route ownership. Wrong-role visits redirect to the
// user's own /dashboard (server APIs also enforce these boundaries).
const ROLE_ROUTES = {
  user: ["/dashboard", "/dashboard/orders", "/dashboard/profile"],
  vendor: ["/dashboard", "/dashboard/products", "/dashboard/add-product", "/dashboard/incoming-orders", "/dashboard/premium", "/dashboard/profile"],
  admin: ["/dashboard", "/dashboard/users", "/dashboard/approvals", "/dashboard/all-products", "/dashboard/admin-orders", "/dashboard/payments", "/dashboard/settings", "/dashboard/profile"],
};
const allowedForRole = (role, path) => (ROLE_ROUTES[role] || []).includes(path);

// Reactive sidebar links: active state derives from useSearchParams(),
// so ?role=vendor <-> ?role=user navigation updates highlight immediately.
// Wrapped in <Suspense> by the layout (Next 16 prerender requirement).
function NavLinks({ items, pathname, premium, onNavigate }) {
  const searchParams = useSearchParams();
  const currentRole = searchParams.get("role");
  return (
    <>
      {items.map(({ label, href, Icon }) => {
        const [hrefPath, hrefQuery] = href.split("?");
        const hrefRole = hrefQuery ? new URLSearchParams(hrefQuery).get("role") : null;
        const active =
          pathname === hrefPath &&
          (hrefRole ? currentRole === hrefRole : hrefPath !== "/dashboard/users" || !currentRole);
        return (
          <Link
            key={label + href}
            href={href}
            onClick={onNavigate}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${active ? "bg-gradient-to-r from-tomato-700 to-ember-500 text-white shadow-lg shadow-tomato-600/25" : "text-stone-600 hover:bg-tomato-50 hover:text-tomato-700 dark:text-stone-300 dark:hover:bg-white/5 dark:hover:text-white"}`}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className="flex-1">{label}</span>
            {label === "Premium Status" && !premium && (
              <span className="rounded-full bg-ember-500 px-2 py-0.5 text-[10px] font-bold text-white">Upgrade</span>
            )}
          </Link>
        );
      })}
    </>
  );
}

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [me, setMe] = useState(null);
  const [meLoaded, setMeLoaded] = useState(false);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    let alive = true;
    fetchMe()
      .then((u) => { if (alive) { setMe(u); setMeLoaded(true); } })
      .catch(() => { if (alive) { setMe(null); setMeLoaded(true); } });
    return () => { alive = false; };
  }, [session]);

  // No session once loading resolves → send to sign-in. (Route protection
  // lives here, not in a proxy: the session cookie is host-only to the
  // Express domain, so a client-domain proxy can never see it in production.)
  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/login");
  }, [isPending, session, router]);

  // Wrong-role route → send the user to their own dashboard.
  useEffect(() => {
    if (me && !allowedForRole(me.role, pathname)) router.replace("/dashboard");
  }, [me, pathname, router]);

  // Keep sidebar in sync after profile/premium changes
  useEffect(() => {
    const refresh = () => fetchMe().then(setMe).catch(() => {});
    window.addEventListener("pizza-me-refresh", refresh);
    return () => window.removeEventListener("pizza-me-refresh", refresh);
  }, []);

  const logout = async () => {
    await authClient.signOut();
    router.replace("/login");
    router.refresh();
  };

  const loadingScreen = (
    <div className="flex min-h-screen">
      <div className="hidden w-64 animate-pulse bg-stone-200 dark:bg-stone-900 lg:block" />
      <div className="flex-1 space-y-4 p-6">
        <div className="h-10 w-56 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-stone-200 dark:bg-stone-800" />)}
        </div>
      </div>
    </div>
  );

  if (isPending || (session?.user && !meLoaded)) {
    return loadingScreen;
  }

  if (!session?.user) {
    // Redirecting to /login via the effect above — render nothing meanwhile.
    return null;
  }

  if (!me) {
    return (
      <div className="grid min-h-screen place-items-center px-4 text-center">
        <div>
          <h1 className="font-display text-2xl font-bold">Your session has ended</h1>
          <p className="mt-2 text-sm text-stone-500">Please log in again to open your dashboard.</p>
          <button onClick={() => router.replace("/login")} className="mt-5 rounded-xl bg-tomato-600 px-6 py-3 text-sm font-bold text-white hover:bg-tomato-700">Log in</button>
        </div>
      </div>
    );
  }

  // Role guard: never render another role's page (redirect effect above
  // sends the user to their own dashboard).
  if (!allowedForRole(me.role, pathname)) {
    return loadingScreen;
  }

  const nav = NAV[me.role] || NAV.user;
  const pageTitle = nav.find((n) => pathname === n.href.split("?")[0])?.label || "Dashboard";

  const sidebar = (
    <div className="flex h-full flex-col border-r border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-oven-950 dark:text-stone-200">
      <Link href="/" className="flex items-center gap-2.5 px-5 py-5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-tomato-600 to-ember-500 text-white"><Pizza className="h-5 w-5" /></span>
        <span className="font-display text-lg font-extrabold text-stone-900 dark:text-white">Pizza<span className="text-tomato-600 dark:text-ember-500">Hub</span></span>
      </Link>
      <div className="mx-4 mb-5 flex items-center gap-3 rounded-2xl bg-stone-100 p-3 dark:bg-white/5">
        <ProfileAvatar src={me.image} name={me.name} email={me.email} className="h-10 w-10 text-sm" />
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-stone-900 dark:text-white">
            <span className="min-w-0 truncate">{me.name}</span>
            {me.role === "vendor" && me.premium && <BadgeCheck className="h-4 w-4 shrink-0 text-tomato-600 dark:text-ember-500" />}
          </p>
          <p className="truncate text-xs text-stone-500 dark:text-stone-400">{me.email}</p>
          <span className="mt-1 inline-block rounded-full bg-tomato-50 px-2 py-0.5 text-[11px] font-bold text-tomato-700 dark:bg-tomato-600/20 dark:text-ember-500">
            {ROLE_LABEL[me.role]}{me.role === "vendor" ? (me.premium ? " · Premium" : " · Free") : ""}
          </span>
        </div>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        <Suspense
          fallback={
            <>
              {nav.map(({ label, Icon }) => (
                <span key={label} className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-600 dark:text-stone-300">
                  <Icon className="h-5 w-5 shrink-0" />
                  <span className="flex-1">{label}</span>
                </span>
              ))}
            </>
          }
        >
          <NavLinks
            items={nav}
            pathname={pathname}
            premium={me.premium}
            onNavigate={() => setDrawer(false)}
          />
        </Suspense>
      </nav>
      <div className="border-t border-stone-200 p-3 dark:border-white/10">
        <Link href="/" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm hover:bg-stone-100 hover:text-stone-900 dark:hover:bg-white/5 dark:hover:text-white"><Home className="h-5 w-5" /> Back to shop</Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-500/10">
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </div>
    </div>
  );

  return (
    <UserCtx.Provider value={{ me, refreshMe: () => window.dispatchEvent(new Event("pizza-me-refresh")) }}>
      <div className="flex min-h-screen">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">{sidebar}</aside>

        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
            <aside className="absolute left-0 top-0 h-full w-72 max-w-[85vw]">{sidebar}</aside>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/85 px-4 py-3 backdrop-blur dark:border-stone-800 dark:bg-oven-950/85 sm:px-6">
            <div className="flex items-center gap-3">
              <button onClick={() => setDrawer(true)} className="rounded-lg border border-stone-200 p-2 dark:border-stone-700 lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </button>
              <h1 className="font-display text-lg font-extrabold tracking-tight sm:text-xl">{pageTitle}</h1>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <ProfileAvatar src={me.image} name={me.name} email={me.email} className="h-9 w-9 text-sm" />
              <div className="hidden min-w-0 leading-tight sm:block">
                <p className="max-w-[160px] truncate text-sm font-semibold">{me.name}</p>
                <p className="text-xs capitalize text-stone-500">{ROLE_LABEL[me.role]}{me.role === "vendor" && me.premium ? " · Premium" : ""}</p>
              </div>
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">{children}</main>
        </div>
      </div>
    </UserCtx.Provider>
  );
}
