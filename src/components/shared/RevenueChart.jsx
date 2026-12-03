import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { formatIQD } from "@/lib/utils";

export default function RevenueChart({
  series,
  expected,
  collected,
  period,
  periods,
  onPeriodChange,
}) {
  const { t } = useTranslation();
  const max = Math.max(...series.map((d) => d.expected));

  return (
    <Card className="p-4">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="font-semibold">{t("revenue.title")}</div>
          <div className="text-sm text-muted-foreground">
            {t("revenue.summary", { collected: formatIQD(collected), expected: formatIQD(expected) })}
          </div>
        </div>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={period}
          onValueChange={(value) => value && onPeriodChange(value)}
        >
          {periods.map((p) => (
            <ToggleGroupItem key={p.value} value={p.value}>
              {t(`revenue.periods.${p.value}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <div className="flex h-44 items-end gap-1">
        {series.map((item) => (
          <div
            key={item.label}
            className="flex h-full min-w-0 flex-1 items-end gap-px"
            title={t("revenue.tooltip", { label: item.label, collected: formatIQD(item.collected), expected: formatIQD(item.expected) })}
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
          {t("revenue.expected")}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
          {t("revenue.collected")}
        </span>
      </div>
    </Card>
  );
}
