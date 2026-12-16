"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { BadgeCheck, Loader2 } from "lucide-react";
import { useDashboardUser } from "../layout";
import { api } from "../../lib/api";
import ImageUpload from "../../components/ImageUpload";
import { fmtDate } from "../../lib/utils";

const inputCls =
  "w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700";

export default function ProfileSettingsPage() {
  const { me, refreshMe } = useDashboardUser();
  const [name, setName] = useState(me.name || "");
  const [image, setImage] = useState(me.image || "");
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/api/me/profile", { method: "PATCH", body: JSON.stringify({ name, image }) });
      toast.success("Profile saved.");
      refreshMe();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <form onSubmit={save} className="rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 sm:p-8">
        <h2 className="font-display text-xl font-bold">Profile settings</h2>
        <p className="mt-1 text-sm text-stone-500">Your name and photo appear across the marketplace and in order lists.</p>
        <div className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Full name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} minLength={2} required className={inputCls} />
          </div>
          <ImageUpload value={image} onChange={setImage} label="Profile image" />
        </div>
        <button type="submit" disabled={saving} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 px-6 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-60">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save changes
        </button>
      </form>

      <aside className="h-fit rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900">
        <div className="flex items-center gap-4">
          {image || me.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={image || me.image} alt="" className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <span className="grid h-16 w-16 place-items-center rounded-full bg-tomato-600 font-display text-2xl font-extrabold text-white">{(me.name || "U").charAt(0).toUpperCase()}</span>
          )}
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 font-bold">
              <span className="truncate">{me.name}</span>
              {me.role === "vendor" && me.premium && <BadgeCheck className="h-4 w-4 shrink-0 text-tomato-600 dark:text-ember-500" />}
            </p>
            <p className="truncate text-sm text-stone-500">{me.email}</p>
          </div>
        </div>
        <dl className="mt-5 space-y-2.5 text-sm">
          <div className="flex justify-between"><dt className="text-stone-400">Role</dt><dd className="font-semibold capitalize">{me.role === "user" ? "Customer" : me.role}</dd></div>
          {me.role === "vendor" && (
            <div className="flex justify-between"><dt className="text-stone-400">Premium</dt><dd className="font-semibold">{me.premium ? "Active (lifetime)" : "Not active"}</dd></div>
          )}
          <div className="flex justify-between"><dt className="text-stone-400">Member since</dt><dd className="font-semibold">{fmtDate(me.createdAt)}</dd></div>
        </dl>
        <p className="mt-4 text-xs leading-relaxed text-stone-400">Role and Premium can only be changed by an admin or a verified Stripe payment — never from this form.</p>
      </aside>
    </div>
  );
}
