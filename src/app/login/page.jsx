"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pizza } from "lucide-react";
import { authClient } from "../lib/auth-client";

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"/>
      <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.2-6.9-5.1L1.3 17.2C3.3 21.2 7.3 24 12 24z"/>
      <path fill="#FBBC05" d="M5.1 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3L1.3 6.8C.5 8.4 0 10.1 0 12s.5 3.6 1.3 5.2l3.8-2.9z"/>
      <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.8 1.3 6.8l3.8 2.9c1-2.9 3.7-5 6.9-5z"/>
    </svg>
  );
}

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

  const googleLogin = async () => {
    setError("");
    const { error } = await authClient.signIn.social({ provider: "google", callbackURL: "/dashboard" });
    if (error) setError(error.message || "Google sign-in could not be started.");
  };

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 shadow-xl shadow-stone-200/60 dark:border-stone-800 dark:bg-stone-900 sm:p-9">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-tomato-700 to-ember-500 text-white"><Pizza className="h-6 w-6" /></span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">Welcome back</h1>
        <p className="mt-1.5 text-sm text-stone-500">Log in to order pizza, manage your menu, or run the marketplace.</p>

        <button type="button" onClick={googleLogin} className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 px-4 py-3 text-sm font-semibold transition hover:border-tomato-500 dark:border-stone-600 dark:hover:border-ember-500">
          <GoogleIcon /> Continue with Google
        </button>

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
