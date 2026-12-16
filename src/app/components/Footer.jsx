import Link from "next/link";
import { Pizza } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-900/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-tomato-700 to-ember-500 text-white"><Pizza className="h-5 w-5" /></span>
            <span className="font-display text-xl font-extrabold">Pizza<span className="text-tomato-600 dark:text-ember-500">Hub</span></span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-500 dark:text-stone-400">
            Local vendors, admin-approved pizzas, and orders without the payment hassle. Built for people who take pizza seriously.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-bold">Marketplace</h4>
          <ul className="mt-3 space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/browse-pizza" className="hover:text-tomato-600">Browse Pizza</Link></li>
            <li><Link href="/" className="hover:text-tomato-600">Featured pizzas</Link></li>
            <li><Link href="/dashboard" className="hover:text-tomato-600">Your dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-bold">Sell on PizzaHub</h4>
          <ul className="mt-3 space-y-2 text-sm text-stone-500 dark:text-stone-400">
            <li><Link href="/signup" className="hover:text-tomato-600">Create a vendor account</Link></li>
            <li><Link href="/dashboard/premium" className="hover:text-tomato-600">Vendor Premium</Link></li>
            <li><Link href="/login" className="hover:text-tomato-600">Vendor login</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-200 py-5 text-center text-xs text-stone-400 dark:border-stone-800">
        © {new Date().getFullYear()} PizzaHub. Customer orders use Demo Payment — no real charge is made at checkout.
      </div>
    </footer>
  );
}
