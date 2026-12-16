import Link from "next/link";
import { Pizza, Store } from "lucide-react";
import { money } from "../lib/utils";

export default function ProductCard({ product }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-tomato-600/10 dark:border-stone-800 dark:bg-stone-900">
      <Link href={`/products/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-tomato-50 dark:bg-stone-800">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="grid h-full place-items-center text-tomato-500"><Pizza className="h-14 w-14" /></span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold text-tomato-600 dark:text-ember-500">{product.category || "Pizza"}</p>
        <Link href={`/products/${product._id}`} className="mt-1 text-lg font-bold leading-snug hover:text-tomato-600 dark:hover:text-ember-500">
          {product.name}
        </Link>
        <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-stone-500 dark:text-stone-400">
          <Store className="h-3.5 w-3.5" /> {product.vendorName || "Local vendor"}
        </p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-xl font-extrabold">{money(product.price)}</span>
          <Link
            href={`/products/${product._id}`}
            className="rounded-lg bg-tomato-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-tomato-700"
          >
            Order
          </Link>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-stone-200 dark:border-stone-800">
      <div className="aspect-[4/3] animate-pulse bg-stone-200 dark:bg-stone-800" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-16 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
        <div className="h-9 w-full animate-pulse rounded bg-stone-200 dark:bg-stone-800" />
      </div>
    </div>
  );
}
