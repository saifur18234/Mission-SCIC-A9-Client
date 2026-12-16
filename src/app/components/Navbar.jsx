"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { Pizza, Menu, X, ChevronDown, LogOut, LayoutDashboard } from "lucide-react";
import { authClient } from "../lib/auth-client";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;

  const links = [
    { name: "Home", href: "/" },
    { name: "Browse Pizza", href: "/browse-pizza" },
  ];
  const isActive = (href) => (href === "/" ? pathname === "/" : pathname?.startsWith(href));

  const logout = async () => {
    await authClient.signOut();
    setProfileOpen(false);
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/70 bg-white/85 backdrop-blur-md dark:border-stone-800 dark:bg-oven-950/85">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-tomato-700 to-ember-500 text-white shadow-lg shadow-tomato-600/25">
            <Pizza className="h-5 w-5" />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Pizza<span className="text-tomato-600 dark:text-ember-500">Hub</span>
          </span>
        </Link>

        <ul className="hidden items-center gap-2 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${isActive(l.href) ? "bg-tomato-50 text-tomato-700 dark:bg-tomato-600/15 dark:text-ember-500" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"}`}
              >
                {l.name}
              </Link>
            </li>
          ))}
          {user && (
            <li>
              <Link href="/dashboard" className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition ${isActive("/dashboard") ? "bg-tomato-50 text-tomato-700 dark:bg-tomato-600/15 dark:text-ember-500" : "text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"}`}>
                Dashboard
              </Link>
            </li>
          )}
        </ul>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          {isPending ? (
            <div className="h-9 w-24 animate-pulse rounded-lg bg-stone-200 dark:bg-stone-800" />
          ) : user ? (
            <div className="relative">
              <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2 rounded-full border border-stone-200 py-1 pl-1 pr-2 transition hover:border-tomato-500 dark:border-stone-700" aria-expanded={profileOpen}>
                {user.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.image} alt="" className="h-7 w-7 rounded-full object-cover" />
                ) : (
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-tomato-600 text-xs font-bold text-white">{(user.name || user.email || "U").charAt(0).toUpperCase()}</span>
                )}
                <span className="hidden max-w-[110px] truncate text-sm font-medium lg:block">{user.name?.split(" ")[0]}</span>
                <ChevronDown className="h-4 w-4 text-stone-400" />
              </button>
              {profileOpen && (
                <div className="absolute right-0 top-12 w-60 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-xl dark:border-stone-700 dark:bg-stone-900">
                  <div className="border-b border-stone-100 px-4 py-3 dark:border-stone-800">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-stone-500">{user.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link href="/dashboard" onClick={() => setProfileOpen(false)} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-stone-100 dark:hover:bg-stone-800">
                      <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </Link>
                    <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
                      <LogOut className="h-4 w-4" /> Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-3.5 py-2 text-sm font-semibold text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800">Log in</Link>
              <Link href="/signup" className="rounded-lg bg-gradient-to-r from-tomato-700 to-ember-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-tomato-600/25 transition hover:opacity-90">Sign up</Link>
            </>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="rounded-lg p-2 hover:bg-stone-100 dark:hover:bg-stone-800 md:hidden" aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-stone-200 px-4 py-3 dark:border-stone-800 md:hidden">
          <div className="flex flex-col gap-1">
            {[...links, ...(user ? [{ name: "Dashboard", href: "/dashboard" }] : [])].map((l) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-stone-100 dark:hover:bg-stone-800">{l.name}</Link>
            ))}
            {!user ? (
              <div className="mt-2 flex gap-2">
                <Link href="/login" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-stone-300 px-4 py-2.5 text-center text-sm font-semibold dark:border-stone-600">Log in</Link>
                <Link href="/signup" onClick={() => setOpen(false)} className="flex-1 rounded-lg bg-tomato-600 px-4 py-2.5 text-center text-sm font-semibold text-white">Sign up</Link>
              </div>
            ) : (
              <button onClick={logout} className="mt-2 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 dark:bg-red-500/10">Logout</button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
