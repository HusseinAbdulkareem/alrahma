import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { useTranslation } from "react-i18next";
import { Card } from "@/components/ui/card";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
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
  const { t, i18n } = useTranslation();
  const rtl = i18n.dir() === "rtl";
  const config = {
    expected: { label: t("revenue.expected"), color: "hsl(var(--primary) / 0.3)" },
    collected: { label: t("revenue.collected"), color: "hsl(var(--primary))" },
  };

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

      <ChartContainer config={config} className="h-52 w-full" dir="ltr">
        <BarChart data={series} barGap={2} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="label"
            reversed={rtl}
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            minTickGap={16}
          />
          <ChartTooltip
            cursor={{ fill: "hsl(var(--muted))", opacity: 0.6 }}
            content={
              <ChartTooltipContent
                indicator="dot"
                formatter={(value, name) => (
                  <div className="flex w-full items-center justify-between gap-6">
                    <span className="text-muted-foreground">{config[name]?.label}</span>
                    <span className="font-mono font-medium tabular-nums">{formatIQD(value)}</span>
                  </div>
                )}
              />
            }
          />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="expected" fill="var(--color-expected)" radius={[4, 4, 0, 0]} />
          <Bar dataKey="collected" fill="var(--color-collected)" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ChartContainer>
    </Card>
  );
}
