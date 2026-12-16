"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { authClient } from "../../lib/auth-client";

export default function PaymentCancelledPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  // Payment result pages require an authenticated session.
  useEffect(() => {
    if (!isPending && !session?.user) router.replace("/login?next=/payment/cancelled");
  }, [isPending, session, router]);

  if (isPending || !session?.user) {
    return (
      <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xl dark:border-stone-800 dark:bg-stone-900">
          <Loader2 className="mx-auto h-14 w-14 animate-spin text-tomato-600 dark:text-ember-500" />
          <h1 className="mt-5 font-display text-2xl font-extrabold">Checking your session…</h1>
        </div>
      </main>
    );
  }
  return (
    <main className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-xl dark:border-stone-800 dark:bg-stone-900">
        <XCircle className="mx-auto h-14 w-14 text-stone-400" />
        <h1 className="mt-5 font-display text-2xl font-extrabold">Checkout cancelled</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          No payment was taken and your account is unchanged. Premium stays optional until you decide to activate it.
        </p>
        <Link href="/dashboard/premium" className="mt-6 block w-full rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 py-3.5 text-sm font-bold text-white hover:opacity-90">
          Back to Premium page
        </Link>
        <Link href="/dashboard" className="mt-3 block text-sm font-semibold text-tomato-600 hover:text-tomato-700 dark:text-ember-500">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
