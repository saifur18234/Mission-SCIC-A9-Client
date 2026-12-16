"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { BadgeCheck, Loader2, RotateCcw, XCircle } from "lucide-react";
import { api } from "../../lib/api";
import { authClient } from "../../lib/auth-client";

// Stripe redirects here with ?session_id={CHECKOUT_SESSION_ID}.
// Premium is activated ONLY by the Express verify-payment endpoint,
// which re-fetches the session from Stripe. backend-verified anywhere.
//
// Hydration-safe: the first render is identical on server and client
// ("verifying" skeleton). The session_id is read from the URL only
// after mount, inside the effect below — never during render.
export default function PaymentSuccessPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [sessionId, setSessionId] = useState("");
  const [state, setState] = useState("verifying"); // verifying | done | failed
  const [message, setMessage] = useState("Confirming your payment with Stripe…");

  // Payment result pages require an authenticated session.
  useEffect(() => {
    if (!isPending && !session?.user) {
      const next = encodeURIComponent(window.location.pathname + window.location.search);
      router.replace(`/login?next=${next}`);
    }
  }, [isPending, session, router]);

  const verify = useCallback(async (sid) => {
    try {
      const data = await api("/api/stripe/verify-payment", {
        method: "POST",
        body: JSON.stringify({ sessionId: sid }),
      });
      if (data.premium) {
        setState("done");
        setMessage("Premium is active on your vendor account. You can add products right away — no need to log out and back in.");
        toast.success("Vendor Premium activated.");
      } else {
        throw new Error("Payment could not be verified yet.");
      }
    } catch (e) {
      setState("failed");
      setMessage(e.message || "Verification is taking longer than usual. Your payment is safe — retry below.");
    }
  }, []);

  useEffect(() => {
    if (!session?.user) return;
    let alive = true;
    (async () => {
      const sid = new URLSearchParams(window.location.search).get("session_id") || "";
      if (!alive) return;
      setSessionId(sid);
      if (!sid) {
        setState("failed");
        setMessage("No checkout session was found in this link.");
        return;
      }
      await verify(sid);
    })();
    return () => { alive = false; };
  }, [verify, session]);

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
        {state === "verifying" && (
          <>
            <Loader2 className="mx-auto h-14 w-14 animate-spin text-tomato-600 dark:text-ember-500" />
            <h1 className="mt-5 font-display text-2xl font-extrabold">Verifying payment…</h1>
            <p className="mt-2 text-sm text-stone-500">{message}</p>
          </>
        )}
        {state === "done" && (
          <>
            <BadgeCheck className="mx-auto h-14 w-14 text-emerald-500" />
            <h1 className="mt-5 font-display text-2xl font-extrabold">Premium activated</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">{message}</p>
            <button
              onClick={async () => { await authClient.getSession(); router.push("/dashboard/add-product"); router.refresh(); }}
              className="mt-6 w-full rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 py-3.5 text-sm font-bold text-white hover:opacity-90"
            >
              Add your first pizza
            </button>
          </>
        )}
        {state === "failed" && (
          <>
            <XCircle className="mx-auto h-14 w-14 text-red-500" />
            <h1 className="mt-5 font-display text-2xl font-extrabold">Payment not verified yet</h1>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">{message}</p>
            {sessionId && (
              <button onClick={() => { setState("verifying"); setMessage("Confirming your payment with Stripe…"); verify(sessionId); }} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-tomato-600 py-3.5 text-sm font-bold text-white hover:bg-tomato-700">
                <RotateCcw className="h-4 w-4" /> Retry verification
              </button>
            )}
          </>
        )}
        <Link href="/dashboard/premium" className="mt-4 block text-sm font-semibold text-tomato-600 hover:text-tomato-700 dark:text-ember-500">
          View Premium status
        </Link>
      </div>
    </main>
  );
}
