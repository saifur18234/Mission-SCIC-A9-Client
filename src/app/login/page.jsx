"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pizza } from "lucide-react";
import { authClient } from "../lib/auth-client";
import GoogleButton from "../components/GoogleButton";

const inputCls =
  "w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = e.target;
    try {
      const { error } = await authClient.signIn.email({ email: form.email.value, password: form.password.value });
      if (error) { setError(error.message); return; }
      const next = new URLSearchParams(window.location.search).get("next");
      router.replace(next && next.startsWith("/") ? next : "/dashboard");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-xl shadow-stone-200/60 dark:border-stone-800 dark:bg-stone-900 sm:p-9">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-tomato-700 to-ember-500 text-white"><Pizza className="h-6 w-6" /></span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-1.5 text-sm text-stone-500">Log in to order pizza, manage your menu, or run the marketplace.</p>

        <div className="mt-6">
          <GoogleButton onError={setError} />
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-stone-400"><span className="h-px flex-1 bg-stone-200 dark:bg-stone-700" /> or with email <span className="h-px flex-1 bg-stone-200 dark:bg-stone-700" /></div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label>
            <div className="relative">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required placeholder="Enter your password" className={`${inputCls} pr-12`} />
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-tomato-600">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>
          {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato-600/25 transition hover:opacity-90 disabled:opacity-60">
            {loading ? "Logging in…" : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">
          New to PizzaHub?{" "}
          <Link href="/signup" className="font-bold text-tomato-600 hover:text-tomato-700 dark:text-ember-500">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
