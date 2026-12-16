"use client";
import { useState } from "react";
import { Loader2 } from "lucide-react";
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

// Shared "Continue with Google" button (Login + Signup).
// Uses the existing Better Auth social flow: new Google users are created
// with their Google name/email/image and role "user"; existing Google users
// sign in; an email already registered with password keeps its account —
// Better Auth's default linking policy (google is not a trusted provider by
// default and local email must be verified) refuses unsafe linking instead
// of creating a duplicate user.
export default function GoogleButton({ onError, callbackPath = "/" }) {
  const [loading, setLoading] = useState(false);

  const handleGoogle = async () => {
    setLoading(true);
    onError?.("");
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        // Absolute frontend URL: a relative path would resolve against the
        // OAuth callback host (Express :8000), not this Next.js app.
        callbackURL: `${window.location.origin}${callbackPath}`,
      });
      if (error) {
        onError?.(error.message || "Google sign-in could not be started.");
        setLoading(false);
      }
      // On success the browser redirects to Google, then back to the callback.
    } catch {
      onError?.("Google sign-in could not be started.");
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogle}
      disabled={loading}
      className="flex w-full items-center justify-center gap-3 rounded-xl border border-stone-300 px-4 py-3 text-sm font-semibold transition hover:border-tomato-500 disabled:opacity-60 dark:border-stone-600 dark:hover:border-ember-500"
    >
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <GoogleIcon />}
      {loading ? "Redirecting to Google…" : "Continue with Google"}
    </button>
  );
}
