"use client";
import Link from "next/link";
import { useDashboardUser } from "../layout";

export default function AdminSettingsPage() {
  const { me } = useDashboardUser();
  return (
    <div className="max-w-2xl space-y-5">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 sm:p-8">
        <h2 className="font-display text-xl font-bold">Platform settings</h2>
        <p className="mt-1 text-sm text-stone-500">Configuration lives in environment variables on the Express server — nothing sensitive is editable from the browser.</p>
        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex justify-between border-b border-stone-100 pb-3 dark:border-stone-800"><dt className="text-stone-400">Signed in as</dt><dd className="font-semibold">{me.email} (Admin)</dd></div>
          <div className="flex justify-between border-b border-stone-100 pb-3 dark:border-stone-800"><dt className="text-stone-400">Product moderation</dt><dd className="font-semibold">Approval required before publishing</dd></div>
          <div className="flex justify-between border-b border-stone-100 pb-3 dark:border-stone-800"><dt className="text-stone-400">Vendor Premium</dt><dd className="font-semibold">One-time Stripe payment, verified by backend (backend-verified)</dd></div>
          <div className="flex justify-between border-b border-stone-100 pb-3 dark:border-stone-800"><dt className="text-stone-400">Customer payments</dt><dd className="font-semibold">Demo only — no real charge</dd></div>
          <div className="flex justify-between"><dt className="text-stone-400">Image hosting</dt><dd className="font-semibold">ImgBB via Express server</dd></div>
        </dl>
      </div>
      <div className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 sm:p-8">
        <h3 className="font-display text-lg font-bold">Your profile</h3>
        <p className="mt-1 text-sm text-stone-500">Update your admin name or photo from profile settings.</p>
        <Link href="/dashboard/profile" className="mt-4 inline-flex rounded-xl bg-tomato-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-tomato-700">Open profile settings</Link>
      </div>
    </div>
  );
}
