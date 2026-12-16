"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Pizza, Store, User } from "lucide-react";
import { authClient } from "../lib/auth-client";
import ImageUpload from "../components/ImageUpload";
import GoogleButton from "../components/GoogleButton";

const inputCls =
  "w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700";

export default function SignUpPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("user");
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const form = e.target;
    const password = form.password.value;
    if (password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      setLoading(false);
      setError("Password must be at least 8 characters and include at least one uppercase and one lowercase letter.");
      return;
    }
    try {
      const { error } = await authClient.signUp.email({
        name: form.name.value,
        email: form.email.value,
        password: form.password.value,
        image: image || undefined,
        role, // server only accepts "user" | "vendor"; "admin" is never self-assignable
      });
      if (error) { setError(error.message); return; }
      router.replace("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-7 shadow-xl shadow-stone-200/60 dark:border-stone-800 dark:bg-stone-900 sm:p-9">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-tomato-700 to-ember-500 text-white"><Pizza className="h-6 w-6" /></span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight">Create your account</h1>
        <p className="mt-1.5 text-sm text-stone-500">Order as a customer, or open a vendor account to sell pizza.</p>

        <div className="mt-6">
          <GoogleButton onError={setError} />
        </div>

        <div className="my-5 flex items-center gap-3 text-xs text-stone-400"><span className="h-px flex-1 bg-stone-200 dark:bg-stone-700" /> or with email <span className="h-px flex-1 bg-stone-200 dark:bg-stone-700" /></div>

        {/* Role choice — only user/vendor exist here */}
        <div className="mt-6 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
          {[
            { value: "user", label: "Customer", desc: "Order pizza", Icon: User },
            { value: "vendor", label: "Vendor", desc: "Sell pizza", Icon: Store },
          ].map(({ value, label, desc, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={role === value}
              onClick={() => setRole(value)}
              className={`rounded-2xl border-2 p-4 text-left transition ${role === value ? "border-tomato-600 bg-tomato-50 dark:bg-tomato-600/10" : "border-stone-200 hover:border-stone-300 dark:border-stone-700"}`}
            >
              <Icon className={`h-6 w-6 ${role === value ? "text-tomato-600 dark:text-ember-500" : "text-stone-400"}`} />
              <span className="mt-2 block font-bold">{label}</span>
              <span className="text-xs text-stone-500">{desc}</span>
            </button>
          ))}
        </div>
        {role === "vendor" && (
          <p className="mt-3 rounded-xl bg-tomato-50 px-4 py-3 text-xs leading-relaxed text-tomato-700 dark:bg-tomato-600/10 dark:text-ember-500">
            Vendors can open their dashboard right away. Adding products needs a one-time Premium activation — you will be guided through it after signup.
          </p>
        )}

        <form onSubmit={handleSignUp} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Full name</label>
            <input id="name" name="name" type="text" autoComplete="name" required placeholder="Your full name" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" className={inputCls} />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="password">Password</label>
            <div className="relative">
              <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} maxLength={128} required placeholder="At least 8 characters" aria-describedby="passwordHint" className={`${inputCls} pr-12`} />
              <p id="passwordHint" className="mt-1.5 text-xs text-stone-400">Use at least 8 characters, including one uppercase and one lowercase letter.</p>
              <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-tomato-600">
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <ImageUpload value={image} onChange={setImage} label="Profile image" />

          {error && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">{error}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato-600/25 transition hover:opacity-90 disabled:opacity-60">
            {loading ? "Creating account…" : role === "vendor" ? "Create vendor account" : "Create account"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-stone-400">
          Continue with Google creates a customer account. To sell pizza as a vendor, sign up with email and choose the Vendor option above.
        </p>
        <p className="mt-3 text-center text-sm text-stone-500">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-tomato-600 hover:text-tomato-700 dark:text-ember-500">Log in</Link>
        </p>
      </div>
    </main>
  );
}
