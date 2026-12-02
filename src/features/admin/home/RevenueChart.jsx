import { Button } from "@/components/ui/button";
import { formatIQD } from "@/lib/utils";

export default function RevenueChart({
  series,
  expected,
  collected,
  period,
  periods,
  onPeriodChange,
}) {
  const max = Math.max(...series.map((d) => d.expected));

  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold">الإيراد: المتوقع مقابل المدفوع</div>
          <div className="text-sm text-muted-foreground">
            المدفوع {formatIQD(collected)} من أصل {formatIQD(expected)}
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
        {series.map((item) => (
          <div
            key={item.label}
            className="flex h-full min-w-0 flex-1 items-end gap-px"
            title={`${item.label}: مدفوع ${formatIQD(item.collected)} من ${formatIQD(item.expected)}`}
          >
            <div
              className="w-full rounded-t bg-primary/25"
              style={{ height: `${(item.expected / max) * 100}%` }}
            />
            <div
              className="w-full rounded-t bg-primary"
              style={{ height: `${(item.collected / max) * 100}%` }}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{series[0].label}</span>
        <span>{series[series.length - 1].label}</span>
      </div>
      <div className="mt-3 flex gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary/25" />
          المتوقع
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
          المدفوع فعلًا
        </span>
      </div>
    </div>
  );
}
