import { cn } from "@/lib/utils";

export default function OptionCard({ selected, onSelect, children }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex w-full items-center gap-3 rounded-xl border bg-card p-4 text-start shadow-sm transition-colors hover:border-primary/50",
        selected && "border-primary bg-primary/5 ring-1 ring-primary",
      )}
    >
      {children}
    </button>
  );
}
