"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Crown, Loader2 } from "lucide-react";
import { useDashboardUser } from "../layout";
import { api } from "../../lib/api";
import ImageUpload from "../../components/ImageUpload";

const inputCls =
  "w-full rounded-xl border border-stone-300 bg-transparent px-4 py-3 text-sm outline-none transition placeholder:text-stone-400 focus:border-tomato-500 focus:ring-2 focus:ring-tomato-500/20 dark:border-stone-700";

export default function AddProductPage() {
  const { me } = useDashboardUser();
  const router = useRouter();
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  // Support ?edit=<id> deep links from My Products
  const [editing, setEditing] = useState(null);
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("edit");
    if (!id) return;
    api(`/api/products/${id}`)
      .then((d) => { setEditing(d.product); setImage(d.product.image || ""); })
      .catch(() => toast.error("Could not load that product for editing."));
  }, []);

  if (!me.premium && !editing) {
    return (
      <div className="rounded-3xl border border-tomato-200 bg-tomato-50 p-8 text-center dark:border-tomato-600/30 dark:bg-tomato-600/10 sm:p-10">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-tomato-600 to-ember-500 text-white"><Crown className="h-7 w-7" /></span>
        <h2 className="mt-5 font-display text-2xl font-extrabold">Premium required to add products</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-500 dark:text-stone-400">
          Your vendor account is ready, but the server blocks product creation until Premium is active.
          It is a one-time Stripe payment — no subscription.
        </p>
        <Link href="/dashboard/premium" className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato-600/25 hover:opacity-90">
          View Premium &amp; pay once
        </Link>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const form = e.target;
    const payload = {
      name: form.name.value,
      description: form.description.value,
      price: Number(form.price.value),
      image,
    };
    try {
      if (editing) {
        await api(`/api/products/${editing._id}`, { method: "PUT", body: JSON.stringify(payload) });
        toast.success(editing.status === "approved" ? "Product updated and sent back for approval." : "Product updated.");
        router.push("/dashboard/products");
      } else {
        await api("/api/products", { method: "POST", body: JSON.stringify(payload) });
        toast.success("Pizza submitted. It will appear publicly once an admin approves it.");
        router.push("/dashboard/products");
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-2xl rounded-3xl border border-stone-200 bg-white p-6 dark:border-stone-800 dark:bg-stone-900 sm:p-8">
      <h2 className="font-display text-xl font-bold">{editing ? "Edit pizza" : "Add a new pizza"}</h2>
      <p className="mt-1 text-sm text-stone-500">
        {editing
          ? (editing.status === "approved" ? "Editing an approved pizza sends it back to pending for re-approval." : "Your changes save immediately; approval status stays as-is.")
          : "New pizzas start as “pending” and go live only after admin approval."}
      </p>
      <div className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="name">Product name</label>
          <input id="name" name="name" required minLength={2} maxLength={120} defaultValue={editing?.name || ""} placeholder="e.g. Wood-fired Margherita" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="price">Price (USD)</label>
          <input id="price" name="price" type="number" min="0.01" step="0.01" required defaultValue={editing?.price ?? ""} placeholder="14.99" className={inputCls} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="description">Description</label>
          <textarea id="description" name="description" required minLength={10} maxLength={1000} rows={4} defaultValue={editing?.description || ""} placeholder="Describe the crust, sauce, toppings…" className={inputCls} />
        </div>
        <ImageUpload value={image} onChange={setImage} label="Product image" optional />
        <p className="text-xs text-stone-400">Category is fixed to <span className="font-semibold">Pizza</span> in this marketplace.</p>
      </div>
      <button type="submit" disabled={saving} className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-tomato-700 to-ember-500 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-tomato-600/25 hover:opacity-90 disabled:opacity-60">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />}
        {editing ? "Save changes" : "Submit for approval"}
      </button>
    </form>
  );
}
