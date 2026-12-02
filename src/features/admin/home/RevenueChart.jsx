import { Button } from "@/components/ui/button";
import { formatIQD } from "@/lib/utils";

export default function RevenueChart({
  daily,
  total,
  period,
  periods,
  onPeriodChange,
}) {
  const max = Math.max(...daily.map((d) => d.revenue));

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold">الإيراد اليومي</div>
          <div className="text-sm text-muted-foreground">
            الإجمالي: {formatIQD(total)}
          </div>
        </div>
        <div className="flex gap-1">
          {periods.map((p) => (
            <Button
              key={p.value}
              size="sm"
              variant={p.value === period ? "secondary" : "ghost"}
              onClick={() => onPeriodChange(p.value)}
            >
              {p.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="flex h-44 items-end gap-1">
        {daily.map((day) => (
          <div
            key={day.label}
            className="flex h-full min-w-0 flex-1 items-end"
            title={`${day.label}: ${formatIQD(day.revenue)}`}
          >
            <div
              className="w-full rounded-t bg-primary/80 transition-colors hover:bg-primary"
              style={{ height: `${(day.revenue / max) * 100}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{daily[0].label}</span>
        <span>{daily[daily.length - 1].label}</span>
      </div>
    </div>
  );
}
