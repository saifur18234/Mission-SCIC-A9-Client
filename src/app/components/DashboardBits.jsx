export function StatCard({ label, value, Icon, hint }) {
  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-stone-500 dark:text-stone-400">{label}</p>
        {Icon && <span className="grid h-9 w-9 place-items-center rounded-xl bg-tomato-50 text-tomato-600 dark:bg-tomato-600/15 dark:text-ember-500"><Icon className="h-5 w-5" /></span>}
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight">{value ?? "—"}</p>
      {hint && <p className="mt-1 text-xs text-stone-400">{hint}</p>}
    </div>
  );
}

export function EmptyState({ title, desc, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-stone-300 p-10 text-center dark:border-stone-700">
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-stone-500">{desc}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300">
      {message}
      {onRetry && <button onClick={onRetry} className="ml-2 font-bold underline">Retry</button>}
    </div>
  );
}

export function TableWrap({ children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
      {children}
    </div>
  );
}

export const thCls = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-stone-400";
export const tdCls = "px-4 py-3.5 text-sm align-middle";
