import { STATUS_STYLES, statusLabel } from "../lib/utils";

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${STATUS_STYLES[status] || "bg-stone-100 text-stone-700 dark:bg-stone-800 dark:text-stone-300"}`}>
      {statusLabel(status)}
    </span>
  );
}
